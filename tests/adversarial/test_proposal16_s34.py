'''Proposal 16, S34 (metrics, imbalance, calibration, thresholds): the findings of the review.

S34 turns the scores of the S33 baseline into a review queue: confusion matrix and F1, precision@k
under a daily capacity, class weights and resampling inside the fold, prevalence, Brier and a
reliability bin, a calibrator fitted on a holdout, a threshold chosen by cost, and a band where the
system abstains. The file name and the bank slug (`cv-ai-integration`) are historical.

The P1: T4-A told the learner that a fixed 0.5 overloads the queue or costs more, and on its fixture
0.5 and 0.6 picked the same two cases at cost 0, so the search taught nothing. The same shape ran
through the section. `fold_plan` returned `test_untouched=True` for a global resample. The reliability
bin left out p=1.0, the value the calibrator returns after clipping. The calibrator was never fitted.
The T4-B audit rejected a score on the edge of the band that `decide()` sends to `abstain`, and the
figure beside precision@k showed other bands (0.40/0.80, `accept`). Eight We Do exercises checked a
flag the record already carried, with one record per route, so half of a condition could be missing.

Each test runs the lesson code, or a planted mistake, and compares it with the pin.
'''
from __future__ import annotations

import json
import os
import re
import subprocess
import sys
import tempfile
import unittest
from collections import Counter
from functools import lru_cache
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SECTION = ROOT / "src" / "lib" / "course" / "sections" / "s34-cv-ai-integration.ts"
FIGURES = ROOT / "src" / "components" / "course" / "figures" / "data" / "misc.ts"
sys.path.insert(0, str(ROOT / "scripts"))

import exam_bank  # noqa: E402

VENV_PY = ROOT / ".venv-content/bin/python"
if VENV_PY.exists():
    CONTENT_PY: Path | None = VENV_PY
elif os.environ.get("PYARCANA_PINNED_CONTENT_ENV") == "1":
    CONTENT_PY = Path(sys.executable)
else:
    CONTENT_PY = None
#: The pins are the 3.12 output the runtime audit checks, so the snippets run under the pinned
#: content interpreter and nowhere else.
needs_content_py = unittest.skipUnless(
    CONTENT_PY, "needs the pinned content interpreter (Python 3.12, the interpreter the pins were taken with)")

#: Read from the named export or from `default`: Node 20 exposes a .ts module's exports only there.
DUMP = """
const mod = await import({path!r});
const section = mod.{name} ?? mod.default?.{name};
if (!section) throw new Error('{name} not found in ' + Object.keys(mod).join(','));
console.log(JSON.stringify(section));
"""


def dump(path: Path, name: str) -> dict:
    done = subprocess.run(["node", "--import", "tsx", "--input-type=module", "-e",
                           DUMP.format(path=str(path), name=name)],
                          cwd=ROOT, capture_output=True, text=True, timeout=300)
    if done.returncode != 0:
        raise RuntimeError(f"could not read {name} through tsx: " + done.stderr[-800:])
    return json.loads(done.stdout)


@lru_cache(maxsize=None)
def s34() -> dict:
    return dump(SECTION, "section34")


def one(items: list[dict], key: str, value: str) -> dict:
    hits = [i for i in items if i.get(key) == value]
    if len(hits) != 1:
        raise AssertionError(f"expected one item with {key}={value!r}, found {len(hits)}")
    return hits[0]


def block(subtopic: str) -> dict:
    return one(s34()["theory"], "subtopicId", subtopic)


def headed(start: str) -> dict:
    hits = [b for b in s34()["theory"] if b["heading"].startswith(start)]
    if len(hits) != 1:
        raise AssertionError(f"expected one theory block starting {start!r}, found {len(hits)}")
    return hits[0]


def prose(b: dict) -> str:
    return " ".join(b["paragraphs"]) + " " + b.get("callout", {}).get("content", "")


def demo(subtopic: str) -> dict:
    return one(s34()["iDo"]["steps"], "subtopicId", subtopic)


def exercise(ex_id: str) -> dict:
    return one(s34()["weDo"]["steps"], "id", ex_id)


