"""A section's self-check must not be passable by always picking the longest or shortest option.

Batch-1 gate B4 (owner-approved 2026-11-09). The exam banks are already measured for every length
rank by `exam-strategy-simulation.test.ts`; the self-check ("Autocheck") at the end of each section
was measured by nothing. The 2026-11-09 recheck found S07's key was the longest option in 9 of 10
questions, so "always pick the longest" scored 90%.

A strategy reaches the bar when it picks the key in at least 70% of the questions (the course's pass
mark, `PASS_THRESHOLD`). Ties count for the strategy, as in `test_exam_length_cue.is_longest`: a
learner choosing among equally long options is not stopped by the tie. Sections still owed a
rewrite are listed exactly; the list may only shrink.
"""

from __future__ import annotations

import json
import shutil
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PASS_MARK = 0.70
BATCH_1 = [
    "s01-setup", "s02-basics", "s03-decisions-rules", "s04-iteration-summaries",
    "s05-functions-contracts", "s06-collections", "s07-text-unicode-regex", "s08-files-ingestion",
    "s09-exceptions-logging", "s10-modules-packaging-cli", "s11-oop-domain", "s12-apis-sql-geo",
    "s13-evidence-dashboard",
]
#: 2026-12-25, proposal 17: the gate covers every live section. "Always longest" passed 29 of the 52
#: (S15, S17, S19-S21, S25, S26, S28, S30, S32, S33, S35-S52) until 88 distractors were lengthened
#: (each keeping its wrong meaning) so that no section's key is the longest in more than half of its
#: questions. Retired section files (s07-pandas, s08-visualization, s09-sklearn, s10-testing,
#: s11-advanced-topics) are not in the course and are not read.
LATER = [
    "s14-security", "s15-stdlib-deep", "s16-wxpython-gui", "s17-packaging", "s18-data-engineering",
    "s19-databases-orm", "s20-rag", "s21-fastapi", "s22-rapidfuzz-entity", "s23-computer-vision",
    "s24-rpa-advanced", "s25-streamlit-dashboards", "s26-integrator-phase1", "s27-async-concurrency",
    "s28-llm-agents", "s29-mlops", "s30-security-infra", "s31-streaming-data", "s32-microservices",
    "s33-advanced-models", "s34-cv-ai-integration", "s35-system-design", "s36-ai-apis-advanced",
    "s37-dbt-bigquery", "s38-performance-extreme", "s39-integrator-phase2", "s40-architecture-ddd",
    "s41-llm-finetuning", "s42-graph-rag", "s43-llmops", "s44-multimodal", "s45-iac",
    "s46-gpu-computing", "s47-opensource", "s48-ai-governance", "s49-data-contracts",
    "s50-tech-leadership", "s51-integrator-final", "s52-career-strategy",
]
ALL_LIVE = BATCH_1 + LATER
#: Self-checks that "always longest" passes today. Exact: remove a section once its distractors are rewritten.
# 2026-11-11, proposal 10 S01: the commit-message self-check got a distractor longer than its key,
# so s01-setup no longer answers to "pick the longest".
# 2026-11-17, proposal 10 S04: five S04 keys were rebalanced against their distractors,
# so s04-iteration-summaries no longer answers to "pick the longest".
# 2026-11-18, proposal 10 S07: five S07 keys (particles, search/fullmatch, nested quantifiers,
# re.compile, phone digits) are no longer the longest option; "always longest" now scores 4/10.
# 2026-11-18, proposal 10 S09: seven S09 keys got distractors at least as long as the key, and the
# minimal-repro key now says "autocontenido"; "always longest" now scores 1/11.
# 2026-11-18, proposal 10 S12: the absurd distractors were replaced and the key's length rank is
# spread (no rank holds more than 2 of 7); "always longest" no longer passes S12.
# 2026-11-19, proposal 10 S13: the absurd distractors were replaced and the key's length rank is
# spread (2, 3, 2 and 2 of 9); "always longest" now scores 2/9 and the list is empty.
LONGEST_OWED: set[str] = set()
SHORTEST_OWED: set[str] = set()


def picks_key(question: dict, choose) -> bool:
    lengths = [len(option) for option in question["options"]]
    return lengths[question["correctIndex"]] == choose(lengths)


def score(questions: list[dict], choose) -> float:
    return sum(picks_key(q, choose) for q in questions) / len(questions)


def passable(by_section: dict[str, list[dict]], choose) -> set[str]:
    return {stem for stem, qs in by_section.items() if qs and score(qs, choose) >= PASS_MARK}


class StrategyCanFail(unittest.TestCase):
    QUESTIONS = [
        {"options": ["a", "bb", "ccc", "the long key"], "correctIndex": 3},
        {"options": ["a", "bb", "ccc", "another long key"], "correctIndex": 3},
        {"options": ["short", "a much longer distractor", "mid size", "key"], "correctIndex": 3},
    ]

    def test_longest_is_measured(self) -> None:
        self.assertAlmostEqual(score(self.QUESTIONS, max), 2 / 3)
        self.assertEqual(passable({"x": self.QUESTIONS[:2]}, max), {"x"})

    def test_shortest_is_measured(self) -> None:
        self.assertEqual(passable({"x": self.QUESTIONS[2:]}, min), {"x"})
        self.assertEqual(passable({"x": self.QUESTIONS[:2]}, min), set())


@unittest.skipUnless(shutil.which("node"), "needs node to read the section modules")
class EverySectionSelfCheck(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        done = subprocess.run(
            ["node", "--import", "tsx", "scripts/selfcheck_export.mts", *ALL_LIVE],
            cwd=ROOT, capture_output=True, text=True, check=True, timeout=300,
        )
        cls.by_section = json.loads(done.stdout)

    def test_every_section_was_read(self) -> None:
        self.assertEqual(sorted(self.by_section), sorted(ALL_LIVE))
        self.assertEqual(len(ALL_LIVE), 52)
        self.assertGreaterEqual(sum(len(q) for q in self.by_section.values()), 350)

    def test_always_longest_is_exactly_the_owed(self) -> None:
        self.assertEqual(sorted(passable(self.by_section, max)), sorted(LONGEST_OWED))

    def test_always_shortest_is_exactly_the_owed(self) -> None:
        self.assertEqual(sorted(passable(self.by_section, min)), sorted(SHORTEST_OWED))


if __name__ == "__main__":
    unittest.main()
