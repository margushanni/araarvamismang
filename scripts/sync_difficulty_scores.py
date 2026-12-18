"""Synchronise scores calculated with logarithmic difficulty."""

import json
import math
import urllib.request
from pathlib import Path

from scripts.sync_weighted_scores import merge_weighted_scores

SCORES_URL = "https://araarvamismang-tulemused.stoutdart257.chatgpt.site/scores-v3"


def calculate_score(maximum, wrong):
    return math.floor(1000 * (math.log(maximum) / math.log(1000)) * (0.9 ** wrong) + 0.5)


if __name__ == "__main__":
    path = Path("leaderboard-v3.json")
    request = urllib.request.Request(SCORES_URL, headers={"Accept": "application/json"})
    with urllib.request.urlopen(request, timeout=30) as response:
        remote = json.loads(response.read(4_000_001))
    current = json.loads(path.read_text(encoding="utf-8"))
    merged = merge_weighted_scores(current, remote, calculate=calculate_score)
    if merged != current:
        path.write_text(json.dumps(merged, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