def learner_strings(node, key: str = "") -> list[str]:
    """Prose a learner reads: every string except code, pinned output, URLs and the self-check."""
    if key in ("code", "starterCode", "solutionCode", "output", "url", "selfCheck"):
        return []
    if isinstance(node, str):
        return [node]
    if isinstance(node, dict):
        return [s for k, v in node.items() for s in learner_strings(v, k)]
    if isinstance(node, list):
        return [s for v in node for s in learner_strings(v, key)]
    return []


def shown_code() -> list[tuple[str, str]]:
    """Every program the learner reads, starters included."""
    out = [(b.get("subtopicId") or b["heading"], b["code"]["code"]) for b in s34()["theory"] if b.get("code")]
    out += [(d["demoId"], d["code"]["code"]) for d in s34()["iDo"]["steps"]]
    for e in s34()["weDo"]["steps"]:
        out += [(e["id"] + " starter", e["starterCode"]["code"]), (e["id"], e["solutionCode"]["code"])]
    return out + [("youDo", s34()["youDo"]["starterCode"])]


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


def mutated(code: str, *edits: tuple[str, str]) -> str:
    for old, new in edits:
        if code.count(old) != 1:
            raise AssertionError(f"mutation anchor found {code.count(old)} times: {old!r}")
        code = code.replace(old, new)
    return code


def escaped(pinned: str, mutated_code: str) -> str:
    """Empty when the planted mistake shows; otherwise what the mutant printed."""
    done = run_py(mutated_code)
    if done.returncode != 0 or done.stdout.rstrip("\n") != pinned.rstrip("\n"):
        return ""
    return "exit 0 and the pinned output:\n" + done.stdout[-400:]


#: A printed constant posing as a result: `print("fraud_label", False)`.
LITERAL_FLAG = re.compile(r'print\(\s*"[a-z_]+",\s*(True|False)\s*\)')
#: A DEFECT comment that hands over the value or the operator to type.
GIVEN_AWAY = re.compile(r"DEFECT[^\n]*(aqu[ií] tn=|deber[ií]a|debe ser|debe contar|versiona thr-v1|en vez de la media)")


class EveryPinRuns(unittest.TestCase):
    @needs_content_py
    def test_theory_and_demo_code_prints_its_pinned_output(self) -> None:
        snippets = [(b.get("subtopicId") or b["heading"], b["code"]) for b in s34()["theory"] if b.get("code")]
        snippets += [(d["demoId"], d["code"]) for d in s34()["iDo"]["steps"]]
        # A floor, not a ceiling: it catches a lost example without blocking an added one.
        self.assertGreaterEqual(len(snippets), 18, f"a theory or demo example was lost: {[n for n, _ in snippets]}")
        for name, code in snippets:
            with self.subTest(name):
                self.assertEqual(stdout_of(code["code"]), code["output"].rstrip("\n"), f"{name} no longer prints its pin")

    @needs_content_py
    def test_every_solution_hits_its_pin_and_no_starter_does(self) -> None:
        for e in s34()["weDo"]["steps"]:
            with self.subTest(e["id"]):
                pin = e["solutionCode"]["output"].rstrip("\n")
                self.assertEqual(stdout_of(e["solutionCode"]["code"]), pin, f"{e['id']} solution misses its pin")
                self.assertNotEqual(stdout_of(e["starterCode"]["code"]), pin,
                                    f"{e['id']}: the starter already prints the expected output")

    def test_no_code_prints_a_literal_flag_or_gives_the_answer_away(self) -> None:
        for name, code in shown_code():
            with self.subTest(name):
                self.assertNotRegex(code, LITERAL_FLAG, f"{name} prints a literal as if it were a check")
                self.assertNotRegex(code, GIVEN_AWAY, f"{name}: the DEFECT comment gives the fix away")
        for old in ('print("accuracy_only", False)', 'print("calibrated", False)', 'print("force_label", False)'):
            self.assertRegex(old, LITERAL_FLAG, "the pattern no longer catches the shape it guards")
        for old in ("tn = 0  # DEFECT: debe contar pares (0, 0); aquí tn=1", 'return "review"  # DEFECT: debería abstain'):
            self.assertRegex(old, GIVEN_AWAY, "the pattern no longer catches the shape it guards")

    def test_warnings_show_the_error_and_its_correction(self) -> None:
        """B8: each subtopic warns against something, so each shows it going wrong and then fixed."""
        blocks = [b for b in s34()["theory"] if b.get("subtopicId")] + [headed("Resampling")]
        for b in blocks:
            with self.subTest(b["heading"]):
                code, out = b["code"]["code"], b["code"]["output"]
                self.assertRegex(code, r"(?s)# Error.*# Corrección", "the wrong version comes first, then the fix")
                self.assertRegex(out, r"(?s)error:.*correccion:", "both halves print their effect")


