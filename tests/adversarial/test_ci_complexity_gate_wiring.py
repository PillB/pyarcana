"""The lint job runs both complexity ratchets, and the done lists name both (owner decision O25).

Adapted from the branch claude/complexity-gate-python-r4 when its Python gate was brought in
(owner, 2026-12-25). Correct behaviour: CI's lint job runs the Python gate under Python 3.12 and
diffs its baseline; package.json, AGENTS.md and CLAUDE.md name the Python gate under the TypeScript
one. Defect this catches: a gate that exists but no CI step or done list runs, so it rots silently.
Read as text: the job is the block from `  quick-checks:` to `  adversarial-unit:`, since the
lint job became steps of Quick checks (PR 232).
"""
from __future__ import annotations

import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
WORKFLOW = (ROOT / ".github/workflows/tests.yml").read_text(encoding="utf-8")
SCRIPTS = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))["scripts"]
PY_STEP = "\n          python3 scripts/complexity_gate_py.py\n"


def lint_job() -> str:
    """The job that runs ESLint and the complexity ratchets: Quick checks since PR 232."""
    start = WORKFLOW.index("\n  quick-checks:\n")
    return WORKFLOW[start:WORKFLOW.index("\n  adversarial-unit:\n", start)]


def fenced_after(path: str, heading: str) -> list[str]:
    """The commands in the first fenced block after `heading`, comments and spacing removed."""
    text = (ROOT / path).read_text(encoding="utf-8")
    start = text.index("```", text.index(heading))
    body = text[text.index("\n", start) + 1:text.index("\n```", start)]
    return [line.split("#")[0].strip() for line in body.splitlines()]


class LintJobRunsBothRatchets(unittest.TestCase):
    def test_the_typescript_ratchet_runs_against_the_target_and_diffs_its_baseline(self):
        job = lint_job()
        self.assertIn("node scripts/complexity_gate.mjs --base-ref", job, "the TS gate no longer checks the target's baselines")
        self.assertIn("git diff --exit-code audit/fixer/complexity_baseline.json", job)

    def test_the_python_ratchet_runs_after_python_3_12_is_set_up(self):
        job = lint_job()
        self.assertIn(PY_STEP, job, "the lint job no longer runs scripts/complexity_gate_py.py")
        self.assertIn("python-version: '3.12'", job)
        self.assertLess(job.index("actions/setup-python@v5"), job.index(PY_STEP))

    def test_a_tightened_python_baseline_must_be_committed(self):
        self.assertIn("git diff --exit-code audit/fixer/complexity_baseline_py.json", lint_job())


class DoneListsNameBothRatchets(unittest.TestCase):
    PYTHON_GATE = "python3.12 scripts/complexity_gate_py.py"

    def assert_python_gate_under_typescript_gate(self, path: str, heading: str) -> None:
        commands = fenced_after(path, heading)
        self.assertIn("node scripts/complexity_gate.mjs", commands, f"{path} ({heading}) lost the TypeScript ratchet")
        under = commands.index("node scripts/complexity_gate.mjs") + 1
        self.assertEqual(commands[under] if under < len(commands) else None, self.PYTHON_GATE,
                         f"{path} ({heading}) names the TypeScript ratchet but not the Python one under it")

    def test_agents_md_done_means_these_pass_names_the_python_ratchet(self):
        self.assert_python_gate_under_typescript_gate("AGENTS.md", "## Done means these pass")

    def test_claude_md_verification_block_names_the_python_ratchet(self):
        self.assert_python_gate_under_typescript_gate("CLAUDE.md", "## Verifying content")

    def test_each_ratchet_has_a_package_script(self):
        self.assertIn("scripts/complexity_gate.mjs", SCRIPTS.get("lint:complexity", ""))
        self.assertIn("scripts/complexity_gate_py.py", SCRIPTS.get("lint:complexity:py", ""))


if __name__ == "__main__":
    unittest.main()
