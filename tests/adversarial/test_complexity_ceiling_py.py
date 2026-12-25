"""chore(lint): the Python cyclomatic complexity ceiling is enforced, not only configured.

Correct behaviour: under the repository's own pyproject.toml, Ruff accepts a function at the
ceiling and flags one with one more branch as C901, and the ceiling equals the TypeScript one.
Defects this catches: C901 dropped from the rule selection (a config that names a ceiling but no
longer applies it); max-complexity raised past 10 without the owner; the two languages drifting
apart; a Ruff that never ran reading as a clean pass.

Asserting the config value alone would be tautological, so the probes are linted for real.
"""

from __future__ import annotations

import re
import shutil
import subprocess
import sys
import tomllib
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CONFIG = tomllib.loads((ROOT / "pyproject.toml").read_text(encoding="utf-8"))
CEILING = CONFIG["tool"]["ruff"]["lint"]["mccabe"]["max-complexity"]
RUFF_VERSION = "0.16.9"
RUFF = [shutil.which("ruff")] if shutil.which("ruff") else [sys.executable, "-m", "ruff"]


def _fn(branches: int) -> str:
    """n if-branches give complexity n + 1."""
    body = "".join(f"    if x == {i}:\n        return {i}\n" for i in range(branches))
    return f"def f(x):\n{body}    return -1\n"


def _c901(code: str) -> list[str]:
    version = subprocess.run([*RUFF, "--version"], capture_output=True, text=True)
    assert version.returncode == 0, f"ruff is not installed or not runnable: {version.stderr.strip()}"
    # Pinned like CI and scripts/complexity_gate.mjs: another ruff can count differently.
    assert RUFF_VERSION in version.stdout, f"ruff is {version.stdout.strip()}, pinned {RUFF_VERSION}: pip install ruff=={RUFF_VERSION}"
    out = subprocess.run(
        [*RUFF, "check", "--no-cache", "--config", str(ROOT / "pyproject.toml"),
         "--stdin-filename", "scripts/probe.py", "-"],
        input=code, capture_output=True, text=True, cwd=ROOT,
    )
    # exit 0 = clean, 1 = violations, 2 = ruff error. Without this a ruff that never ran returns
    # nothing, and the "passes" test would pass for the wrong reason.
    assert out.returncode in (0, 1), f"ruff failed (exit {out.returncode}): {out.stderr.strip()}"
    return [line for line in out.stdout.splitlines() if "C901" in line]


class ComplexityCeilingPython(unittest.TestCase):
    def test_function_at_ceiling_passes(self) -> None:
        self.assertEqual(_c901(_fn(CEILING - 1)), [], f"a function AT the ceiling ({CEILING}) was flagged")

    def test_one_branch_over_ceiling_fails(self) -> None:
        # No --select here: the project's own selection is used, so dropping C901 fails this test.
        hits = _c901(_fn(CEILING))
        self.assertEqual(len(hits), 1, f"a function at {CEILING + 1} passed pyproject.toml's ruff config: {hits}")

    def test_ceiling_is_at_most_10(self) -> None:
        self.assertLessEqual(
            CEILING, 10, "McCabe 1976 / NIST SP 500-235: raising the ceiling needs the owner's written approval"
        )

    def test_python_and_typescript_ceilings_agree(self) -> None:
        eslint = (ROOT / "eslint.config.mjs").read_text(encoding="utf-8")
        m = re.search(r"export const COMPLEXITY_CEILING = (\d+);", eslint)
        self.assertIsNotNone(m, "eslint.config.mjs no longer exports COMPLEXITY_CEILING")
        self.assertEqual(int(m.group(1)), CEILING, "pyproject.toml and eslint.config.mjs disagree on the ceiling")


if __name__ == "__main__":
    unittest.main()