class TheThresholdIsWorthSearching(unittest.TestCase):
    """The P1: on the old fixture a fixed 0.5 cost 0 and fitted, so REJECT_FIXED_THR taught nothing."""

    OLD = ([0.1, 0.4, 0.6, 0.9], [0, 0, 1, 1], 2)

    @staticmethod
    def fixed(scores: list[float], labels: list[int], capacity: int, thr: float = 0.5) -> tuple[bool, int]:
        """(fits in the capacity, cost with c_fp=2 and c_fn=10) for a fixed threshold."""
        pred = [int(s >= thr) for s in scores]
        cost = sum(2 * (p > y) + 10 * (p < y) for p, y in zip(pred, labels))
        return sum(pred) <= capacity, cost

    def test_the_default_threshold_fails_on_the_new_fixture_and_passed_on_the_old_one(self) -> None:
        self.assertEqual(self.fixed(*self.OLD), (True, 0), "control: on the old fixture 0.5 was as good as the search")
        for name, code in (("theory", block("S34-T4-A")["code"]["code"]),
                           ("demo", demo("S34-T4-A")["code"]["code"]),
                           ("exercise", exercise("S34-T4-A-E1")["solutionCode"]["code"])):
            with self.subTest(name):
                self.assertIn("[0.1, 0.55, 0.6, 0.9]", code, "the shared four-point fixture")
        self.assertEqual(self.fixed([0.1, 0.55, 0.6, 0.9], [0, 0, 1, 1], 2), (False, 2), "0.5 overloads and costs more")

    def test_the_optimum_moves_with_cost_and_capacity(self) -> None:
        out = block("S34-T4-A")["code"]["output"]
        self.assertIn("error: thr 0.5 n_review 3 cost 2 cabe False", out, "show what the default does")
        for line in ("c_fn 10 capacity 4 thr 0.55", "c_fn 1 capacity 4 thr 0.9", "c_fn 10 capacity 2 thr 0.9"):
            self.assertIn(line, out, "the prose says the optimum moves; the code must show it")
        self.assertIn("set de validación", prose(block("S34-T4-A")), "a cost measured where thr was chosen is optimistic")


