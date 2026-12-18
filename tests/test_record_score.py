import json
import tempfile
import unittest
from pathlib import Path

from scripts.record_score import record_score


class ScoreTests(unittest.TestCase):
    def test_best_score_per_account(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "leaderboard.json"
            path.write_text("[]", encoding="utf-8")
            for login, score in [("Alice", 8), ("bob", 10), ("alice", 4), ("alice", 9)]:
                event = {"issue": {"title": f"Tulemus: {score}", "user": {"login": login}}}
                self.assertTrue(record_score(event, path))
            self.assertEqual(json.loads(path.read_text(encoding="utf-8")), [
                {"name": "bob", "score": 10}, {"name": "Alice", "score": 9}
            ])

    def test_rejects_invalid_submission(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "leaderboard.json"
            path.write_text("[]", encoding="utf-8")
            for title in ["Tulemus: 11", "Tulemus: abc", "Tulemus: 5\nother"]:
                self.assertFalse(record_score({"issue": {"title": title, "user": {"login": "alice"}}}, path))
            self.assertEqual(path.read_text(encoding="utf-8"), "[]")

    def test_negative_score(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "leaderboard.json"
            path.write_text("[]", encoding="utf-8")
            self.assertTrue(record_score({"issue": {"title": "Tulemus: -3", "user": {"login": "alice"}}}, path))
            self.assertEqual(json.loads(path.read_text(encoding="utf-8"))[0]["score"], -3)
