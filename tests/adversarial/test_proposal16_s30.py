'''Proposal 16, S30 (probabilistic entity resolution): the P1, P2 and P3 findings of the item-by-item review.

S30 closes CP-N3-A: comparators, missing fields and frequency, blocking and candidate recall, pair
cost and impossible pairs, a weighted score with two thresholds, the clerical queue and Union-Find,
the split by entity, and pairwise and co-cluster metrics. The review found five shapes.

First, a P1 in the exam: the item on combining fine blocking keys was keyed to "Explotar el costo de
pares", while the section teaches that a weak, coarse key explodes the cost and that an AND of fine
keys shrinks the blocks and can lose true pairs.

Second, code that contradicted its own prose: edit_sim scored two empty strings as full agreement
next to comparators that return None; pair_score raised KeyError on the missing field the paragraph
said it omitted; the review demo and the T3-B block unioned by hand whatever the queue said; a
policy and a label space were printed as literals.

Third, warnings with no running counterexample (rule B8): missing as disagreement, a key with
accents, a mixed pair sent to test, a false bridge between two clusters. Each block now runs the
error and the correction on the same data.

Fourth, exercises a wrong answer passed: strip() for collapsing spaces, `<` for the tolerance band,
recall over the candidates, a score filter instead of a type filter, a missing non_match branch, a
sorted label list, a pair split that looks only at its first entity.

Fifth, vocabulary and residue: entity resolution, blocking, Levenshtein, frozenset and Union-Find
used before they were explained; "calibración" with two meanings; authoring notes ("una sola vez,
aquí", "ya no es solo un nombre en el párrafo") and unaccented learner comments.
'''
from __future__ import annotations

import json
import os
import re
import subprocess
import sys
import tempfile
import unittest
from functools import lru_cache
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SECTION = ROOT / "src" / "lib" / "course" / "sections" / "s30-security-infra.ts"
sys.path.insert(0, str(ROOT / "scripts"))

import exam_bank  # noqa: E402

VENV_PY = ROOT / ".venv-content/bin/python"
if VENV_PY.exists():
    CONTENT_PY: Path | None = VENV_PY
elif os.environ.get("PYARCANA_PINNED_CONTENT_ENV") == "1":
    CONTENT_PY = Path(sys.executable)
else:
    CONTENT_PY = None
#: The snippets use only the standard library, but their pins are the 3.12 output the runtime audit
#: checks, so they run under the same interpreter and nowhere else.
needs_content_py = unittest.skipUnless(
    CONTENT_PY, "needs the pinned content interpreter (Python 3.12, the interpreter the pins were taken with)")

#: Node 20 (content-gates) exposes a .ts module's exports in this CommonJS package only on `default`.
DUMP = """
const mod = await import({path!r});
const section = mod.section30 ?? mod.default?.section30;
if (!section) throw new Error('section30 not found in ' + Object.keys(mod).join(','));
console.log(JSON.stringify(section));
"""


@lru_cache(maxsize=None)
def s30() -> dict:
    script = DUMP.format(path=str(SECTION))
    done = subprocess.run(["node", "--import", "tsx", "--input-type=module", "-e", script],
                          cwd=ROOT, capture_output=True, text=True, timeout=300)
    if done.returncode != 0:
        raise RuntimeError("could not read S30 through tsx: " + done.stderr[-800:])
    return json.loads(done.stdout)