class TheTheoryIsTrue(unittest.TestCase):
    @needs_content_py
    def test_roc_auc_counts_a_tie_as_half(self) -> None:
        b = headed("ROC-AUC")
        self.assertIn("con_empate [1.0, 1.0, 0.5, 1.0] 0.875", b["code"]["output"], "the prose says half, the code must too")
        old = "print(sum(p > n for p in [0.9, 0.8] for n in [0.8, 0.1]) / 4)"
        self.assertEqual(stdout_of(old), "0.75", "control: the old comparison counted the tie as zero")

    def test_roc_comes_after_the_matrix_it_uses(self) -> None:
        order = [b["heading"] for b in s34()["theory"]]
        roc = next(i for i, h in enumerate(order) if h.startswith("ROC-AUC"))
        self.assertGreater(roc, order.index("Matriz de confusión, precision, recall y F1"),
                           "ROC-AUC uses FP and TN, which the confusion matrix defines")

    @needs_content_py
    def test_the_fold_plan_can_say_no(self) -> None:
        """The old plan returned test_untouched=True whatever it was asked."""
        for code in (block("S34-T2-A")["code"], demo("S34-T2-A")["code"]):
            self.assertIn("'test_untouched': False, 'shared': [4]", code["output"], "a global resample leaks case 4")
            self.assertIn("'test_untouched': True, 'shared': []", code["output"], "resampling train only does not")
            leaky = mutated(code["code"], ("        train = oversample(train, y)", "        train = oversample(train + test, y)"))
            self.assertNotIn("'test_untouched': True", stdout_of(leaky), "a leak inside the fold must also show")

    @needs_content_py
    def test_the_last_bin_holds_a_score_of_one(self) -> None:
        """calibrate_affine clips to exactly 1.0, and the old half-open bin dropped that case."""
        sources = [("theory", block("S34-T3-A")["code"]["code"]), ("demo", demo("S34-T3-A")["code"]["code"]),
                   ("youDo", s34()["youDo"]["starterCode"])]
        for name, code in sources:
            func = re.search(r"def reliability_bin.*?\n(?=\S)", code, re.S).group(0)
            probe = func + "\nr = reliability_bin([0.9, 1.0], [1, 0], 0.7, 1.0)\n" \
                           "print(r['freq'] if isinstance(r, dict) else r[1])\n"
            with self.subTest(name):
                self.assertEqual(stdout_of(probe), "0.5", "the case with p=1.0 fell out of the last bin")
                half_open = mutated(probe, (" or p == hi == 1.0", ""))
                self.assertNotEqual(stdout_of(half_open), "0.5", "control: the half-open bin drops it")

    def test_a_lower_brier_is_not_calibration(self) -> None:
        out = block("S34-T3-A")["code"]["output"]
        self.assertIn("error: brier modelo 0.175 constante 0.1875", out, "the model has the lower Brier")
        self.assertIn("correccion: calibrated modelo False constante True", out, "and the constant is the calibrated one")

    @needs_content_py
    def test_the_calibrator_is_fitted_and_measured_elsewhere(self) -> None:
        code = block("S34-T3-B")["code"]
        self.assertIn("brier_train 0.143 brier_nuevos 0.277", code["output"], "fitting in train looks good only there")
        self.assertIn("correccion: a 0.8 b 0.1 brier_nuevos 0.237", code["output"], "a and b come out of the fit")
        moved = mutated(code["code"], ("holdout_v1 = casos((3, 5, 7))", "holdout_v1 = casos((2, 5, 8))"))
        self.assertNotIn("a 0.8 b 0.1", stdout_of(moved), "other holdout data must give other coefficients")
        text = json.dumps([block("S34-T3-B"), demo("S34-T3-B"), exercise("S34-T3-B-E1")], ensure_ascii=False)
        self.assertNotRegex(text, r"(?i)platt simplificado|simplificada de Platt", "an affine map is not Platt scaling")
        self.assertNotIn("training-serving skew", text, "in-sample optimism is not train-serve skew")

    @needs_content_py
    def test_prevalence_moves_precision(self) -> None:
        out = block("S34-T2-B")["code"]["output"]
        self.assertIn("Q1 prevalence 0.1 precision 0.471", out, "same model, first quarter")
        self.assertIn("Q2 prevalence 0.02 precision 0.14", out, "same model, rarer positives")
        self.assertIn("accuracy_enough False con_0.5 True", out, "the rule must be able to say both")

    def test_the_band_figure_matches_decide(self) -> None:
        self.assertEqual(block("S34-T4-B")["figure"]["id"], "S34-threshold-bands", "the band is taught in T4-B")
        self.assertNotIn("figure", block("S34-T1-B"), "precision@k has no bands")
        text = FIGURES.read_text(encoding="utf-8")
        entry = text[text.index("'S34-threshold-bands'"):]
        entry = entry[:entry.index("\n  },\n")]
        branches = re.findall(r"test: '([^']+)', result: '([^']+)'", entry)
        self.assertEqual([r for _, r in branches], ["skip", "review", "abstain"], "the figure shows the outputs of decide()")
        code = block("S34-T4-B")["code"]["code"]
        low, high = re.search(r"low=([\d.]+), high=([\d.]+)", code).groups()
        self.assertEqual([t for t, _ in branches[:2]], [f"score < {low}", f"score > {high}"], "and its thresholds")


