"""Synchronise weighted scores while preserving their scoring inputs."""

import json
import unicodedata
import urllib.request
from pathlib import Path

SCORES_URL = "https://araarvamismang-tulemused.stoutdart257.chatgpt.site/scores-v2"


def calculate_score(maximum, wrong):
    steps = (maximum - 1).bit_length()
    return (2 * maximum * max(0, steps - wrong) + steps) // (2 * steps)


def merge_weighted_scores(*sources, calculate=calculate_score):
    best = {}
    for source in sources:
        if not isinstance(source, list):
            raise ValueError("Vigane edetabel.")
        for entry in source:
            if not isinstance(entry, dict):
                continue
            name, score = entry.get("name"), entry.get("score")
            maximum, wrong = entry.get("maxNumber"), entry.get("wrongGuesses")
            if not isinstance(name, str) or type(score) is not int:
                continue
            if type(maximum) is not int or not 2 <= maximum <= 1000:
                continue
            if type(wrong) is not int or not 0 <= wrong <= 1000000:
                continue
            if score != calculate(maximum, wrong):
                continue
            name = unicodedata.normalize("NFC", name.strip())
            if not name or len(name) > 30 or any(ord(char) < 32 or ord(char) == 127 for char in name):
                continue
            key = name.lower()
            if key not in best or score > best[key]["score"]:
                best[key] = {"name": name, "score": score, "maxNumber": maximum, "wrongGuesses": wrong}
    return sorted(best.values(), key=lambda entry: (-entry["score"], entry["name"].lower()))


if __name__ == "__main__":
    path = Path("leaderboard-v2.json")
    request = urllib.request.Request(SCORES_URL, headers={"Accept": "application/json"})
    with urllib.request.urlopen(request, timeout=30) as response:
        remote = json.loads(response.read(4_000_001))
    current = json.loads(path.read_text(encoding="utf-8"))
    merged = merge_weighted_scores(current, remote)
    if merged != current:
        path.write_text(json.dumps(merged, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