def block(subtopic: str) -> dict:
    hits = [b for b in s30()["theory"] if b.get("subtopicId") == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one theory block {subtopic!r}, found {len(hits)}")
    return hits[0]


def prose(subtopic: str) -> str:
    b = block(subtopic)
    return " ".join(b["paragraphs"]) + " " + b.get("callout", {}).get("content", "")


def demo(subtopic: str) -> dict:
    hits = [d for d in s30()["iDo"]["steps"] if d["subtopicId"] == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one demo for {subtopic!r}, found {len(hits)}")
    return hits[0]


def exercise(ex_id: str) -> dict:
    hits = [e for e in s30()["weDo"]["steps"] if e.get("id") == ex_id]
    if len(hits) != 1:
        raise AssertionError(f"expected one exercise {ex_id!r}, found {len(hits)}")
    return hits[0]


def learner_strings(node, key: str = "") -> list[str]:
    """Prose a learner reads: every string except code, pinned output, URLs and the self-check,
    which another thread owns."""
    if key in ("code", "starterCode", "solutionCode", "output", "url", "selfCheck"):
        return []
    if isinstance(node, str):
        return [node]
    if isinstance(node, dict):
        return [s for k, v in node.items() for s in learner_strings(v, k)]
    if isinstance(node, list):
        return [s for v in node for s in learner_strings(v, key)]
    return []


def all_code() -> list[tuple[str, str]]:
    out = [(b.get("subtopicId") or b["heading"], b["code"]["code"]) for b in s30()["theory"] if b.get("code")]
    out += [(d["demoId"], d["code"]["code"]) for d in s30()["iDo"]["steps"]]
    for e in s30()["weDo"]["steps"]:
        out += [(e["id"] + " starter", e["starterCode"]["code"]), (e["id"], e["solutionCode"]["code"])]
    out.append(("youDo", s30()["youDo"]["starterCode"]))
    return out


def run_py(source: str) -> subprocess.CompletedProcess:
    if CONTENT_PY is None:
        raise unittest.SkipTest("needs the pinned content interpreter")
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp) / "snippet.py"
        path.write_text(source, encoding="utf-8")
        return subprocess.run([str(CONTENT_PY), "-I", str(path)], capture_output=True,
                              text=True, timeout=120, encoding="utf-8", cwd=tmp)


def stdout_of(source: str) -> str:
    done = run_py(source)
    if done.returncode != 0:
        raise AssertionError("snippet raised: " + done.stderr[-600:])
    return done.stdout.rstrip("\n")


def escaped(solution: str, pinned: str, mutated_code: str) -> str:
    """Empty when the planted mistake shows (the run fails or the output differs from the pin).

    Otherwise it is what the mutant printed, so a failure says which behaviour survived."""
    if mutated_code == solution:
        raise AssertionError("the mutation did not change the code")
    done = run_py(mutated_code)
    if done.returncode != 0 or done.stdout.rstrip("\n") != pinned.rstrip("\n"):
        return ""
    return "exit 0 and the pinned output:\n" + done.stdout[-400:]


def mutated(code: str, old: str, new: str) -> str:
    if code.count(old) != 1:
        raise AssertionError(f"mutation anchor found {code.count(old)} times: {old!r}")
    return code.replace(old, new)


def defs_of(code: str, *names: str) -> str:
    """The top-level `def` blocks of the snippet with these names, so a test can call them."""
    chunks = re.split(r"\n(?=\S)", code)
    picked = [c for c in chunks if any(c.startswith(f"def {n}(") for n in names)]
    if len(picked) != len(names):
        raise AssertionError(f"expected defs {names} in the snippet, found {len(picked)}")
    return "\n".join(picked) + "\n"


class EveryPinRuns(unittest.TestCase):
    @needs_content_py
    def test_theory_and_demo_code_prints_its_pinned_output(self) -> None:
        # The count is a floor, not a ceiling: it catches a lost example without blocking an added one.
        snippets = [(b.get("subtopicId") or b["heading"], b["code"]) for b in s30()["theory"]
                    if b.get("code") and b["code"]["language"] == "python"]
        snippets += [(d["demoId"], d["code"]) for d in s30()["iDo"]["steps"]]
        self.assertGreaterEqual(len(snippets), 17, f"a theory or demo example was lost: {[n for n, _ in snippets]}")
        for name, code in snippets:
            with self.subTest(name):
                self.assertEqual(stdout_of(code["code"]), code["output"].rstrip("\n"))

    @needs_content_py
    def test_every_solution_hits_its_pin_and_no_starter_does(self) -> None:
        for e in s30()["weDo"]["steps"]:
            with self.subTest(e["id"]):
                pin = e["solutionCode"]["output"].rstrip("\n")
                self.assertEqual(stdout_of(e["solutionCode"]["code"]), pin)
                done = run_py(e["starterCode"]["code"])
                self.assertTrue(done.returncode != 0 or done.stdout.rstrip("\n") != pin,
                                f"the starter of {e['id']} already prints the expected output {pin!r}")

    def test_no_code_prints_a_bare_label(self) -> None:
        """THEORY-06.1, THEORY-08.3, IDO-06.1: a printed literal carried no information."""
        for name, code in all_code():
            with self.subTest(name):
                self.assertNotRegex(code, r'print\(\s*"policy",\s*"filter_before_score"\s*\)')
                self.assertNotRegex(code, r'print\(\s*"label_space"')
                self.assertNotIn('"review_applied"', code)


class TheMissingContractHolds(unittest.TestCase):
    """THEORY-03.1, THEORY-07.1, IDO-01.1, THEORY-04.1: vacío no es acuerdo, in every comparator and scorer."""

    @needs_content_py
    def test_every_text_comparator_returns_none_for_an_empty_side(self) -> None:
        theory = defs_of(block("S30-T1-A")["code"]["code"], "exact", "token_jaccard", "edit_sim")
        out = stdout_of(theory + 'print([f(a, b) for f in (exact, token_jaccard, edit_sim)'
                                 ' for a, b in (("", ""), ("", "Ana"), ("Ana", ""))])')
        self.assertEqual(out, str([None] * 9))
        dm = defs_of(demo("S30-T1-A")["code"]["code"], "exact", "jac")
        self.assertEqual(stdout_of(dm + 'print([exact("", ""), jac("", ""), exact("", "x"), jac("x", "")])'),
                         "[None, None, None, None]")
        # Negative control: the old edit_sim scored two empty strings as full agreement, and the old
        # demo jac did the same.
        old_edit = ('def edit_sim(a, b):\n    la, lb = len(a), len(b)\n    if la == 0 and lb == 0:\n        return 1.0\n'
                    '    return 0.0\nprint(edit_sim("", ""))\n')
        self.assertEqual(stdout_of(old_edit), "1.0")
        old_jac = ('def jac(a, b):\n    ta, tb = set(a.split()), set(b.split())\n'
                   '    return len(ta & tb) / len(ta | tb) if ta | tb else 1.0\nprint(jac("", ""))\n')
        self.assertEqual(stdout_of(old_jac), "1.0")

    @needs_content_py
    def test_pair_score_omits_a_missing_field(self) -> None:
        code = block("S30-T3-A")["code"]
        self.assertIn("phone_missing 0.972 auto_match", code["output"])
        scorer = defs_of(code["code"], "pair_score")
        out = stdout_of(scorer + 'print(round(pair_score({"name": 0.95, "email": 1.0}, '
                                 '{"name": 0.5, "email": 0.4, "phone": 0.1}), 3))')
        self.assertEqual(out, "0.972")
        self.assertIn("los dos teléfonos existen y no coinciden", prose("S30-T3-A"))
        # Negative control: the old pair_score summed over every weight and raised KeyError.
        old = ('def pair_score(sims, weights):\n    num = sum(sims[k] * weights[k] for k in weights)\n'
               '    return num / sum(weights.values())\npair_score({"name": 0.95, "email": 1.0}, '
               '{"name": 0.5, "email": 0.4, "phone": 0.1})\n')
        self.assertIn("KeyError", run_py(old).stderr)

    def test_the_penalty_is_shown_running(self) -> None:
        out = block("S30-T1-B")["code"]["output"].splitlines()
        self.assertEqual(out[-2:], ["penaliza 0.66", "omite 0.943"])
        callout = block("S30-T1-B")["callout"]["content"]
        self.assertIn("0.943", callout)
        self.assertNotIn("falsos negativos de revisión", callout)


class TheCorrectionRunsNextToTheError(unittest.TestCase):
    @needs_content_py
    def test_blocking_folds_accents_and_measures_again(self) -> None:
        """THEORY-05.2, IDO-03.1."""
        out = block("S30-T2-A")["code"]["output"].splitlines()
        self.assertEqual([l for l in out if l.startswith("candidate_recall")],
                         ["candidate_recall 0.0", "candidate_recall 1.0"])
        dm = demo("S30-T2-A")["code"]["code"]
        self.assertIn('"Ana López"', dm, "the demo must start from the records of the theory, with accents")
        # Without the fold the same demo loses the gold pair.
        unfolded = mutated(dm, 'return "".join(c for c in unicodedata.normalize("NFD", s) if not unicodedata.combining(c))',
                           "return s")
        self.assertIn("recall 0.0", stdout_of(unfolded))

    @needs_content_py
    def test_the_impossible_filter_changes_how_often_the_scorer_runs(self) -> None:
        """THEORY-06.1."""
        code = block("S30-T2-B")["code"]
        self.assertTrue(code["output"].endswith("scored 2 of 3"),
                        "the block must count scorer calls: got " + repr(code["output"][-80:]))
        self.assertIn("scored 3 of 3", stdout_of(mutated(code["code"], "if not impossible(a, b):", "if True:")))

    @needs_content_py
    def test_the_queue_decision_drives_the_union_and_merges_are_validated(self) -> None:
        """THEORY-08.1, 08.3, YOUDO-01.2: union only on match, and a false bridge is refused."""
        code = block("S30-T3-B")["code"]
        self.assertEqual(code["output"].splitlines(),
                         ["same_cluster True", "e9_aparte True", "union_validada False",
                          "sobrefusion False", "sin_validar True"])
        undecided = mutated(code["code"], '"email": 0.5}, "decision": "match"}', '"email": 0.5}, "decision": "uncertain"}')
        self.assertIn("same_cluster False", stdout_of(undecided))
        unchecked = mutated(code["code"], "                return False\n", "                pass\n")
        self.assertIn("sobrefusion True", stdout_of(unchecked))
        self.assertIn("**Union-Find** guarda, para cada registro, un «padre»", prose("S30-T3-B"))
        # Negative control: the old block unioned by hand; changing the queue changed nothing.
        old = ('p = {}\ndef find(x):\n    p.setdefault(x, x)\n    if p[x] != x:\n        p[x] = find(p[x])\n    return p[x]\n'
               'def union(a, b):\n    p[find(b)] = find(a)\nunion("e1", "e2")\nunion("e2", "e3")\n'
               'review_queue = [{"pair": ("e3", "e4"), "decision": "uncertain"}]\nunion("e3", "e4")\n'
               'print(find("e1") == find("e4"))\n')
        self.assertEqual(stdout_of(old), "True")

    @needs_content_py
    def test_the_demo_reads_the_decision(self) -> None:
        """IDO-06.1."""
        dm = demo("S30-T3-B")["code"]
        self.assertEqual(dm["output"], "match True")
        self.assertEqual(stdout_of(mutated(dm["code"], '"decision": "match"}', '"decision": "uncertain"}')),
                         "uncertain False")

    def test_the_two_bucket_split_is_shown_leaking(self) -> None:
        """THEORY-09.1."""
        out = block("S30-T4-A")["code"]["output"].splitlines()
        self.assertEqual(out[0], "dos_cubos_overlap 1")
        self.assertEqual(out[-1], "entity_overlap 0")


#: (exercise, old, new): the usual wrong answer, planted in the solution; the pin must catch it.
MUTATIONS = [
    ("S30-T1-A-E1", 'na = " ".join(a.casefold().split())\nnb = " ".join(b.casefold().split())',
     "na = a.casefold().strip()\nnb = b.casefold().strip()"),
    ("S30-T1-A-E3", "delta <= tol_days", "delta < tol_days"),
    ("S30-T2-A-E2", "/ len(gold)", "/ len(candidates)"),
    ("S30-T2-B-E1", "grande = max(sizes)", "grande = sum(sizes)"),
    ("S30-T2-B-E1", "grande > TOPE", "grande >= TOPE"),
    ("S30-T2-B-E3", 'if a["type"] == b["type"]', 'if a["s"] >= 0.5'),
    ("S30-T3-A-E1", "/ (0.6 + 0.2)", "/ 2"),
    ("S30-T3-A-E2", '    if s <= t_low:\n        return "non_match"\n', ""),
    ("S30-T3-A-E2", "s <= t_low", "s < t_low"),
    ("S30-T3-A-E3", " / sum(weights.values())", ""),
    ("S30-T3-A-E3", '"explain": dict(sims)', '"explain": {"name": sims["name"], "email": sims["email"]}'),
    ("S30-T3-B-E3", "print([x for x in proposed if x in allowed])", "print(sorted(x for x in proposed if x in allowed))"),
    ("S30-T4-A-E1", "{a, b} <= train_e", "a in train_e"),
    ("S30-T4-A-E3", "if ents.isdisjoint(train_e):", "if a not in train_e:"),
]

#: The same mistakes on the fixtures before this round: each printed the old pin.
OLD_FIXTURES = [
    ("S30-T1-A-E1", 'a, b = "  Ana  ", "ana"\nprint(1.0 if a.casefold().strip() == b.casefold().strip() else 0.0)', "1.0"),
    ("S30-T1-A-E3", "print(0.5 if 0 < 2 < 3 else 0.0)", "0.5"),
    ("S30-T2-A-E2", 'gold = {frozenset(("r1", "r2")), frozenset(("r3", "r4"))}\n'
                    'candidates = {frozenset(("r1", "r2")), frozenset(("r5", "r6"))}\n'
                    "print(len(gold & candidates) / len(candidates))", "0.5"),
    ("S30-T2-B-E3", 'pairs = [({"s": 1.0}, {"s": 1.0}), ({"s": 0.2}, {"s": 0.2}), ({"s": 0.9}, {"s": 0.8})]\n'
                    'print(sum(1 for a, b in pairs if a["s"] >= 0.5))', "2"),
    ("S30-T3-A-E2", 's, t_high, t_low = 0.7, 0.9, 0.5\nprint("auto_match" if s >= t_high else "review")', "review"),
    ("S30-T3-A-E3", 'sims = {"name": 0.95, "email": 1.0, "phone": 0.0}\n'
                    'weights = {"name": 0.5, "email": 0.4, "phone": 0.1}\n'
                    "print(round(sum(sims[k] * weights[k] for k in weights), 3))", "0.875"),
    ("S30-T3-B-E3", 'proposed = ["match", "fraud", "non_match", "kinship", "uncertain"]\n'
                    'print(sorted(x for x in proposed if x in {"match", "non_match", "uncertain"}))',
     "['match', 'non_match', 'uncertain']"),
    ("S30-T4-A-E1", 'a, b = "e1", "e2"\nprint("train" if a in {"e1", "e2", "e3"} else "test")', "train"),
    ("S30-T4-A-E3", 'train_e = {"e1", "e2", "e3"}\n'
                    'def label(a, b):\n    if {a, b} <= train_e:\n        return "train"\n'
                    '    if a not in train_e:\n        return "test"\n    return "cross_split"\n'
                    'print([label(a, b) for a, b in [("e1", "e2"), ("e4", "e5"), ("e1", "e4")]])',
     "['train', 'test', 'cross_split']"),
]


class ExercisesCatchTheUsualMistake(unittest.TestCase):
    """WEDO-01, 03, 08, 10, 12, 13, 14, 15, 18, 19, 21: a wrong answer passed on the old fixtures."""

    @needs_content_py
    def test_each_planted_mistake_changes_the_output(self) -> None:
        for ex_id, old, new in MUTATIONS:
            e = exercise(ex_id)
            sol, pin = e["solutionCode"]["code"], e["solutionCode"]["output"]
            with self.subTest(ex_id, old=old[:40]):
                self.assertEqual(escaped(sol, pin, mutated(sol, old, new)), "",
                    "the planted mistake still prints the pinned output, so the exercise does not detect it. "
                    "Next step: make the fixture reach the branch the mistake changes.")

    @needs_content_py
    def test_the_planted_mistakes_passed_the_old_fixtures(self) -> None:
        """Negative control: on the fixtures before this round, the same mistakes went unseen."""
        for ex_id, code, pin in OLD_FIXTURES:
            with self.subTest(ex_id):
                self.assertEqual(stdout_of(code), pin)

    @needs_content_py
    def test_the_precision_hint_runs_as_written(self) -> None:
        """WEDO-22.1: the instruction says the hint's sum(...) can be pasted."""
        e = exercise("S30-T4-B-E1")
        setup = e["solutionCode"]["code"].split("tp =")[0]
        out = stdout_of(setup + e["hint"].replace("; ", "\n") + "\nprint(tp, fp)\n")
        self.assertEqual(out, "2 1")
        # Negative control: the old hint had no generator, so pasting it raised.
        self.assertNotEqual(run_py(setup + "tp = sum(t==1 and p==1)\n").returncode, 0)

    def test_hints_match_the_starter(self) -> None:
        """WEDO-03.1, 03.2, 15.2, 10.1, 05.1."""
        e3 = exercise("S30-T1-A-E3")
        self.assertNotIn("delta.days", e3["hint"])
        self.assertIn("return 0.0` final", e3["instruction"])
        self.assertIn("phone", exercise("S30-T3-A-E3")["hints"][0])
        self.assertNotIn("n choose 2", json.dumps(exercise("S30-T2-B-E1"), ensure_ascii=False))
        self.assertIn("suavizado de Laplace", " ".join(exercise("S30-T1-B-E2")["edgeCases"]))

    def test_the_guided_cost_slot_exercises_the_block_size_slo(self) -> None:
        """WEDO-10.1: it repeated T2-A-E3; it now checks the largest block against the cap."""
        sol = exercise("S30-T2-B-E1")["solutionCode"]
        self.assertIn("max(sizes)", sol["code"])
        self.assertNotEqual(sol["code"], exercise("S30-T2-A-E3")["solutionCode"]["code"])


class TheYouDoCanBeDone(unittest.TestCase):
    """YOUDO-01.1 to 01.4."""

    def test_the_rubric_does_not_repeat_the_requirements_as_optional(self) -> None:
        rubric = [r["criterion"] for r in s30()["youDo"]["rubric"]]
        self.assertFalse(any(c.startswith("Stretch") for c in rubric),
                         f"a stretch row repeats the requirements: {rubric}")

    def test_the_starter_says_how_its_tests_run_and_what_maketrans_does(self) -> None:
        starter = s30()["youDo"]["starterCode"]
        self.assertIn("python -m pip install pytest", starter)
        self.assertIn("maketrans crea una tabla", starter)
        self.assertIn("union_validada", s30()["youDo"]["context"])


#: Words the review removed from learner-facing text and code.
GONE = ("una sola vez, aquí", "fe en ciego", "paga un precio", "no digas", "ya no es solo un nombre",
        "desde la primera demo", "n choose 2", "en theory", "sin fold", "fold de tildes", "clasico",
        "evaluacion", "generalizacion", "probabilidad didáctica", "review_applied", "suavizado Laplace en prod",
        "La segunda opción", "pair_completeness", "pair_quality", "extremos ⊆")


class LearnerFacingText(unittest.TestCase):
    def test_removed_words_stay_out(self) -> None:
        blob = " ".join(learner_strings(s30())) + " ".join(c for _, c in all_code())
        for word in GONE:
            with self.subTest(word):
                self.assertNotIn(word, blob)

    def test_terms_are_glossed_where_they_first_appear(self) -> None:
        """HEADER-01.1, 01.2, THEORY-01.1, 03.2, 03.4, 05.1, 08.1."""
        s = s30()
        self.assertIn("entity resolution (decidir si dos registros", s["tagline"])
        self.assertIn("blocking (comparar solo dentro de grupos)", s["tagline"])
        self.assertIn("entity resolution (decidir si dos registros describen", s["jobRelevance"])
        self.assertIn("blocking (agrupar registros por una clave barata", s["jobRelevance"])
        self.assertIn("por edición (letras cambiadas)", s["learningOutcomes"][0]["text"])
        self.assertIn("**entity resolution** (ER)", " ".join(s["theory"][0]["paragraphs"]))
        self.assertIn("**Caso 30**", " ".join(s["theory"][0]["paragraphs"]))
        self.assertIn("La **distancia de Levenshtein** cuenta", prose("S30-T1-A"))
        self.assertIn("**Fellegi–Sunter (FS)**", prose("S30-T1-A"))
        self.assertIn("frozenset((", prose("S30-T2-A"))

    def test_the_missing_weight_figure_sits_where_its_options_are_taught(self) -> None:
        """THEORY-03.3: the figure named «la segunda opción» in a block that had no options."""
        self.assertEqual(block("S30-T1-B").get("figure", {}).get("id"), "S30-missing-weight")
        self.assertIn("Conservar el peso con aporte 0", block("S30-T1-B")["figure"]["caption"])
        self.assertEqual(s30()["theory"][0].get("figure", {}).get("id"), "S30-er-pipeline")
        self.assertNotIn("figure", block("S30-T1-A"), "the comparators block must not carry the missing-weight figure")

    def test_calibrated_keeps_one_meaning(self) -> None:
        """THEORY-08.2, EXAM-15."""
        self.assertIn("ajuste de pesos", block("S30-T3-B")["heading"])
        self.assertIn("un score es una probabilidad calibrada cuando", prose("S30-T3-B"))
        self.assertNotIn("**Calibración**:", prose("S30-T3-B"))

    def test_no_sentence_runs_over_32_words(self) -> None:
        """D1, on the prose this round rewrote."""
        texts = [s30()["jobRelevance"]] + [p for sub in ("S30-T1-A", "S30-T1-B", "S30-T2-A", "S30-T2-B", "S30-T3-A",
                                                          "S30-T3-B", "S30-T4-A") for p in block(sub)["paragraphs"]]
        for text in texts:
            plain = re.sub(r"`[^`]*`", "X", text)
            for sentence in re.split(r"(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚ¿«*])", plain):
                with self.subTest(sentence[:50]):
                    self.assertLessEqual(len(sentence.split()), 32, sentence)


class TheExamTeachesWhatTheSectionDoes(unittest.TestCase):
    def bank(self) -> list[dict]:
        return exam_bank.bank_for("security-infra")

    def test_the_and_of_fine_keys_is_keyed_to_lost_recall(self) -> None:
        """EXAM-10 (P1): the key said an AND of fine keys explodes the cost, which the section contradicts."""
        items = [q for q in self.bank() if "AND" in q["question"] and "claves" in q["question"]]
        self.assertEqual(len(items), 1, "expected one item on combining blocking keys with AND")
        q = items[0]
        key = q["options"][q["correctIndex"]]
        self.assertIn("candidate recall", key, "the key must be the recall loss, got " + repr(key))
        wrong = [o for i, o in enumerate(q["options"]) if i != q["correctIndex"]]
        self.assertTrue(any("costo" in o for o in wrong),
                        "the cost explosion must stay a distractor: checked " + repr(wrong))
        # The theory the key must agree with: a weak, coarse key explodes the cost.
        self.assertIn("Una clave débil", prose("S30-T2-B"))
        self.assertIn("explota", prose("S30-T2-B"))

    def test_items_ask_about_what_the_section_teaches(self) -> None:
        """EXAM-12 (pairs per entity, never taught), EXAM-15 (calibration in another sense)."""
        stems = " ".join(q["question"] for q in self.bank())
        self.assertNotIn("por entidad ayuda", stems)
        self.assertNotIn("Calibrar scores a probabilidades", stems)
        self.assertIn("tope de tamaño de bloque", stems)

    def test_the_key_sits_at_every_length_rank(self) -> None:
        """EXAM-01 to 24: the key was the strictly longest option in 24 of 24."""
        ranks = {1: 0, 2: 0, 3: 0, 4: 0}
        for q in self.bank():
            lengths = sorted((len(o) for o in q["options"]), reverse=True)
            ranks[lengths.index(len(q["options"][q["correctIndex"]])) + 1] += 1
        self.assertEqual(len(self.bank()), 24, "the bank must keep 24 items")
        self.assertEqual(ranks, {1: 6, 2: 6, 3: 6, 4: 6})

    def test_no_item_repeats_a_self_check_stem(self) -> None:
        stems = {q["question"] for q in s30()["selfCheck"]["questions"]}
        for q in self.bank():
            with self.subTest(q["question"][:40]):
                self.assertNotIn(q["question"], stems)


if __name__ == "__main__":
    unittest.main()