#: (exercise, edits): the usual wrong answer, planted in the solution; the pin must catch it.
MUTATIONS = [
    ("S34-T1-A-E1", [("sum(a == 0 and b == 0 for a, b in zip(y, pred))", "1")]),
    ("S34-T1-A-E1", [("2 * p * r / (p + r) if (p + r) else 0.0", "(p + r) / 2")]),
    ("S34-T1-A-E2", [('    if record["tp"] + record["fp"] + record["fn"] + record["tn"] != record["n"]:\n'
                      '        return "REJECT_COUNTS_MISMATCH"\n', "")]),
    ("S34-T1-A-E3", [("record.get(k) is None", "not record.get(k) and k != 'accuracy_only' and k != 'fn'")]),
    ("S34-T1-A-E3", [("sorted(k for k in required if record.get(k) is None)", "sorted(required - record.keys())")]),
    ("S34-T1-B-E1", [("/ n_pos if n_pos else 0.0", "/ k")]),
    ("S34-T1-B-E2", [('record["load"] > record["capacity"]', 'record["load"] >= record["capacity"]')]),
    ("S34-T1-B-E2", [('    if not 0 <= record["precision_at_k"] <= 1:\n        return "REJECT_PRECISION_RANGE"\n', "")]),
    ("S34-T1-B-E3", [("record.get(k) is None", "not record.get(k)")]),
    ("S34-T2-A-E1", [("not resample_global", "True")]),
    ("S34-T2-A-E1", [("n0 / n1", "n0 // n1")]),
    ("S34-T2-A-E2", [('    if record["n1"] == 0:\n        return "REJECT_NO_MINORITY"\n', "")]),
    ("S34-T2-A-E3", [("record.get(k) is None", "not record.get(k) and k != 'resample_global'")]),
    ("S34-T2-B-E1", [("max(prevalence, all_neg_acc) <= 0.6", "False")]),
    ("S34-T2-B-E1", [("max(prevalence, all_neg_acc) <= 0.6", "all_neg_acc <= 0.6")]),
    ("S34-T2-B-E2", [('"PASS" if 0 < record["prevalence"] < 0.5 else "REJECT_PREVALENCE_RANGE"', '"PASS"')]),
    ("S34-T2-B-E3", [("record.get(k) is None", "not record.get(k) and k != 'accuracy_enough'")]),
    ("S34-T3-A-E1", [("(p - y) ** 2", "abs(p - y)")]),
    ("S34-T3-A-E2", [('record["brier"] <= 0.25 and ', "")]),
    ("S34-T3-A-E2", [(' and abs(record["mean_p"] - record["freq"]) <= 0.1', "")]),
    ("S34-T3-A-E3", [("record.get(k) is None", "not record.get(k)")]),
    ("S34-T3-B-E1", [("min(1.0, max(0.0, a * x + b))", "a * min(1.0, max(0.0, x)) + b")]),
    ("S34-T3-B-E2", [('not record["calibrator_set"].startswith("holdout")', 'record["calibrator_set"] == "train_in_sample"')]),
    ("S34-T3-B-E2", [('"PASS" if len(record["raw"]) == len(record["cal"]) else "REJECT_LENGTH_MISMATCH"', '"PASS"')]),
    ("S34-T3-B-E3", [('"REJECT_IN_SAMPLE_CAL" if record["brier_set"] == record["calibrator_set"] else "CONTINUE"', '"CONTINUE"')]),
    ("S34-T4-A-E1", [("    return best_thr\n", "    return 0.6\n")]),
    ("S34-T4-A-E1", [("n_review <= capacity and cost < best_cost", "cost < best_cost")]),
    ("S34-T4-A-E1", [("fp * c_fp + fn * c_fn", "fp * c_fn + fn * c_fp")]),
    ("S34-T4-A-E2", [('not record["thr_id"].startswith("thr-v")', 'record["thr_id"] == "default"')]),
    ("S34-T4-A-E2", [('"PASS" if record["n_review"] <= record["capacity"] else "REJECT_QUEUE_OVERLOAD"', '"PASS"')]),
    ("S34-T4-A-E3", [("record.get(k) is None", "not record.get(k)")]),
    ("S34-T4-B-E1", [("score < low", "score <= low")]),
    ("S34-T4-B-E1", [("score > high", "score >= high")]),
    ("S34-T4-B-E2", [('record["decision"] == esperada', 'record["decision"] != "force_1"')]),
    ("S34-T4-B-E2", [('record["decision"] == esperada', 'record["decision"] == "abstain"')]),
    ("S34-T4-B-E3", [("record.get(k) is None", "not record.get(k)")]),
]


