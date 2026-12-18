"""Record a GitHub issue's self-reported score in the shared leaderboard."""

import json
import os
import re
from pathlib import Path


def record_score(event, path):
    issue = event.get("issue", {})
    match = re.fullmatch(r"Tulemus: (10|[0-9]|-[1-9][0-9]{0,8})", issue.get("title", ""))
    login = (issue.get("user") or {}).get("login", "")
    if not match or not re.fullmatch(r"[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?", login):
        return False

    score = int(match.group(1))
    scores = json.loads(path.read_text(encoding="utf-8"))
    existing = next((entry for entry in scores if entry["name"].lower() == login.lower()), None)
    if existing is None:
        scores.append({"name": login, "score": score})
    elif score > existing["score"]:
        existing["score"] = score
    scores.sort(key=lambda entry: (-entry["score"], entry["name"].lower()))
    path.write_text(json.dumps(scores, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return True


if __name__ == "__main__":
    event = json.loads(Path(os.environ["GITHUB_EVENT_PATH"]).read_text(encoding="utf-8"))
    accepted = record_score(event, Path("leaderboard.json"))
    with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as output:
        output.write(f"accepted={str(accepted).lower()}\n")
