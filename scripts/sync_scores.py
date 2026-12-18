"""Merge the public score service into the GitHub leaderboard."""

import json
import unicodedata
import urllib.request
from pathlib import Path

SCORES_URL = "https://araarvamismang-tulemused.stoutdart257.chatgpt.site/scores"


def merge_scores(*sources):
    best = {}
    for source in sources:
        if not isinstance(source, list):
            raise ValueError("Vigane edetabel.")
        for entry in source:
            if not isinstance(entry, dict):
                continue
            name, score = entry.get("name"), entry.get("score")
            if not isinstance(name, str) or type(score) is not int or not -999999999 <= score <= 10:
                continue
            name = unicodedata.normalize("NFC", name.strip())
            if not name or len(name) > 30 or any(ord(char) < 32 or ord(char) == 127 for char in name):
                continue
            key = name.lower()
            if key not in best or score > best[key]["score"]:
                best[key] = {"name": name, "score": score}
    return sorted(best.values(), key=lambda entry: (-entry["score"], entry["name"].lower()))


if __name__ == "__main__":
    path = Path("leaderboard.json")
    request = urllib.request.Request(SCORES_URL, headers={"Accept": "application/json"})
    with urllib.request.urlopen(request, timeout=30) as response:
        remote = json.loads(response.read(4_000_001))
    current = json.loads(path.read_text(encoding="utf-8"))
    merged = merge_scores(current, remote)
    if merged != current:
        path.write_text(json.dumps(merged, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