class ExercisesCatchTheUsualMistake(unittest.TestCase):
    @needs_content_py
    def test_each_planted_mistake_changes_the_output(self) -> None:
        self.assertEqual({ex for ex, _ in MUTATIONS}, {e["id"] for e in s34()["weDo"]["steps"]},
                         "every exercise plants its usual mistake")
        for ex_id, edits in MUTATIONS:
            solution = exercise(ex_id)["solutionCode"]
            with self.subTest(ex_id, edit=edits[0][1][:40]):
                self.assertEqual(escaped(solution["output"], mutated(solution["code"], *edits)), "",
                    "the planted mistake still prints the pinned output, so the exercise does not detect it. "
                    "Next step: make a record reach the branch the mistake changes.")

    @needs_content_py
    def test_the_planted_mistakes_passed_the_old_fixtures(self) -> None:
        """Negative control: on the records before this round, half a condition went unseen."""
        cases = {
            "T1-B-E2 without the precision range": "print(8 <= 10 and 0 <= 0.667 <= 1, 8 <= 10)",
            "T3-A-E2 without the Brier": "print(0.4 <= 0.25 and abs(0.9 - 0.2) <= 0.1, abs(0.9 - 0.2) <= 0.1)",
            "T4-B-E2 with != force_1": "print('abstain' == 'abstain', 'abstain' != 'force_1')",
        }
        for name, code in cases.items():
            with self.subTest(name):
                full, half = stdout_of(code).split()
                self.assertEqual(full, half, "the old fixture no longer hides the mistake; recheck the control")

    def test_e3_separates_a_missing_value_from_a_zero(self) -> None:
        for sub in ("T1-A", "T1-B", "T2-A", "T2-B", "T3-A", "T3-B", "T4-A", "T4-B"):
            code = exercise(f"S34-{sub}-E3")["solutionCode"]["code"]
            with self.subTest(sub):
                self.assertIn("record.get(k) is None", code, "a None is a missing value, a 0 is not")
                self.assertRegex(code, r'\{\*\*valid, "[a-z_0-9]+": None\}', "one record carries the None")

    @needs_content_py
    def test_the_band_edges_agree_between_decide_and_the_audit(self) -> None:
        """The old audit wanted low < score < high, so it rejected the abstain that decide(0.3) returns."""
        audit = exercise("S34-T4-B-E2")["solutionCode"]["code"]
        edges = audit + "\nprint(*[assess({**valid, 'score': s}) for s in (0.3, 0.7)])\n"
        self.assertEqual(stdout_of(edges).splitlines()[-1], "PASS PASS", "abstain on the edge is what the band gives")
        self.assertEqual(demo("S34-T4-B")["code"]["output"].splitlines()[0],
                         "['skip', 'abstain', 'abstain', 'abstain', 'review']", "decide keeps 0.3 and 0.7 in the band")


REFERENCE_SEARCH = '''    best_thr, best_cost = None, float("inf")
    for thr in sorted(set(scores)):
        pred = [1 if s >= thr else 0 for s in scores]
        cost = sum(c_fp * (p > y) + c_fn * (p < y) for p, y in zip(pred, labels))
        if sum(pred) <= capacity and cost < best_cost:
            best_thr, best_cost = thr, cost
    return best_thr, best_cost


'''


