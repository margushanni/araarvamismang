import unittest

from scripts.sync_scores import merge_scores


class SyncTests(unittest.TestCase):
    def test_merges_best_scores(self):
        self.assertEqual(merge_scores(
            [{"name": "Alice", "score": 8}],
            [{"name": "alice", "score": 9}, {"name": "Bob", "score": 10}],
        ), [{"name": "Bob", "score": 10}, {"name": "alice", "score": 9}])

    def test_rejects_invalid_entries(self):
        self.assertEqual(merge_scores([None, {"name": "A", "score": 11},
                                       {"name": "", "score": 5}, {"name": "B", "score": True}]), [])
        with self.assertRaises(ValueError):
            merge_scores({"error": "failed"})
