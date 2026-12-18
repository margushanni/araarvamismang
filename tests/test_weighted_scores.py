import unittest

from scripts.sync_weighted_scores import calculate_score, merge_weighted_scores


class WeightedTests(unittest.TestCase):
    def test_examples(self):
        self.assertEqual(calculate_score(1000, 0), 1000)
        self.assertEqual(calculate_score(1000, 1), 900)
        self.assertEqual(calculate_score(1000, 10), 0)
        self.assertEqual(calculate_score(10, 1), 8)

    def test_validates_and_keeps_best(self):
        first = {"name": "Alice", "score": 900, "maxNumber": 1000, "wrongGuesses": 1}
        better = {"name": "alice", "score": 1000, "maxNumber": 1000, "wrongGuesses": 0}
        invalid = {"name": "Bob", "score": 999, "maxNumber": 1000, "wrongGuesses": 1}
        self.assertEqual(merge_weighted_scores([first], [better, invalid]), [better])