class TheYouDoCanFail(unittest.TestCase):
    def solved(self, *skip: str) -> str:
        """The starter with its four defects fixed, except the ones named in `skip`."""
        code = s34()["youDo"]["starterCode"]
        fixes = {
            "band": ('    return "review"  # DEFECT: la banda gris no tiene respuesta propia', '    return "abstain"'),
            "metrics": ('metrics = {"accuracy": accuracy}  # DEFECT: faltan precision, recall y F1',
                        'metrics = {"accuracy": accuracy, **precision_recall_f1(conf["tp"], conf["fp"], conf["fn"])}'),
            "version": ('"thr_id": "default",  # DEFECT: un umbral sin versión no se puede auditar', '"thr_id": "thr-v1",'),
        }
        code = mutated(code, *[fix for name, fix in fixes.items() if name not in skip])
        if "search" in skip:
            return code
        start = code.index("    # DEFECT: umbral fijo")
        return code[:start] + REFERENCE_SEARCH + code[code.index("def decide("):]

    @needs_content_py
    def test_only_the_whole_fix_passes(self) -> None:
        out = stdout_of(self.solved())
        self.assertIn("thr 0.9\n", out, "the five-point optimum under capacity 2")
        self.assertIn("accuracy_only False", out, "the flag is computed from the metrics published")
        for skip in ("search", "band", "metrics", "version"):
            with self.subTest(skip):
                self.assertNotEqual(run_py(self.solved(skip)).returncode, 0, f"leaving the {skip} defect must stop the report")

    @needs_content_py
    def test_a_copied_threshold_is_caught(self) -> None:
        """The old asserts accepted any threshold that fitted, 0.6 included, which costs 12."""
        for constant in ("(0.6, 12)", "(0.9, 10)"):
            copied = mutated(self.solved(), ("    return best_thr, best_cost\n", f"    return {constant}\n"))
            with self.subTest(constant):
                self.assertNotEqual(run_py(copied).returncode, 0, "a constant passed; capacity 3 must need another threshold")

    def test_the_text_agrees_with_the_starter(self) -> None:
        yd = s34()["youDo"]
        self.assertEqual(len(re.findall(r"# DEFECT", yd["starterCode"])), 4, "four defects are marked")
        self.assertIn("Hay cuatro DEFECT", yd["starterCode"], "and the header must count them")
        self.assertNotRegex(yd["context"], r"`?0\.9`?", "the context gave the optimum away")
        weights = [r["weight"] for r in yd["rubric"]]
        self.assertTrue(all(w.endswith("%") for w in weights), f"a bonus row repeated a requirement: {weights}")
        self.assertEqual(sum(int(w.rstrip("%")) for w in weights), 100, "weights add up to 100")


class LearnerFacingText(unittest.TestCase):
    GONE = ("triages", "CONTINUEs", "autofraude", "headcount", "breach", "miss operativo", "promesa del día",
            "Capacity como", "training-serving skew", "cherry-pick", "Thr versionado", "fraude de métrica")

    def test_removed_words_stay_out(self) -> None:
        blob = " ".join(learner_strings(s34()))
        for word in self.GONE:
            at = blob.find(word)
            with self.subTest(word):
                self.assertEqual(at, -1, f"{word!r} came back: …{blob[max(0, at - 40):at + 40]}…")

    def test_terms_are_glossed_in_the_header_and_the_opening(self) -> None:
        s = s34()
        self.assertNotIn("thr", s["tagline"], "the tagline used the variable name before any code")
        self.assertIn("**calibrar** (que un 0.7 signifique", s["jobRelevance"], "say what calibrating is")
        outcomes = " ".join(o["text"] for o in s["learningOutcomes"])
        for gloss in ("average precision, que resume", "Brier, el error cuadrático medio", "prevalencia (*base rate*"):
            self.assertIn(gloss, outcomes, f"gloss {gloss!r}")
        self.assertNotRegex(outcomes, r"CV-safe|overload|thr-vN|c_fp", "terms the learner has not met")
        opening = s["theory"][0]
        self.assertNotRegex(prose(opening), r"REJECT_|REQUEST_|thr-v|PII", "codes shown before they are introduced")
        self.assertNotRegex(prose(opening), r"\bprecisión\b", "the section calls the metric precision")

    def test_no_sentence_is_over_32_words(self) -> None:
        for text in learner_strings(s34()):
            for sentence in re.split(r"(?<=[.!?])[*»”)]*\s+|\n+", text):
                if len(sentence.split()) > 32:
                    self.fail(f"{len(sentence.split())} words: {sentence!r}")


