"""Proposal 16 (S28-S52 review): exam keys that graded a joke distractor as the right answer.

The first-pass review of the S40-S52 exam banks found nine questions whose stored key pointed at a
joke option ("El logo no cargó", "Tener tests", "Reemplazar authz") while the explanation described
option 0. Every key in those banks was stored at index 1, and in these nine the author had written
the right answer first. A learner who answered as the lesson teaches was marked wrong.

Each question keeps its key at index 1 (the app shuffles options per attempt, src/lib/exam-draw.ts)
and gets three plausible distractors at least as long as the key, so the fix does not add a length
cue. S28-EXAM-06 and S30-EXAM-10 are fixed in their own section pull requests.

Run: .venv-content/bin/python -m unittest tests.adversarial.test_proposal16_keys
"""
from __future__ import annotations

import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))

import exam_bank  # noqa: E402

#: (bank slug, question, the joke option that used to be graded right, a phrase of the right answer)
KEYS = [
    ("graph-rag", "Fijar versiones de dependencias ayuda a:",
     "Que pip elija al azar cada deploy", "mismo entorno"),
    ("llmops", "Readiness falla cuando:", "El logo no cargó", "base de datos"),
    ("llmops", "Debug efímero (ephemeral container) es preferible a:",
     "Nunca poder diagnosticar", "shell con root"),
    ("multimodal", "Condiciones if: en jobs evitan:", "Tener tests", "job de deploy"),
    ("multimodal", "Separar secrets por environment evita:", "Tener staging", "fork"),
    ("iac", "Roles temporales (OIDC) son preferibles a:", "MFA de humanos", "access key"),
    ("gpu-computing", "Una ventana tumbling de 5 min agrupa:",
     "Siempre todo el histórico", "no se solapan"),
    ("ai-governance", "Deduplicar chunks cercanos reduce:",
     "La necesidad de embeddings", "casi idénticos"),
    ("tech-leadership", "¿Para qué se compara con un límite el costo por tarea del candidato en el canary?",
     "Reemplazar authz", "gasto excesivo"),
]


def question(slug: str, text: str) -> dict:
    hits = [q for q in exam_bank.bank_for(slug) if q["question"] == text]
    if len(hits) != 1:
        raise AssertionError(f"expected one {text!r} in bank {slug!r}, found {len(hits)}. "
                             "Next step: the question was reworded; update KEYS with its new stem.")
    return hits[0]


def key_text(q: dict) -> str:
    return q["options"][q["correctIndex"]]


class WrongKeysAreFixed(unittest.TestCase):
    def test_the_joke_option_is_no_longer_graded_right(self) -> None:
        for slug, text, joke, _ in KEYS:
            with self.subTest(bank=slug, question=text):
                self.assertNotEqual(key_text(question(slug, text)), joke,
                                    f"{slug}: {text!r} still grades {joke!r} as the right answer")

    def test_the_key_is_the_answer_the_lesson_teaches(self) -> None:
        for slug, text, _, phrase in KEYS:
            with self.subTest(bank=slug, question=text):
                key = key_text(question(slug, text))
                self.assertIn(phrase, key, f"{slug}: expected the key to contain {phrase!r}, got {key!r}")

    def test_the_explanation_answers_the_distractors(self) -> None:
        """The old explanations were English labels ("Env-scoped secrets."). A rationale that names
        no distractor cannot tell a learner why their answer was wrong."""
        for slug, text, _, _ in KEYS:
            with self.subTest(bank=slug, question=text):
                expl = question(slug, text)["explanation"]
                self.assertGreaterEqual(len(expl.split()), 25,
                                        f"{slug}: explanation too thin to address distractors: {expl!r}")

    def test_the_fix_adds_no_length_cue(self) -> None:
        for slug, text, _, _ in KEYS:
            with self.subTest(bank=slug, question=text):
                q = question(slug, text)
                lengths = [len(o) for o in q["options"]]
                key_len = lengths[q["correctIndex"]]
                self.assertLess(key_len, max(lengths),
                                f"{slug}: the key is the longest option ({lengths}); a learner can pick it by length")


if __name__ == "__main__":
    unittest.main()
