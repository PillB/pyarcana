"""Reject representative navigation data defects before rendering the atlas."""

import copy
import unittest
from pathlib import Path

from navigation import read_json, unique_pairs, validate_navigation


HERE = Path(__file__).resolve().parent


class NavigationChecks(unittest.TestCase):
    def setUp(self):
        self.queue = read_json(HERE.parent / "navigation-candidates.json")["candidates"]
        self.designs = read_json(HERE / "navigation-designs.json")
        self.entries = [
            {
                "section": row["section"], "block": row["block_position"],
                "paragraph": row["paragraph_one_based"], "text": row["paragraph"],
            }
            for row in self.queue
        ]

    def test_complete_queue(self):
        self.assertEqual(len(validate_navigation(self.queue, self.designs, self.entries)), 48)

    def test_wrong_anchor_with_same_count_refused(self):
        self.designs["S01/B999/P1"] = self.designs.pop("S01/B3/P1")
        with self.assertRaisesRegex(ValueError, r"missing=\['S01/B3/P1'\].*unexpected=\['S01/B999/P1'\]"):
            validate_navigation(self.queue, self.designs, self.entries)

    def test_changed_source_at_valid_anchor_refused(self):
        self.entries[0]["text"] += " Texto cambiado."
        with self.assertRaisesRegex(ValueError, "S01/B3/P1: candidate is missing or its paragraph differs"):
            validate_navigation(self.queue, self.designs, self.entries)

    def test_duplicated_step_refused(self):
        steps = self.designs["S01/B3/P1"]["steps"]
        steps[1] = copy.copy(steps[0])
        with self.assertRaisesRegex(ValueError, "S01/B3/P1: steps has duplicate labels"):
            validate_navigation(self.queue, self.designs, self.entries)

    def test_duplicate_json_key_refused_before_overwrite(self):
        with self.assertRaisesRegex(ValueError, "Duplicate JSON property: S01/B3/P1"):
            unique_pairs([("S01/B3/P1", {}), ("S01/B3/P1", {})])


if __name__ == "__main__":
    unittest.main(verbosity=2)