class TheExamTeachesWhatTheSectionDoes(unittest.TestCase):
    CONCEPTS = (["confusion-pr-f-prauc"] * 3 + ["topk-review-load"] * 3 + ["class-weights-resampling-cv"] * 3
                + ["prevalence-misleading-metrics"] * 3 + ["reliability-brier"] * 3 + ["calibrators-oos"] * 3
                + ["threshold-cost-capacity"] * 3 + ["abstention-slices-sensitivity"] * 3)
    ABSOLUTE = re.compile(r"\b(siempre|nunca|jam[aá]s|todos?|todas?|ning[uú]n[oa]?|nada|solo|[uú]nicamente)\b", re.I)

    def bank(self) -> list[dict]:
        return exam_bank.bank_for("cv-ai-integration")

    @staticmethod
    def rank(options: list[str], key: int) -> int:
        """1 when the key is the longest option (ties count against the key), 4 when it is the shortest."""
        return 1 + sum(1 for i, o in enumerate(options) if i != key and len(o) >= len(options[key]))

    def test_neither_length_nor_position_finds_the_key(self) -> None:
        ranks = Counter(self.rank(q["options"], q["correctIndex"]) for q in self.bank())
        self.assertEqual(dict(ranks), {1: 6, 2: 6, 3: 6, 4: 6}, "key length ranks, 1 = longest")
        self.assertEqual(Counter(q["correctIndex"] for q in self.bank()), {0: 6, 1: 6, 2: 6, 3: 6}, "key positions")
        old = ["Todo el ranking con el mismo peso que accuracy", "Calidad de los k casos de mayor score enviados a revisión",
               "Solo el umbral 0.5", "La latencia de red"]
        self.assertEqual(self.rank(old, 1), 1, "control: the old key was the longest option")

    def test_concepts_and_explanations(self) -> None:
        bank = self.bank()
        self.assertEqual([q["concept"] for q in bank], self.CONCEPTS, "each item keeps its concept slot")
        for q in bank:
            with self.subTest(q["question"][:40]):
                self.assertGreaterEqual(len(q["explanation"]), 150, "the explanation must answer the distractors too")
                self.assertFalse(any(self.ABSOLUTE.search(o) for o in q["options"]), "an absolute in an option is a cue")

    def test_the_numbers_in_the_items_are_right(self) -> None:
        """Items with arithmetic: recompute the key from the stem's counts."""
        f1 = 2 * (2 / 12) * (2 / 4) / (2 / 12 + 2 / 4)
        expected = {
            "De 12 casos": f"{2 / 12:.3f}", "El equipo revisa 5": f"precision@5 es {3 / 5} y recall@5 es {3 / 4}",
            "En 1000 casos hay 25": str(25 / 1000), "Para scores 0.5": str(((0.5 - 0) ** 2 + (0.5 - 1) ** 2) / 2),
        }
        for stem, value in expected.items():
            q = next(q for q in self.bank() if q["question"].startswith(stem))
            with self.subTest(stem):
                self.assertTrue(q["options"][q["correctIndex"]].startswith(value), f"the key must state {value}")
        self.assertAlmostEqual(f1, 0.25, msg="the F1 distractor of the first item")

    def test_what_the_section_does_not_teach_is_not_asked(self) -> None:
        blob = json.dumps(self.bank(), ensure_ascii=False)
        for gone in ("SMOTE", "GIL", "K8s", "Compilar Python", "marketing", "Mayority", "parentesco", "embedding"):
            with self.subTest(gone):
                self.assertNotIn(gone, blob, f"{gone!r} came back")


if __name__ == "__main__":
    unittest.main()
