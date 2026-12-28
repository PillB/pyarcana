"""A section's self-check must not be passable by always picking the second- or third-longest option.

`test_selfcheck_length_cue.py` closes "always longest" and "always shortest". Lengthening distractors
to close those can push the key into one middle rank instead: on 2026-12-28 S14's key was the
second-longest option in 9 of its 11 questions, so "always pick the second-longest" scored 82%, above
the course's 70% pass mark. This gate measures the two middle ranks with the same rule (ties count for
the strategy, as in the sibling gate). Sections still owed a rewrite are listed exactly; the lists may
only shrink.
"""

from __future__ import annotations

import json
import shutil
import subprocess
import unittest

from tests.adversarial.test_selfcheck_length_cue import ALL_LIVE, ROOT, passable


def rank(k: int):
    """The strategy "always pick the option whose length is k-th from the top" (k=0 is the longest)."""

    def choose(lengths: list[int]) -> int:
        return sorted(lengths, reverse=True)[k]

    return choose


#: 2026-12-28: S14's five distractors were lengthened (each keeping its wrong meaning) and the section
#: left this gate. S28 and S32 are owned by the thread that rewrites the S15-S52 self-checks.
#: 2026-12-28, PR 257: S28 and S32 were rebalanced (six distractors and two keys lengthened);
#: "always second-longest" now scores 2/5 and 3/10, so the set is empty.
SECOND_OWED: set[str] = set()
THIRD_OWED: set[str] = set()


class RankStrategyCanFail(unittest.TestCase):
    #: The key is the second-longest in two of three questions: the strategy passes at 2/3 only if
    #: it really picks the second rank, and fails for the first and third.
    QUESTIONS = (
        {"options": ["a", "the longest one", "second key", "bb"], "correctIndex": 2},
        {"options": ["longest of all here", "a second key", "c", "dd"], "correctIndex": 1},
        {"options": ["key", "much longer one", "longer", "x"], "correctIndex": 0},
    )

    def test_second_rank_is_measured(self) -> None:
        self.assertEqual(passable({"x": self.QUESTIONS[:2]}, rank(1)), {"x"})
        self.assertEqual(passable({"x": self.QUESTIONS[:2]}, rank(0)), set())
        self.assertEqual(passable({"x": self.QUESTIONS[:2]}, rank(2)), set())

    def test_third_rank_is_measured(self) -> None:
        self.assertEqual(passable({"x": self.QUESTIONS[2:]}, rank(2)), {"x"})
        self.assertEqual(passable({"x": self.QUESTIONS[2:]}, rank(1)), set())


@unittest.skipUnless(shutil.which("node"), "needs node to read the section modules")
class EverySectionMiddleRanks(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        done = subprocess.run(
            ["node", "--import", "tsx", "scripts/selfcheck_export.mts", *ALL_LIVE],
            cwd=ROOT, capture_output=True, text=True, check=True, timeout=300,
        )
        cls.by_section = json.loads(done.stdout)

    def test_always_second_longest_is_exactly_the_owed(self) -> None:
        self.assertEqual(
            sorted(passable(self.by_section, rank(1))), sorted(SECOND_OWED),
            "sections where 'always pick the second-longest' reaches 70%; lengthen a distractor "
            "(keeping it wrong) or shorten the key, then update SECOND_OWED",
        )

    def test_always_third_longest_is_exactly_the_owed(self) -> None:
        self.assertEqual(
            sorted(passable(self.by_section, rank(2))), sorted(THIRD_OWED),
            "sections where 'always pick the third-longest' reaches 70%",
        )


if __name__ == "__main__":
    unittest.main()
