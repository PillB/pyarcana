'''Proposal 16, S33: the P1, P2 and P3 findings of the item-by-item review (S33-A, S33-B, Quiz S33).

S33 teaches supervised ML against responsible baselines: framing (unit, target, horizon), cost and
the dummy and rule baselines, logistic regression with L2, coefficients and scaling, stumps and
voting, overfit and seeds, a minimal tracked run, and cross-validation by entity. The review found
five shapes.

First, code whose output said something other than the prose: sigmoid(1.0) ≈ 0.881 printed under a
paragraph about thr 0.6 on z = 0.2; a C counterexample that did not exist; `max(set(y), key=y.count)`
whose tie policy changes with PYTHONHASHSEED for strings; a float gap 0.9 - 0.7 that lands above 0.2;
literal booleans such as `print("depth_unlimited", True)` standing in for a check.

Second, exercises a wrong answer passed: one target spelled in lower case, so dropping `.lower()`
went unseen; one coefficient pair whose signed order matched the absolute order; no border record
for the rounded gap; a hard-coded mean 0.65; an invalid record that broke every rule at once.

Third, the You Do: its rule was the dummy, its fold scores were typed by hand, and nothing said the
threshold must come from the train rows.

Fourth, vocabulary: "breach", "anti-ML", "dummy majority ya engaña", unglossed sigmoide, stumps, seed and run,
and sentences of 40 to 64 words.

Fifth, the exam: jargon options (SOTA, TLS, Brier, i.i.d., fairness), items off what the section
teaches, and the key as the longest option in most items.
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
SECTION = ROOT / "src" / "lib" / "course" / "sections" / "s33-advanced-models.ts"
sys.path.insert(0, str(ROOT / "scripts"))

import exam_bank  # noqa: E402

VENV_PY = ROOT / ".venv-content/bin/python"
if VENV_PY.exists():
    CONTENT_PY: Path | None = VENV_PY
elif os.environ.get("PYARCANA_PINNED_CONTENT_ENV") == "1":
    CONTENT_PY = Path(sys.executable)
else:
    CONTENT_PY = None
#: The pins are the 3.12 output the runtime audit checks, and T2-A imports the pinned scikit-learn,
#: so the snippets run under that interpreter and nowhere else.
needs_content_py = unittest.skipUnless(
    CONTENT_PY, "needs the pinned content interpreter (Python 3.12 with the pinned scikit-learn)")

#: Node 20 (content-gates) exposes a .ts module's exports only on `default`. See docs/agents/lessons.md.
DUMP = """
const mod = await import({path!r});
const section = mod.section33 ?? mod.default?.section33;
if (!section) throw new Error('section33 not found in ' + Object.keys(mod).join(','));
console.log(JSON.stringify(section));
"""


@lru_cache(maxsize=None)
def s33() -> dict:
    script = DUMP.format(path=str(SECTION))
    done = subprocess.run(["node", "--import", "tsx", "--input-type=module", "-e", script],
                          cwd=ROOT, capture_output=True, text=True, timeout=300)
    if done.returncode != 0:
        raise RuntimeError("could not read S33 through tsx: " + done.stderr[-800:])
    return json.loads(done.stdout)


def blocks(subtopic: str) -> list[dict]:
    return [b for b in s33()["theory"] if b.get("subtopicId") == subtopic and not b.get("optional")]


def block(subtopic: str, heading_start: str = "") -> dict:
    hits = [b for b in blocks(subtopic) if b["heading"].startswith(heading_start)]
    if len(hits) != 1:
        raise AssertionError(f"expected one theory block {subtopic!r} {heading_start!r}, found {len(hits)}")
    return hits[0]


def by_heading(start: str) -> dict:
    hits = [b for b in s33()["theory"] if b["heading"].startswith(start)]
    if len(hits) != 1:
        raise AssertionError(f"expected one theory block headed {start!r}, found {len(hits)}")
    return hits[0]


def prose(b: dict) -> str:
    return " ".join(b["paragraphs"]) + " " + b.get("callout", {}).get("content", "")


def demo(subtopic: str) -> dict:
    hits = [d for d in s33()["iDo"]["steps"] if d["subtopicId"] == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one demo for {subtopic!r}, found {len(hits)}")
    return hits[0]


def exercise(ex_id: str) -> dict:
    hits = [e for e in s33()["weDo"]["steps"] if e.get("id") == ex_id]
    if len(hits) != 1:
        raise AssertionError(f"expected one exercise {ex_id!r}, found {len(hits)}")
    return hits[0]


def learner_strings(node, key: str = "") -> list[str]:
    """Prose a learner reads: every string except code, pinned output and URLs."""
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
    out = [(b["heading"], b["code"]["code"]) for b in s33()["theory"] if b.get("code")]
    out += [(d["demoId"], d["code"]["code"]) for d in s33()["iDo"]["steps"]]
    for e in s33()["weDo"]["steps"]:
        out += [(e["id"] + " starter", e["starterCode"]["code"]), (e["id"], e["solutionCode"]["code"])]
    out.append(("youDo", s33()["youDo"]["starterCode"]))
    return out


def run_py(source: str, env: dict | None = None) -> subprocess.CompletedProcess:
    """`-P -s` rather than `-I`: `-I` implies `-E`, which would ignore the PYTHONHASHSEED a test passes."""
    if CONTENT_PY is None:
        raise unittest.SkipTest("needs the pinned content interpreter")
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp) / "snippet.py"
        path.write_text(source, encoding="utf-8")
        return subprocess.run([str(CONTENT_PY), "-P", "-s", str(path)], capture_output=True, env=env,
                              text=True, timeout=180, encoding="utf-8", cwd=tmp)


def stdout_of(source: str, env: dict | None = None) -> str:
    done = run_py(source, env)
    if done.returncode != 0:
        raise AssertionError("snippet raised: " + done.stderr[-600:])
    return done.stdout.rstrip("\n")


def without_asserts(code: str) -> str:
    """The solution with its `assert` lines removed, so a mutant is judged by what it prints.

    A solution's own asserts would make any mutant exit 1 and count as caught, which says nothing
    about whether a learner who prints the wrong thing sees a different line from the pin."""
    return "\n".join(line for line in code.splitlines() if not line.lstrip().startswith("assert ")) + "\n"


def mutated(code: str, old: str, new: str) -> str:
    if code.count(old) != 1:
        raise AssertionError(f"mutation anchor found {code.count(old)} times: {old!r}")
    return code.replace(old, new)


def escaped(pinned: str, code: str) -> str:
    """Empty when the run fails or prints something other than the pin; otherwise what it printed."""
    done = run_py(code)
    if done.returncode != 0 or done.stdout.rstrip("\n") != pinned.rstrip("\n"):
        return ""
    return "exit 0 and the pinned output:\n" + done.stdout[-400:]


#: One usual mistake per exercise, planted in the solution with its asserts removed.
MUTATIONS = [
    ("S33-T1-A-E1", "round(sum(y) / len(y), 3)", "round(sum(y) / len(y) * 100, 3)"),
    ("S33-T1-A-E2", 'record["target"].lower()', 'record["target"]'),
    ("S33-T1-A-E3", 'return "REQUEST_HORIZON"', 'return "REJECT_FRAMING"'),
    ("S33-T1-B-E1", "cost += c_fp", "cost += c_fn"),
    ("S33-T1-B-E2", 'record["has_baseline"] is True and ', ""),
    ("S33-T1-B-E3", 'return "REQUEST_COST"', 'return "REJECT_NO_BASELINE"'),
    ("S33-T2-A-E1", "sigmoid(w * x + b) >= thr", "sigmoid(w * x + b) >= 0.5"),
    ("S33-T2-A-E2", 'record["penalty"] == "l2"\n        and ', ""),
    ("S33-T2-A-E3", 'record["penalty"] == "l2"\n        and ', ""),
    ("S33-T2-B-E1", "abs(coefs[k])", "coefs[k]"),
    ("S33-T2-B-E2", 'if record["scaled"] is not True:\n        return "REJECT_UNSCALED_COEF"\n', ""),
    ("S33-T2-B-E3", 'if record["causal"] is not False:\n        return "REJECT_CAUSAL_CLAIM"\n', ""),
    ("S33-T3-A-E1", "return int(sum(votes) >= (len(votes) + 1) // 2)", "return int(sum(votes) >= 1)"),
    ("S33-T3-A-E2", '"PASS" if len(record["stump_preds"]) >= 1 else "REJECT_EMPTY_STUMP"', '"PASS"'),
    ("S33-T3-A-E3", 'record["depth_unlimited"] is False and ', ""),
    ("S33-T3-B-E1", "round(train_acc - valid_acc, 2)", "train_acc - valid_acc"),
    ("S33-T3-B-E2", 'round(record["train_acc"] - record["valid_acc"], 2)', 'record["train_acc"] - record["valid_acc"]'),
    ("S33-T3-B-E3", 'return "REQUEST_SEED"', 'return "REJECT_OVERFIT"'),
    ("S33-T4-A-E1", 'beats = metrics["accuracy"] > dummy_acc', 'beats = str(metrics["accuracy"] > dummy_acc)'),
    ("S33-T4-A-E2", 'bool(record["metrics"]) and ', ""),
    ("S33-T4-A-E3", ' and bool(record["run_id"])', ""),
    ("S33-T4-B-E1", "set(train).isdisjoint(set(valid))", "train != valid"),
    ("S33-T4-B-E2", "mean = round(sum(folds) / len(folds), 3)", "mean = round(sum(folds) / len(folds), 2)"),
    ("S33-T4-B-E3", "n_groups = len(set(entities))", "n_groups = len(entities)"),
]


class EveryPinRuns(unittest.TestCase):
    @needs_content_py
    def test_theory_and_demo_code_prints_its_pinned_output(self) -> None:
        snippets = [(b["heading"], b["code"]) for b in s33()["theory"]
                    if b.get("code") and b["code"]["language"] == "python"]
        snippets += [(d["demoId"], d["code"]) for d in s33()["iDo"]["steps"]]
        self.assertGreaterEqual(len(snippets), 19, f"a theory or demo example was lost: {[n for n, _ in snippets]}")
        for name, code in snippets:
            with self.subTest(name):
                self.assertEqual(stdout_of(code["code"]), code["output"].rstrip("\n"))

    @needs_content_py
    def test_every_solution_hits_its_pin_and_no_starter_does(self) -> None:
        for e in s33()["weDo"]["steps"]:
            with self.subTest(e["id"]):
                pin = e["solutionCode"]["output"].rstrip("\n")
                self.assertEqual(stdout_of(e["solutionCode"]["code"]), pin)
                done = run_py(e["starterCode"]["code"])
                self.assertNotEqual((done.returncode, done.stdout.rstrip("\n")), (0, pin),
                                    "the starter already prints the expected output")

    def test_every_exercise_has_a_planted_mistake(self) -> None:
        planted = {ex_id for ex_id, _, _ in MUTATIONS}
        ids = {e["id"] for e in s33()["weDo"]["steps"]}
        self.assertEqual(ids - planted, set(), "an exercise has no planted mistake in MUTATIONS")
        self.assertEqual(len(ids), 24, "S33 keeps its 24 guided exercises")

    def test_no_code_prints_a_literal_boolean(self) -> None:
        """THEORY-07, IDO-04, IDO-08: `print("depth_unlimited", True)` reported a constant, not a check."""
        pattern = r'print\(\s*"[a-z_]+",\s*(True|False)\s*\)'
        self.assertRegex('print("depth_unlimited", True)', pattern, "control: the pattern must see the old line")
        for name, code in all_code():
            with self.subTest(name):
                self.assertNotRegex(code, pattern)


class TheCodeDoesWhatTheProseSays(unittest.TestCase):
    @needs_content_py
    def test_the_threshold_example_uses_sigma_of_z(self) -> None:
        """THEORY-05 / IDO-03: the prose says z = 0.2 and thr 0.6; the code printed σ(1.0) ≈ 0.881."""
        for code in (block("S33-T2-A")["code"], demo("S33-T2-A")["code"]):
            first = code["output"].splitlines()[0]
            self.assertEqual(first, "0.5 0.55", "the first line is σ(0) and σ(0.2), the z the prose names")
        self.assertEqual(stdout_of("import math\nprint(round(1 / (1 + math.exp(-1.0)), 3))"), "0.731",
                         "control: σ(1.0) is not the 0.55 the prose reasons about")

    def test_a_larger_c_lets_the_weights_grow(self) -> None:
        """THEORY-05.2: the C counterexample now runs, and C=100 grows the weights against C=0.1."""
        out = block("S33-T2-A")["code"]["output"].splitlines()
        big = float(out[-2].split()[-1])
        small = float(out[-1].split()[-1])
        self.assertEqual((out[-2].split()[:2], out[-1].split()[:2]), (["C", "100"], ["C", "0.1"]),
                         "the last two lines compare C=100 against C=0.1")
        self.assertGreater(big, 10 * small, "weaker penalty (larger C) must give a larger squared norm")

    @needs_content_py
    def test_penalty_none_is_python_none_in_the_pinned_scikit_learn(self) -> None:
        """THEORY-05.3: scikit-learn 1.4+ accepts penalty=None and rejects the string 'none'."""
        fit = ("from sklearn.linear_model import LogisticRegression\n"
               "X, y = [[0.0], [1.0], [2.0], [3.0]], [0, 0, 1, 1]\n"
               "LogisticRegression(penalty={p}).fit(X, y)\nprint('ok')\n")
        self.assertEqual(stdout_of(fit.format(p="None")), "ok")
        self.assertNotEqual(run_py(fit.format(p="'none'")).returncode, 0,
                            "control: the pinned scikit-learn must reject the string 'none'")
        self.assertIn("`penalty=None`", prose(block("S33-T2-A")))

    @needs_content_py
    def test_the_majority_tie_policy_does_not_depend_on_the_hash_seed(self) -> None:
        """THEORY-03.2: max over a set breaks ties by set order, which PYTHONHASHSEED changes for str."""
        sorted_way = "y = ['a', 'b', 'b', 'a']\nprint(max(sorted(set(y)), key=y.count))\n"
        set_way = "y = ['ham', 'spam', 'spam', 'ham']\nprint(max(set(y), key=y.count))\n"
        seeds = [dict(os.environ, PYTHONHASHSEED=str(n)) for n in range(12)]
        self.assertEqual({stdout_of(sorted_way, env) for env in seeds}, {"a"},
                         "max over sorted(set(y)) must pick the same label under every hash seed")
        self.assertEqual(len({stdout_of(set_way, env) for env in seeds}), 2,
                         "control: max over set(y) changes its tie winner with PYTHONHASHSEED")
        self.assertIn("max(sorted(set(y))", block("S33-T1-B")["code"]["code"])
        for name, code in all_code():
            with self.subTest(name):
                self.assertNotIn("max(set(", code)

    def test_framing_returns_a_decision(self) -> None:
        """THEORY-02 / IDO-01: the framing example decides, it does not print a flag."""
        self.assertEqual(block("S33-T1-A")["code"]["output"].splitlines()[:3],
                         ["is_fraud_7d REJECT_FRAUD_TARGET", "sin_horizonte REQUEST_HORIZON", "needs_review_7d CONTINUE"])
        self.assertIn("is_fraud REJECT_FRAUD_TARGET", demo("S33-T1-A")["code"]["output"])

    def test_raw_coefficients_rank_the_wrong_feature_first(self) -> None:
        """THEORY-06: the gate rejects a ranking of unscaled coefficients."""
        out = block("S33-T2-B")["code"]["output"].splitlines()
        self.assertEqual(out[:3], ["crudo ['amount_miles', 'shared_phone']", "gate_crudo REJECT_UNSCALED_COEF",
                                   "escalado ['shared_phone', 'amount_z']"])

    def test_the_deep_tree_memorises_and_the_stump_generalises(self) -> None:
        """THEORY-08 / IDO-05: a counterexample replaces `print("depth_unlimited", True)`."""
        out = block("S33-T3-A")["code"]["output"].splitlines()
        self.assertIn("sin_limite train 1.0 valid 0.667 aisla_ruido True", out,
                      "the unlimited tree must fit train exactly and lose accuracy in valid")
        self.assertIn("stump      train 0.875 valid 1.0 depth 1", out,
                      "the depth-1 tree must miss the noisy train point and generalise")
        code = block("S33-T3-A")["code"]["code"]
        self.assertEqual(code.count(".fit("), 1, "both trees must be fitted by the same call; only max_depth may differ")
        self.assertNotIn("nearest", code, "a nearest-neighbour lookup must not stand in for a tree (review of PR 249)")
        self.assertIn("majority 1 empate 1", out)
        self.assertIn("stump_acc 1.0 dummy_acc 0.5", demo("S33-T3-A")["code"]["output"])

    @needs_content_py
    def test_the_gap_is_rounded_before_the_threshold(self) -> None:
        """THEORY-09 / WEDO-16/17: 0.9 - 0.7 is 0.20000000000000007, above 0.2 without rounding."""
        th = block("S33-T3-B")["code"]
        self.assertIn("borde_con_round False", th["output"].splitlines())
        dropped = mutated(th["code"], "round(train_acc - valid_acc, 2)", "train_acc - valid_acc")
        self.assertNotEqual(stdout_of(dropped), th["output"].rstrip("\n"),
                            "removing the rounding must change the printed verdict")
        self.assertEqual(stdout_of("print(0.9 - 0.7 > 0.2, round(0.9 - 0.7, 2) > 0.2)"), "True False",
                         "control: the float boundary the round() guards against")

    def test_the_cv_examples_show_the_leak(self) -> None:
        """THEORY-12 / IDO-08: a random-row split puts e1 on both sides."""
        out = block("S33-T4-B", "Validación cruzada")["code"]["output"]
        self.assertIn("random ['e1', 'e2', 'e3'] ['e1'] disjoint False", out)
        self.assertIn("leak_disjoint False", demo("S33-T4-B")["code"]["output"])
        self.assertTrue(blocks("S33-T4-B")[-1]["code"]["output"].startswith("frontera_barajada False"),
                        "the rolling-origin block opens with the shuffled split that crosses the border")

    def test_an_empty_run_is_not_ok(self) -> None:
        """THEORY-11 / IDO-07."""
        self.assertTrue(block("S33-T4-A")["code"]["output"].endswith("empty_run_ok False"),
                        "the run example must reject an empty run")
        self.assertIn("empty_run_ok False", demo("S33-T4-A")["code"]["output"])

    def test_the_framework_paragraphs_left_the_pipeline_topic(self) -> None:
        """THEORY-11.1, 11.2, 11.3: PyTorch and TensorFlow sat inside «Pipeline y tracking mínimo»."""
        pipeline = prose(block("S33-T4-A"))
        self.assertNotIn("PyTorch", pipeline)
        fw = by_heading("PyTorch y TensorFlow")
        self.assertTrue(fw.get("optional"), "the framework block is optional reading")
        text = prose(fw)
        self.assertIn("`torch.nn.Linear(n_in, n_out)`", text)
        self.assertIn("`tf.keras.layers.Dense(n_out)`", text)
        self.assertNotIn("horas de una de días", text)


class ExercisesCatchTheUsualMistake(unittest.TestCase):
    """WEDO-01 to 24: each exercise's fixture now separates its usual mistake."""

    @needs_content_py
    def test_each_planted_mistake_changes_the_output(self) -> None:
        for ex_id, old, new in MUTATIONS:
            sol = exercise(ex_id)["solutionCode"]
            plain = without_asserts(sol["code"])
            with self.subTest(ex_id, old=old[:40]):
                self.assertEqual(stdout_of(plain), sol["output"].rstrip("\n"),
                                 "the solution without its asserts must still print the pin")
                self.assertEqual(escaped(sol["output"], mutated(plain, old, new)), "",
                    "the planted mistake still prints the pinned output. Next step: give the fixture a "
                    "record that reaches the branch the mistake changes.")

    @needs_content_py
    def test_the_same_mistakes_passed_the_old_fixtures(self) -> None:
        """Negative control: on the fixtures before this round, the same mistakes went unseen."""
        old_cases = [
            # .lower() dropped: the old adverse target was already lower case.
            ("t = 'is_fraud'\nprint('REJECT' if 'fraud' in t else 'PASS')", "REJECT"),
            # signed instead of absolute ranking: two coefficients kept the same top.
            ("c = {'shared_phone': 0.8, 'amount_z': -0.2}\nprint(sorted(c, key=lambda k: c[k], reverse=True)[0])",
             "shared_phone"),
            # disjointness replaced by inequality: the old single split was disjoint anyway.
            ("tr, va = ['e2', 'e3'], ['e1']\nprint(tr != va, set(tr).isdisjoint(va))", "True True"),
            # metrics check dropped: the old invalid record also had an empty run_id.
            ("r = {'metrics': {}, 'run_id': ''}\nprint(bool(r['run_id']))", "False"),
            # no rounding: the old records stayed far from the 0.2 border.
            ("print(0.8 - 0.75 <= 0.2, 0.99 - 0.6 <= 0.2)", "True False"),
        ]
        for code, pin in old_cases:
            with self.subTest(code[:30]):
                self.assertEqual(stdout_of(code), pin)

    @needs_content_py
    def test_the_t3b_starter_shows_its_defect(self) -> None:
        """WEDO-16: two starter defects cancelled and printed PASS; now the starter prints a REJECT."""
        out = stdout_of(exercise("S33-T3-B-E1")["starterCode"]["code"])
        self.assertIn("REJECT_OVERFIT", out)

    @needs_content_py
    def test_valid_inputs_beyond_the_fixture_pass(self) -> None:
        """WEDO-02, WEDO-23: prevalence 0.05 and a mean of 0.7 were rejected by hard-coded checks."""
        probes = {"S33-T1-A-E2": 'assess({**valid, "prevalence": 0.05}) == "PASS"',
                  "S33-T4-B-E2": 'assess({**valid, "fold_scores": [0.7, 0.7, 0.7], "mean": 0.7}) == "PASS"'}
        for ex_id, probe in probes.items():
            with self.subTest(ex_id):
                code = without_asserts(exercise(ex_id)["solutionCode"]["code"]) + f"print({probe})\n"
                self.assertEqual(stdout_of(code).splitlines()[-1], "True")
        self.assertEqual(stdout_of("m = 0.7\nprint(m == 0.65)"), "False",
                         "control: the old hard-coded `mean == 0.65` rejected a correct 0.7")


class TheYouDoCanBeDone(unittest.TestCase):
    """YOUDO-01 to 04."""

    @needs_content_py
    def test_the_rule_is_not_the_dummy_and_the_folds_are_computed(self) -> None:
        code = s33()["youDo"]["starterCode"]
        out = stdout_of(code)
        self.assertIn("rule_acc 0.833", out)
        self.assertIn("dummy_acc 0.667", out)
        typed = r"fold_scores\s*=\s*\[\s*0\."
        self.assertRegex("fold_scores = [0.6, 0.7, 0.65]", typed, "control: the old starter typed its scores")
        self.assertNotRegex(code, typed, "fold scores must be computed, not typed")
        self.assertIn("fold_scores.append(", code, "a loop over the group folds computes the scores")
        rule = re.search(r"rule_acc (\S+)", out).group(1)
        dummy = re.search(r"dummy_acc (\S+)", out).group(1)
        self.assertNotEqual(rule, dummy, "the rule must differ from the dummy; the old rule predicted the majority class")

    def test_the_threshold_comes_from_train_rows(self) -> None:
        yd = s33()["youDo"]
        self.assertIn("thr elegido con las filas de train de cada fold, nunca con las de valid", yd["requirements"])
        self.assertIn("nunca las de valid", yd["context"])

    def test_the_rubric_adds_to_100(self) -> None:
        weights = [r["weight"] for r in s33()["youDo"]["rubric"]]
        total = sum(int(w.rstrip("%")) for w in weights if w.endswith("%"))
        self.assertEqual(total, 100, f"rubric weights {weights}")


class LearnerFacingText(unittest.TestCase):
    #: Removed from learner-facing text and code outside selfCheck (selfCheck belongs to another owner).
    GONE = ("breach", "anti-ML", "off-by-policy", "anti-producto", "Gate baseline", "COMPLETE con",
            "dummy majority ya engaña", "horas de una de días")

    def test_removed_words_stay_out(self) -> None:
        blob = " ".join(learner_strings(s33())) + " ".join(c for _, c in all_code())
        for word in self.GONE:
            with self.subTest(word):
                self.assertNotIn(word, blob)

    def test_header_glosses_and_the_time_outcome(self) -> None:
        """HEADER-01 to 04."""
        s = s33()
        outcomes = " ".join(o["text"] for o in s["learningOutcomes"])
        self.assertEqual(len(s["learningOutcomes"]), 9, "the rolling-origin outcome was added as the 9th")
        for gloss in ("sigmoide", "seed", "stump", "origen móvil", "MAE (error absoluto medio)"):
            with self.subTest(gloss):
                self.assertIn(gloss, outcomes)

    def test_no_new_sentence_runs_past_64_words(self) -> None:
        """Writing rules: the 64-, 46- and 44-word run-ons were split."""
        long = [s for t in learner_strings(s33()) for s in re.split(r"(?<=[.!?])\s+", t) if len(s.split()) > 60]
        self.assertLessEqual(len(long), 1, f"sentences over 60 words: {[x[:80] for x in long]}")


class TheExamTeachesWhatTheSectionDoes(unittest.TestCase):
    JARGON = ("SOTA", "TLS", "Brier", "i.i.d", "early stop", "fairness", "DummyRegressor")

    def bank(self) -> list[dict]:
        return exam_bank.bank_for("advanced-models")

    def test_jargon_options_are_gone(self) -> None:
        """EXAM-*: options named things the section never teaches."""
        texts = [t for q in self.bank() for t in (q["question"], *q["options"])]
        old = ["Obtener SOTA", "Calibrar certificados TLS", "Garantizar fairness"]
        self.assertTrue(any("SOTA" in t for t in old), "control: the scan must see an old option")
        for word in self.JARGON:
            with self.subTest(word):
                self.assertEqual([t for t in texts if word in t], [])

    def test_retargeted_items_ask_what_the_section_teaches(self) -> None:
        stems = [q["question"] for q in self.bank()]
        self.assertEqual(len(stems), 24, "the bank keeps 24 items")
        for stem in ("sin penalización", "ranking por |coef|", "stumps combinados con voto"):
            with self.subTest(stem):
                self.assertEqual(sum(stem in s for s in stems), 1, f"one item asks about {stem!r}")
        self.assertNotIn("Random Forest reduce varianza al:", stems, "the RF item became the stumps item")

    def test_the_l2_explanation_tells_it_from_l1(self) -> None:
        items = [q for q in self.bank() if q["question"].startswith("La regularización L2")]
        self.assertEqual(len(items), 1, "one L2 item")
        self.assertIn("L1", items[0]["explanation"])

    def test_the_key_is_not_always_the_longest(self) -> None:
        def strict_longest(q: dict) -> bool:
            lens = [len(o) for o in q["options"]]
            return lens[q["correctIndex"]] == max(lens) and lens.count(max(lens)) == 1
        hits = sum(strict_longest(q) for q in self.bank())
        self.assertLessEqual(hits, 6, f"the key is the strict longest in {hits} of 24 items (a 1 in 4 rate is 6)")


if __name__ == "__main__":
    unittest.main()
