'''Proposal 16 (batch 3), S36: the P1, P2 and P3 findings of the item-by-item review.

S36 teaches clustering, anomalies and temporal validation with the standard library: z-score and
one assign-update step of k-means, density cores, the choice of k across seeds, a PCA toy with
fixed weights, sigma rules and an Isolation Forest path-length toy, contamination as queue
capacity, backtests with past-only fits, and precision@k with scarce labels. The review found four
shapes.

First, one P1: the starter of S36-T3-A-E1 already printed the answer. Its reference [1, 1, 1] has
no spread, so sd fell back to 1 and z=0 flagged the same points as z=3.

Second, code that could not show what its prose said: a scaling warning whose only example has one
column (scaling one column cannot change its groups), a demo whose scale_pair returned its input
unchanged and still printed `scaled True`, a path length printed for a point the toy never
isolates, a rule against `xs[:-1]` followed by `ref=xs[:4]` on five points, a leakage check that
missed a train month after the test month, and `int()` truncating 28.999... to 28.

Third, We Do fixtures where the usual mistake printed the same thing: equal weights 0.5/0.5 (the
plain mean), weights that already summed to 1, w1 = 0, eps wide enough that counting the point
itself changed nothing, a guard never called with an empty group or sd = 0, a fixed action string.

Fourth, terms used before they were taught (silhouette, PCA, IF/LOF, ARI, contamination, workbench,
scarce, CP-N3-C) and an exam bank whose key was the strictly longest option in 23 of 24 items.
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
SECTION = ROOT / "src" / "lib" / "course" / "sections" / "s36-ai-apis-advanced.ts"
FIGURE_DATA = ROOT / "src" / "components" / "course" / "figures" / "data" / "misc.ts"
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

#: A dynamic import, read from the named export or from `default`: Node 20 (content-gates) exposes
#: a .ts module's exports in this CommonJS package only on `default`. See docs/agents/lessons.md.
DUMP = """
const mod = await import({path!r});
const section = mod.section36 ?? mod.default?.section36;
if (!section) throw new Error('section36 not found in ' + Object.keys(mod).join(','));
console.log(JSON.stringify(section));
"""

BANK = "ai-apis-advanced"


@lru_cache(maxsize=None)
def s36() -> dict:
    script = DUMP.format(path=str(SECTION))
    done = subprocess.run(["node", "--import", "tsx", "--input-type=module", "-e", script],
                          cwd=ROOT, capture_output=True, text=True, timeout=300, check=False)
    if done.returncode != 0:
        raise RuntimeError("could not read S36 through tsx: " + done.stderr[-800:])
    return json.loads(done.stdout)


def block(subtopic: str) -> dict:
    hits = [b for b in s36()["theory"] if b.get("subtopicId") == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one theory block {subtopic!r}, found {len(hits)}")
    return hits[0]


def prose(subtopic: str) -> str:
    b = block(subtopic)
    return " ".join(b["paragraphs"]) + " " + b.get("callout", {}).get("content", "")


def demo(subtopic: str) -> dict:
    hits = [d for d in s36()["iDo"]["steps"] if d["subtopicId"] == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one demo for {subtopic!r}, found {len(hits)}")
    return hits[0]


def exercise(ex_id: str) -> dict:
    hits = [e for e in s36()["weDo"]["steps"] if e.get("id") == ex_id]
    if len(hits) != 1:
        raise AssertionError(f"expected one exercise {ex_id!r}, found {len(hits)}")
    return hits[0]


def learner_strings(node, key: str = "") -> list[str]:
    """Prose a learner reads: every string except code, pinned output, URLs and the self-check
    (another thread owns the self-check)."""
    if key in ("code", "starterCode", "solutionCode", "output", "url", "selfCheck"):
        return []
    if isinstance(node, str):
        return [node]
    if isinstance(node, dict):
        return [s for k, v in node.items() for s in learner_strings(v, k)]
    if isinstance(node, list):
        return [s for v in node for s in learner_strings(v, key)]
    return []


def run_py(source: str) -> subprocess.CompletedProcess:
    if CONTENT_PY is None:
        raise unittest.SkipTest("needs the pinned content interpreter")
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp) / "snippet.py"
        path.write_text(source, encoding="utf-8")
        return subprocess.run([str(CONTENT_PY), "-I", str(path)], capture_output=True, check=False,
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


def defs_of(code: str) -> str:
    """The function definitions of a snippet, without the lines that run them."""
    return code.split("\n\nxs = ")[0].split("\n\ntrain = ")[0] + "\n"


def all_code() -> list[tuple[str, str]]:
    out = [(b.get("subtopicId", b["heading"]), b["code"]["code"]) for b in s36()["theory"] if b.get("code")]
    out += [(d["demoId"], d["code"]["code"]) for d in s36()["iDo"]["steps"]]
    for e in s36()["weDo"]["steps"]:
        out += [(e["id"] + " starter", e["starterCode"]["code"]), (e["id"], e["solutionCode"]["code"])]
    out.append(("youDo", s36()["youDo"]["starterCode"]))
    return out


class EveryPinRuns(unittest.TestCase):
    @needs_content_py
    def test_theory_and_demo_code_prints_its_pinned_output(self) -> None:
        # The count is a floor, not a ceiling: it catches a lost example without blocking an added one.
        snippets = [(b.get("subtopicId") or b["heading"], b["code"]) for b in s36()["theory"]
                    if b.get("code") and b["code"]["language"] == "python"]
        snippets += [(d["demoId"], d["code"]) for d in s36()["iDo"]["steps"]]
        self.assertGreaterEqual(len(snippets), 17, f"a theory or demo example was lost: {[n for n, _ in snippets]}")
        for name, code in snippets:
            with self.subTest(name):
                self.assertEqual(stdout_of(code["code"]), code["output"].rstrip("\n"))

    @needs_content_py
    def test_every_solution_hits_its_pin_and_no_starter_does(self) -> None:
        """WEDO-13.1 (P1): the S36-T3-A-E1 starter printed the pinned output."""
        for e in s36()["weDo"]["steps"]:
            with self.subTest(e["id"]):
                pin = e["solutionCode"]["output"].rstrip("\n")
                self.assertEqual(stdout_of(e["solutionCode"]["code"]), pin)
                done = run_py(e["starterCode"]["code"])
                self.assertTrue(done.returncode != 0 or done.stdout.rstrip("\n") != pin,
                                "the starter already prints the expected output:\n" + done.stdout[-300:])

    @needs_content_py
    def test_the_old_t3a_e1_starter_printed_the_answer(self) -> None:
        """Negative control for WEDO-13.1: with ref [1, 1, 1], z=0 and z=3 flag the same points."""
        old = ("import statistics\nxs = [1, 1, 1, 10]\nref = xs[:3]\nmu = statistics.mean(ref)\n"
               "sd = statistics.pstdev(ref) or 1\nfor z in (0, 3):\n"
               "    print([1 if x > mu + z * sd else 0 for x in xs])\n")
        self.assertEqual(stdout_of(old), "[0, 0, 0, 1]\n[0, 0, 0, 1]")


class TheCodeDoesWhatTheProseSays(unittest.TestCase):
    @needs_content_py
    def test_scaling_changes_the_groups_of_two_columns(self) -> None:
        """THEORY-03.1 (B8): the warning gets an # Error / # Corrección pair whose outputs differ."""
        th = block("S36-T1-A")["code"]
        self.assertIn("# Error", th["code"])
        self.assertIn("# Corrección", th["code"])
        lines = th["output"].splitlines()
        self.assertIn("sin_escalar [0, 1, 1, 0]", lines)
        self.assertIn("escalado [0, 1, 0, 1]", lines)
        # Negative control: the old example had one column, and the unscaled run grouped it the same.
        one_col = defs_of(th["code"]) + ("raw = [1.0, 1.2, 5.0, 5.2, 5.1]\nz, _ = zscore_list(raw)\n"
                                         "print(assign_1d(raw, [raw[0], raw[-1]]) == assign_1d(z, [z[0], z[-1]]))\n")
        self.assertEqual(stdout_of(one_col), "True",
                         "with one column, scaling must leave the groups unchanged (why the old example showed nothing)")

    def test_the_one_column_demo_says_scaling_changes_nothing_there(self) -> None:
        """IDO-01.1: the demo claimed «si saltas el scale, la magnitud miente» on one column."""
        pre = demo("S36-T1-A")["preamble"]
        self.assertNotIn("la magnitud miente", pre)
        self.assertIn("con una sola columna, escalar no cambia los grupos", pre)

    def test_the_init_comment_names_the_points_it_takes(self) -> None:
        """THEORY-03.2: «# init: extremos» while the last point (5.1) is not the maximum (5.2)."""
        code = block("S36-T1-A")["code"]["code"]
        self.assertNotIn("# init: extremos", code)
        self.assertIn("# init: primer y último punto", code)
        xs = [1.0, 1.2, 5.0, 5.2, 5.1]
        self.assertNotEqual(xs[-1], max(xs), "control: the last point is not the maximum, so «extremos» was false")

    def test_k_means_iterates_in_every_dimension(self) -> None:
        """THEORY-03.3: «en 2D+ y en sklearn el bucle se repite» read as if 1D needed one cycle."""
        p = prose("S36-T1-A")
        self.assertNotIn("Un solo ciclo basta", p)
        self.assertIn("en cualquier dimensión", p)

    def test_the_euclidean_distance_is_glossed_in_the_figure(self) -> None:
        """THEORY-03.4."""
        caption = block("S36-T1-A")["figure"]["caption"]
        self.assertIn("raíz de la suma de las diferencias al cuadrado", caption)
        note = FIGURE_DATA.read_text(encoding="utf-8")
        self.assertIn("raíz de la suma de las diferencias al cuadrado", note)
        self.assertNotIn("La distancia euclídea suma ambas", note)

    def test_the_backtest_figure_sits_with_the_backtest(self) -> None:
        """THEORY-04.1, THEORY-09.1: the rolling-origin figure illustrated the choice of k."""
        self.assertNotEqual(block("S36-T1-B").get("figure", {}).get("id"), "S36-rolling-origin")
        self.assertEqual(block("S36-T4-A").get("figure", {}).get("id"), "S36-rolling-origin")

    @needs_content_py
    def test_the_reference_is_its_own_list(self) -> None:
        """THEORY-07.1, IDO-05.1: «No asumas xs[:-1]» followed by ref=xs[:4] on five points."""
        for name, code in (("theory", block("S36-T3-A")["code"]["code"]), ("demo", demo("S36-T3-A")["code"]["code"]),
                           ("E1", exercise("S36-T3-A-E1")["solutionCode"]["code"]),
                           ("E3", exercise("S36-T3-A-E3")["solutionCode"]["code"])):
            with self.subTest(name):
                self.assertNotRegex(code, r"ref\s*=\s*xs\[", "the reference is a slice of the series again")
                self.assertRegex(code, r"ref = \[[\d, ]+\]", "the reference must be an explicit list")
        th = block("S36-T3-A")["code"]
        xs = re.search(r"^xs = (\[[^\]]*\])", th["code"], re.M)
        self.assertIsNotNone(xs, "theory T3-A no longer defines xs on one line")
        values = json.loads(xs.group(1))
        self.assertNotEqual(values.index(max(values)), len(values) - 1,
                            "the outlier sits at the last index again, which is the habit the paragraph forbids")

    @needs_content_py
    def test_the_normal_path_is_the_number_of_cuts(self) -> None:
        """THEORY-07.2, WEDO-14.1: the 10 is never isolated, so its path is the number of cuts."""
        code = block("S36-T3-A")["code"]["code"]
        probe = defs_of(code) + ("pool = [10, 11, 10, 12, 50]\n"
                                 "print(path_length_toy(10, pool, [15, 30, 40]), path_length_toy(10, pool, [15, 30, 40, 60, 70]))\n")
        self.assertEqual(stdout_of(probe), "3 5", "the toy's normal path no longer equals the number of cuts")
        self.assertIn("el número de cortes", prose("S36-T3-A"))
        self.assertIn("el número de cortes", exercise("S36-T3-A-E2")["preamble"])
        self.assertIn("path_normal", demo("S36-T3-A")["code"]["output"])
        self.assertIn("z=3", demo("S36-T3-A")["code"]["code"].replace(" ", ""))
        self.assertNotIn("k=3", demo("S36-T3-A")["code"]["code"].replace(" ", ""))

    def test_misconduct_is_not_a_model_argument(self) -> None:
        """THEORY-07.3."""
        p = prose("S36-T3-A")
        self.assertNotIn("con el mismo `misconduct=False`", p)
        self.assertIn("no como argumento del modelo", p)

    def test_a_business_rule_sits_next_to_the_sigma_rule(self) -> None:
        """EXAM-15.2: the exam asks what business rules add; the section now shows one."""
        self.assertIn("monto negativo", prose("S36-T3-A"))

    def test_outlier_and_novelty_detection_name_their_assumption(self) -> None:
        """EXAM-16.2."""
        p = prose("S36-T3-B")
        self.assertIn("el train ya contiene rarezas", p)
        self.assertIn("el train es normal", p)

    @needs_content_py
    def test_one_name_for_the_fraud_rate_flag_and_int_truncation_is_shown(self) -> None:
        """THEORY-08.1, THEORY-08.2."""
        for name, code in all_code():
            with self.subTest(name):
                self.assertNotIn("contamination_is_fraud_rate", code)
        out = block("S36-T3-B")["code"]["output"]
        self.assertIn("int_trunca 28 round 29", out)
        self.assertEqual(stdout_of("print(100 * 0.29, int(100 * 0.29))"), "28.999999999999996 28",
                         "control: the float product the prose cites")

    @needs_content_py
    def test_has_leakage_catches_a_train_month_after_the_test(self) -> None:
        """WEDO-20.1, THEORY-09: membership missed a later month; ISO months compare as text."""
        for name, code in (("theory", block("S36-T4-A")["code"]["code"]),
                           ("youDo", s36()["youDo"]["starterCode"])):
            fn = re.search(r"def has_leakage\(.*?\n(?: .*\n)+", code)
            self.assertIsNotNone(fn, f"{name}: has_leakage not found")
            probe = fn.group(0) + ('print(has_leakage(["2026-03"], "2026-02"), has_leakage(["2026-02"], "2026-02"),'
                                   ' has_leakage(["2026-01"], "2026-02"))\n')
            with self.subTest(name):
                self.assertEqual(stdout_of(probe), "True True False")
        # Negative control: membership alone misses the later month.
        self.assertEqual(stdout_of('print("2026-02" in ["2026-03"])'), "False")

    def test_the_window_paragraph_shows_its_spike(self) -> None:
        """THEORY-09.1: «detección de spikes» with no spike computed."""
        th = block("S36-T4-A")["code"]
        self.assertIn("spike", th["code"].split("def has_leakage")[-1])
        self.assertIn("spike False", th["output"])

    def test_the_scarce_regime_is_computed_and_named_in_spanish(self) -> None:
        """THEORY-10.1."""
        p = prose("S36-T4-B")
        self.assertNotIn("el régimen es scarce", p)
        self.assertIn("etiquetas escasas", p)
        code = block("S36-T4-B")["code"]
        self.assertIn("n_labels < n_flags", code["code"])
        self.assertIn("etiquetas_escasas True", code["output"])

    @needs_content_py
    def test_the_pca_demo_scales_from_data(self) -> None:
        """IDO-03.1, 03.2: scale_pair with its defaults returned its input and printed scaled True."""
        dm = demo("S36-T2-A")["code"]
        self.assertNotIn("def scale_pair", dm["code"])
        self.assertTrue(dm["output"].startswith("project_pc "),
                        "the first output line must be labelled project_pc, got " + repr(dm["output"][:40]))
        self.assertIn("sin_escalar", dm["output"])
        # Negative control: the old helper with its defaults changed nothing and still said True.
        old = ("def scale_pair(x, y, mu_x=0.0, sd_x=1.0, mu_y=0.0, sd_y=1.0):\n"
               "    return (x - mu_x) / (sd_x or 1.0), (y - mu_y) / (sd_y or 1.0), True\nprint(scale_pair(2, 4))\n")
        self.assertEqual(stdout_of(old), "(2.0, 4.0, True)")


#: (exercise, old, new): the usual wrong answer, planted in the solution; the pin must catch it.
MUTATIONS = [
    ("S36-T1-A-E1", '  raise ValueError("empty group")\n', "  pass\n"),
    ("S36-T1-A-E1", "return sum(vals) / len(vals)", "return sum(vals)"),
    ("S36-T1-A-E2", "safe_sd = sd if sd else 1.0", "safe_sd = sd"),
    ("S36-T1-A-E3", "n_inc >= min_samples", "n_inc - 1 >= min_samples"),
    ("S36-T1-A-E3", "abs(x - cents0[i])", "abs(x - cents0[0])"),
    ("S36-T1-B-E2", "sanction_from_metric = False", "sanction_from_metric = score_a >= 0.5"),
    ("S36-T2-A-E1", "pc = w0 * x + w1 * y", "pc = (x + y) / 2"),
    ("S36-T2-A-E2", "w[0] * x + w[1] * y", "w[0] * x + w[1] * x"),
    ("S36-T2-A-E2", "w[0] * x + w[1] * y", "w[1] * x + w[0] * y"),
    ("S36-T2-A-E3", "share = abs(w0) / mass", "share = abs(w0)"),
    ("S36-T2-B-E1", "axis_name.lower()", "axis_name"),
    ("S36-T2-B-E1", "return any(tok in axis_name.lower() for tok in forbidden)", "return False"),
    ("S36-T2-B-E2", "scale_ok = missing_ok and statistics.pstdev(features) > 0",
     "scale_ok = statistics.pstdev(features) > 0"),
    ("S36-T2-B-E2", "scale_ok = missing_ok and statistics.pstdev(features) > 0", "scale_ok = True"),
    ("S36-T2-B-E3", '"review_queue" if far else "pass"', '"review_queue"'),
    ("S36-T3-A-E1", "z = 3", "z = 0"),
    ("S36-T3-A-E3", '"human_review" if any(flags) else "pass"', '"human_review"'),
    ("S36-T3-B-E2", '"lower_contamination" if overflow else "keep"', '"lower_contamination"'),
    ("S36-T3-B-E3", "z = abs(x_new - mu) / sd", "z = abs(x_new - mu) / mu"),
    ("S36-T4-A-E2", "return any(m >= test for m in train)", "return test in train"),
    ("S36-T4-A-E2", "return any(m >= test for m in train)", "return max(train) > test"),
    ("S36-T4-B-E3", '  return "precision_at_k"\n return "global_accuracy"', '  return "precision_at_k"\n return "precision_at_k"'),
]


class ExercisesCatchTheUsualMistake(unittest.TestCase):
    """WEDO-01 to 24: a wrong answer passed on the old fixtures."""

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
    def test_an_irrelevant_edit_is_not_caught(self) -> None:
        """Control for the harness: renaming a local variable keeps the pinned output."""
        e = exercise("S36-T2-A-E1")
        sol, pin = e["solutionCode"]["code"], e["solutionCode"]["output"]
        renamed = sol.replace("pc = w0", "proj = w0").replace("print(pc)", "print(proj)")
        self.assertNotEqual(escaped(sol, pin, renamed), "", "a harmless rename was reported as a caught mistake")

    @needs_content_py
    def test_the_planted_mistakes_passed_the_old_fixtures(self) -> None:
        """Negative control: on the fixtures before this round, the same mistakes went unseen."""
        old_cases = [
            # the plain mean with weights 0.5/0.5
            ("x, y = 4, 6\nprint((x + y) / 2, 0.5 * x + 0.5 * y)", "5.0 5.0"),
            # the y term dropped with w = (1, 0)
            ("w = (1, 0)\nprint([w[0]*x + w[1]*x for x, y in [(1, 1), (3, 1)]])", "[1, 3]"),
            # no normalisation when the weights sum to 1
            ("w0, w1 = 0.8, 0.2\nprint(abs(w0), abs(w0) / (abs(w0) + abs(w1)))", "0.8 0.8"),
            # excluding the point itself with eps=8
            ("xs = [2, 4, 10, 12]\nprint([sum(1 for y in xs if abs(x - y) <= 8) - 1 >= 2 for x in xs])",
             "[True, True, True, True]"),
            # a hardcoded False with no forbidden token in the only axis
            ('print(any(t in "PC1_feature_mix".lower() for t in ("fraude", "culpa")))', "False"),
            # a constant metric on the only fixture
            ("n_labels, n_total = 3, 100\nprint(n_labels / n_total < 0.1)", "True"),
        ]
        for code, pin in old_cases:
            with self.subTest(code[:30]):
                self.assertEqual(stdout_of(code), pin)

    def test_the_hints_name_the_argument_and_the_zero_sd_step(self) -> None:
        """WEDO-01.1, WEDO-02.1."""
        e1 = exercise("S36-T1-A-E1")
        self.assertNotIn("sum(xs)/len(xs)", e1["hint"] + " ".join(e1["hints"]))
        self.assertIn("sum(vals) / len(vals)", e1["hint"])
        self.assertIn("Si sd es 0, usa 1.0 como divisor", " ".join(exercise("S36-T1-A-E2")["hints"]))

    def test_the_ethics_exercise_plants_its_own_defect(self) -> None:
        """WEDO-05.1: the starter already printed sanction_from_metric False; only min/max differed."""
        e = exercise("S36-T1-B-E2")
        self.assertNotIn("min(", e["starterCode"]["code"])
        self.assertIn("sanction_from_metric = score_a >= 0.5", e["starterCode"]["code"])
        self.assertNotIn("gate", e["instruction"])

    def test_the_novelty_starter_computes_with_a_planted_bug(self) -> None:
        """WEDO-18.1: the starter had two hardcoded prints and no formula."""
        e = exercise("S36-T3-B-E3")
        self.assertIn("/ mu", e["starterCode"]["code"])
        self.assertNotIn("CP-N3-C", e["feedback"])


class TheYouDoCanBeDone(unittest.TestCase):
    """YOUDO-01.1, 01.2."""

    @needs_content_py
    def test_the_context_names_the_work_the_starter_leaves(self) -> None:
        yd = s36()["youDo"]
        out = stdout_of(yd["starterCode"])
        self.assertNotIn("human_review", out, "the starter already routes flags, so nothing is left to do")
        self.assertIn("tu trabajo es agregar el aviso en cada flag, la ruta `human_review`", yd["context"])
        self.assertTrue(any("prueba" in r for r in yd["requirements"]),
                        "the rubric grades tests but no requirement asks for them: " + repr(yd["requirements"]))

    def test_cp_n3_c_is_glossed(self) -> None:
        yd = s36()["youDo"]
        self.assertNotIn("(CP-N3-C señales)", yd["title"])
        self.assertIn("CP-N3-C, el proyecto integrador", yd["context"])


#: Words the review removed from learner-facing text.
GONE = ("workbench", "segun ", "Orden honesto", "el régimen es scarce", "Un solo ciclo basta",
        "(casefold)", "Si saltas el scale, la magnitud miente")


class LearnerFacingText(unittest.TestCase):
    def test_removed_words_stay_out(self) -> None:
        """HEADER-01.2, THEORY-01.1, 05.2, 10.1, WEDO-10.1, IDO-01.1."""
        blob = " ".join(learner_strings(s36()))
        for word in GONE:
            with self.subTest(word):
                self.assertNotIn(word, blob)

    def test_terms_are_glossed_where_they_first_appear(self) -> None:
        """HEADER-01.1, THEORY-04.2, 05.1, IDO-02.1."""
        outcomes = " ".join(o["text"] for o in s36()["learningOutcomes"])
        for gloss in ("silhouette, que mide", "PCA (análisis de componentes principales", "Isolation Forest (IF)",
                      "Local Outlier Factor (LOF)", "contamination, la fracción", "leakage (fuga"):
            with self.subTest(gloss):
                self.assertIn(gloss, outcomes)
        t1b = prose("S36-T1-B")
        self.assertIn("Silhouette es una medida", t1b)
        self.assertIn("índice de Rand ajustado (ARI)", t1b)
        self.assertIn("**PCA** (análisis de componentes principales)", prose("S36-T2-A"))
        self.assertIn("índice de Rand ajustado", demo("S36-T1-B")["description"])

    def test_no_sentence_runs_past_32_words(self) -> None:
        """HEADER-01.2, THEORY-01.2 (D1), measured on the header and the theory paragraphs."""
        s = s36()
        texts = [s["jobRelevance"]] + [o["text"] for o in s["learningOutcomes"]]
        texts += [p for b in s["theory"] for p in b["paragraphs"]]
        long = [sent for t in texts for sent in re.split(r"(?<=[.!?])\s+", t) if len(sent.split()) > 32]
        self.assertEqual(long, [], "sentences over 32 words (writing_rules D1): " + repr([x[:80] for x in long]))

    def test_the_alt_text_is_spelled(self) -> None:
        """THEORY-01.1."""
        self.assertIn("según lo que cada uno exige", s36()["theory"][0]["figure"]["alt"])


#: Terms the bank used that no section up to S36 teaches (EXAM-02.2, 13.2, 14.2, 19.2, 20.2).
UNTAUGHT = ("hiperplano", "PageRank", "vision transformers", "Certificados TLS", "walk-forward", "stride")


class TheExamHasNoLengthCue(unittest.TestCase):
    def test_the_bank_keeps_24_items_and_their_concepts(self) -> None:
        bank = exam_bank.bank_for(BANK)
        self.assertEqual(len(bank), 24)
        concepts = [q["concept"] for q in bank]
        self.assertEqual(sorted(set(concepts)), sorted([
            "scale-kmeans-density", "choice-stability-metrics", "pca-visualization", "prudent-projection-interp",
            "iforest-lof-rules", "novelty-vs-outlier-contam", "splits-backtests-windows", "scarce-labels-pk-human"]))
        for c in set(concepts):
            self.assertEqual(concepts.count(c), 3, f"concept {c} must keep its three items")

    def test_the_key_sits_at_every_length_rank(self) -> None:
        """EXAM-01 to 24 (length cue): the key was strictly longest in 23 of 24."""
        ranks = {1: 0, 2: 0, 3: 0, 4: 0}
        for q in exam_bank.bank_for(BANK):
            key = len(q["options"][q["correctIndex"]])
            ranks[1 + sum(len(o) > key for o in q["options"])] += 1
        self.assertEqual(ranks, {1: 6, 2: 6, 3: 6, 4: 6}, "key length ranks (1 = longest) must be 6/6/6/6")

    def test_the_rank_count_sees_the_old_cue(self) -> None:
        """Negative control: the old item 1 had its key 59 characters against 23."""
        old = {"options": ["Usa distancias (típic. euclídeas) en el espacio de features", "No usa distancias",
                           "Solo funciona con texto", "Ignora centroides"], "correctIndex": 0}
        key = len(old["options"][0])
        self.assertEqual(1 + sum(len(o) > key for o in old["options"]), 1)

    def test_no_option_uses_an_untaught_term(self) -> None:
        text = exam_bank.learner_text(exam_bank.bank_for(BANK))
        for term in UNTAUGHT:
            with self.subTest(term):
                self.assertNotIn(term, text)

    def test_no_item_repeats_a_self_check_stem(self) -> None:
        stems = {q["question"] for q in s36()["selfCheck"]["questions"]}
        for q in exam_bank.bank_for(BANK):
            with self.subTest(q["question"][:40]):
                self.assertNotIn(q["question"], stems)


if __name__ == "__main__":
    unittest.main()
