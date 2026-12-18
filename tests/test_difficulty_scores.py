import unittest

from scripts.sync_difficulty_scores import calculate_score
from scripts.sync_weighted_scores import merge_weighted_scores


class DifficultyTests(unittest.TestCase):
    def test_examples(self):
        self.assertEqual(calculate_score(10, 0), 333)
        self.assertEqual(calculate_score(10, 2), 270)
        self.assertEqual(calculate_score(100, 1), 600)
        self.assertEqual(calculate_score(1000, 2), 810)

    def test_merge_uses_new_formula(self):
        valid = {"name": "Alice", "score": 270, "maxNumber": 10, "wrongGuesses": 2}
        invalid = {"name": "Bob", "score": 8, "maxNumber": 10, "wrongGuesses": 1}
        self.assertEqual(merge_weighted_scores([valid, invalid], calculate=calculate_score), [valid])
