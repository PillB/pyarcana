"""Synthetic staging checks. These fixtures are never participant data."""
import argparse
import contextlib
import io
import json
import tempfile
import unittest
from pathlib import Path

from pilot import allocate, read_scores, score_record, summarize


def fixture(phase="immediate", form="A", when="2026-12-05", answers=None):
    return {
        "version": 1, "id": "AABBCCAABB", "phase": phase, "form": form,
        "answers": answers if answers is not None else dict(types=0, alias=1, absence=2, policy=3, priority=0),
        "endedAt": when + "T12:00:00Z",
    }


class ScoreChecks(unittest.TestCase):
    def test_exact_key_and_omissions(self):
        full = score_record(fixture())
        self.assertEqual((full["primary_all_3"], full["curated_total"], full["automatic_total"]), (1, 3, 2))
        record = fixture()
        record["answers"]["alias"] = 4
        omitted = score_record(record)
        self.assertEqual((omitted["primary_all_3"], omitted["omitted"]), (0, 1))
        record["answers"].pop("alias")
        with self.assertRaisesRegex(ValueError, "Every item"):
            score_record(record)

    def test_wrong_parallel_form_duplicate_and_retention_window(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            roster, first, followup = (root / name for name in ("roster.csv", "first.json", "delayed.json"))
            roster.write_text("code,stratum\nAABBCCAABB-T-A,base-0\nBBCCDDCCDD-V-A,base-0\n")
            first.write_text(json.dumps(fixture()))
            followup.write_text(json.dumps(fixture("delayed", "A", "2026-12-12")))
            args = argparse.Namespace(enrolled=roster, responses=[first, followup])
            with self.assertRaisesRegex(ValueError, "Wrong parallel form"):
                summarize(args)
            with self.assertRaisesRegex(ValueError, "Duplicate ID and phase"):
                read_scores([first, first])
            answers = dict(types=1, alias=2, absence=3, policy=0, priority=1)
            followup.write_text(json.dumps(fixture("delayed", "B", "2026-12-15", answers)))
            output = io.StringIO()
            with contextlib.redirect_stdout(output):
                summarize(args)
            result = json.loads(output.getvalue())
            self.assertEqual(result["T"]["delayed"]["outside_window"], 1)
            self.assertEqual(result["V"]["immediate"]["missing_data_bounds"], [0, 1])
            followup.write_text(json.dumps(fixture("delayed", "B", "2026-12-12", answers)))
            output = io.StringIO()
            with contextlib.redirect_stdout(output):
                summarize(args)
            self.assertEqual(json.loads(output.getvalue())["T"]["delayed"]["successes"], 1)

    def test_allocation_is_balanced_and_refuses_overwrite(self):
        with tempfile.TemporaryDirectory() as directory:
            target = Path(directory) / "random.csv"
            args = argparse.Namespace(count=8, stratum="base-0", output=target)
            allocate(args)
            values = [row.split(",")[0][-3:] for row in target.read_text().splitlines()[1:]]
            self.assertEqual(sorted(values[:4]), ["T-A", "T-B", "V-A", "V-B"])
            self.assertEqual(sorted(values[4:]), ["T-A", "T-B", "V-A", "V-B"])
            with self.assertRaises(FileExistsError):
                allocate(args)


if __name__ == "__main__":
    unittest.main(verbosity=2)
