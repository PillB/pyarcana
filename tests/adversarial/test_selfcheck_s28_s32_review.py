"""The S28-S32 Autochecks: no joke distractors, no key that gives itself away, no claim the section contradicts.

Review of S28-S32 (25 Dec, PRs 242-246) found Autocheck items that a learner could answer without
knowing the topic: one-word joke distractors («Subir isolation», «Solo color en UI», «El catálogo»)
beside a full-sentence key, and keys that were the longest option in most of a section. It also found
two statements the section itself contradicts: S30 said a missing field «aporta 0», while its scorer
omits the field from numerator and denominator (and its theory calls contributing 0 a hidden
penalty); and S30 named the grey band in English, «clerical review».

The defect is modelled two ways. A distractor shorter than 45% of its key is the shape of a joke
option, measured for every question; and the specific strings found are pinned, so a revert to them
fails even if lengths are balanced. Mutation: the section files at 425a7229 (before this change) fail
every test in EveryReviewedSection.
"""

from __future__ import annotations

import json
import shutil
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SECTIONS = ["s28-llm-agents", "s29-mlops", "s30-security-infra", "s31-streaming-data",
            "s32-microservices", "s33-advanced-models", "s34-cv-ai-integration",
            "s35-system-design", "s36-ai-apis-advanced", "s37-dbt-bigquery",
            "s38-performance-extreme", "s39-integrator-phase2", "s40-architecture-ddd",
            "s41-llm-finetuning", "s42-graph-rag", "s43-llmops", "s44-multimodal", "s45-iac",
            "s46-gpu-computing", "s47-opensource", "s48-ai-governance", "s49-data-contracts",
            "s50-tech-leadership", "s51-integrator-final", "s52-career-strategy"]
MIN_DISTRACTOR_SHARE = 0.45
JOKES = [
    "Inferir fraude", "Borrar historia", "Subir isolation", "Drop de tabla cada noche", "Solo un match eterno",
    "Ignorar rollback", "Marca fraude automático", "Ya hay índice mágico aunque no lo creaste",
    "Debes imprimir la palabra INDEX sin mirar el plan", "Solo CPU", "Tamaño del disco", "borrado",
    "Solo color en UI", "Entrenar redes neuronales obligatoriamente", "Ocultar el path",
    "sin tipo, solo con layout visual", "Todo el grafo del banco", "Solo categóricas", "El catálogo",
    "Solo importa en UI", "el número de líneas del notebook", "si el grafo tiene degree > 0", "promover fs-vN vacío",
]


def short_distractors(questions: list[dict]) -> list[tuple[int, str]]:
    out = []
    for i, q in enumerate(questions):
        key = len(q["options"][q["correctIndex"]])
        out += [(i, o) for j, o in enumerate(q["options"]) if j != q["correctIndex"] and len(o) < MIN_DISTRACTOR_SHARE * key]
    return out


def key_longest_share(questions: list[dict]) -> float:
    return sum(len(q["options"][q["correctIndex"]]) == max(map(len, q["options"])) for q in questions) / len(questions)


class MeasuresTheDefect(unittest.TestCase):
    def test_a_joke_beside_a_full_key_is_caught(self) -> None:
        q = {"options": ["Evitar duplicar el mismo par en orden invertido", "Inferir fraude", "Ordenar los pares por score al insertarlos", "x" * 30], "correctIndex": 0}
        self.assertEqual(short_distractors([q]), [(0, "Inferir fraude")])
        self.assertEqual(key_longest_share([q]), 1.0)


@unittest.skipUnless(shutil.which("node"), "needs node to read the section modules")
class EveryReviewedSection(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        done = subprocess.run(["node", "--import", "tsx", "scripts/selfcheck_export.mts", *SECTIONS],
                              cwd=ROOT, capture_output=True, text=True, check=True, timeout=300)
        cls.by_section = json.loads(done.stdout)

    def test_no_distractor_is_a_fraction_of_its_key(self) -> None:
        found = {s: short_distractors(qs) for s, qs in self.by_section.items() if short_distractors(qs)}
        self.assertEqual(found, {}, f"distractors under {MIN_DISTRACTOR_SHARE:.0%} of the key's length; "
                         "rewrite them as a plausible misconception")

    def test_the_key_is_not_the_longest_in_most_questions(self) -> None:
        over = {s: round(key_longest_share(qs), 2) for s, qs in self.by_section.items() if key_longest_share(qs) > 0.5}
        self.assertEqual(over, {}, "share of questions whose key is the longest option, per section")

    def test_the_joke_options_found_in_review_are_gone(self) -> None:
        options = {o for qs in self.by_section.values() for q in qs for o in q["options"]}
        self.assertEqual(sorted(options & set(JOKES)), [])

    def test_s30_states_its_own_missing_rule_in_spanish(self) -> None:
        qs = self.by_section["s30-security-infra"]
        missing = next(q for q in qs if q["question"].startswith("Un campo vacío"))
        self.assertIn("se omite del numerador y del denominador", missing["explanation"])
        self.assertNotIn("aportar 0 al peso", missing["explanation"])
        band = next(q for q in qs if q["question"].startswith("Scores entre t_low y t_high"))
        self.assertTrue(band["options"][band["correctIndex"]].startswith("revisión clerical"))
        self.assertNotIn("clerical review", band["options"])

    def test_s32_separates_leakage_from_skew(self) -> None:
        q = next(q for q in self.by_section["s32-microservices"] if q["question"].startswith("Al estandarizar amount"))
        self.assertRegex(q["explanation"], r"sobre test es leakage")
        self.assertRegex(q["explanation"], r"en serve es skew")


@unittest.skipUnless(shutil.which("node"), "needs node to read the section modules")
class LaterReviewItems(unittest.TestCase):
    """Items the review thread sent from S33-S36 (PRs 248-250). Mutation: the files at 0f72b1c4 fail all four."""

    @classmethod
    def setUpClass(cls) -> None:
        stems = ["s33-advanced-models", "s35-system-design", "s36-ai-apis-advanced"]
        done = subprocess.run(["node", "--import", "tsx", "scripts/selfcheck_export.mts", *stems],
                              cwd=ROOT, capture_output=True, text=True, check=True, timeout=300)
        cls.by_section = json.loads(done.stdout)

    def text(self, stem: str) -> str:
        return json.dumps(self.by_section[stem], ensure_ascii=False)

    def test_s33_says_breach_nowhere(self) -> None:
        self.assertNotIn("breach", self.text("s33-advanced-models"))

    def test_s35_precision_is_a_count_out_of_8(self) -> None:
        q = self.by_section["s35-system-design"][4]["question"]
        self.assertIn("n=8", q)
        self.assertNotIn("precision=0.9 ", q)  # no k/8 equals 0.9
        self.assertIn("precision=0.875", q)

    def test_s36_uses_the_sections_own_words(self) -> None:
        t = self.text("s36-ai-apis-advanced")
        for word in ("flaggear", "Kafka lag", "workbench"):
            self.assertNotIn(word, t)

    def test_s33_joke_distractors_are_gone(self) -> None:
        options = {o for q in self.by_section["s33-advanced-models"] for o in q["options"]}
        self.assertEqual(options & {"Omitir unidad", "Ignorar prevalencia", "Registrar runs", "Fijar seed"}, set())


if __name__ == "__main__":
    unittest.main()
