"""S01 must not teach that every Mac shell prompt ends in `%`.

Apple (support.apple.com/102360): "zsh (Z shell) is the default shell for all newly created user
accounts, starting with macOS 10.15." Accounts created earlier keep bash, whose prompt ends in
`$`. A sentence that ties `%` to macOS therefore needs the 10.15 qualifier close by, or a
learner on an older account reads their `$` as a sign that something is wrong.
"""

from __future__ import annotations

from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[2]
SECTION = ROOT / "src/lib/course/sections/s01-setup.ts"

# A mention of macOS followed, in the same sentence, by the `%` prompt.
PERCENT_ON_MACOS = re.compile(r"macOS[^.]{0,160}`%`")
# How far after that mention the 10.15 qualifier may stand (about two sentences).
QUALIFIER_WINDOW = 260


def unscoped_percent_claims(text: str) -> list[str]:
    """Each `%`-on-macOS mention with no "10.15" qualifier near it."""
    found = []
    for match in PERCENT_ON_MACOS.finditer(text):
        nearby = text[match.start(): match.end() + QUALIFIER_WINDOW]
        if "10.15" not in nearby:
            found.append(match.group(0))
    return found


OLD = (
    "Por ejemplo, Ana abre Terminal en macOS y ve una línea que termina en `%`, la señal de que "
    "la shell espera una orden (en Linux suele ser `$`). Escribe `python3 --version`."
)
NEW = (
    "Por ejemplo, Ana abre Terminal en macOS y ve una línea que termina en `%`, la señal de que "
    "la shell espera una orden. En Linux, y en cuentas de Mac creadas antes de macOS 10.15 "
    "(2019), esa línea suele terminar en `$`. Escribe `python3 --version`."
)


class PromptByMacOSAccount(unittest.TestCase):
    def test_the_check_flags_the_unscoped_sentence_and_passes_the_scoped_one(self) -> None:
        self.assertEqual(len(unscoped_percent_claims(OLD)), 1, "the old S01 sentence must be flagged")
        self.assertEqual(unscoped_percent_claims(NEW), [], "the corrected sentence must pass")

    def test_s01_ties_the_percent_prompt_to_newer_mac_accounts(self) -> None:
        source = SECTION.read_text(encoding="utf-8")
        self.assertTrue(
            PERCENT_ON_MACOS.search(source),
            "S01 no longer mentions the `%` prompt on macOS; update or retire this test",
        )
        self.assertEqual(
            unscoped_percent_claims(source),
            [],
            "S01 says a Mac prompt ends in `%` without saying that accounts created before "
            "macOS 10.15 (2019) use bash and show `$`. Restore the qualifier.",
        )


if __name__ == "__main__":
    unittest.main()
