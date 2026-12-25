'''Proposal 16, S35 (explainability, fairness and uncertainty): the P1, P2 and P3 findings of the item-by-item review.

S35 starts CP-N3-C, the case card that keeps four layers apart: evidence, the model's contribution,
uncertainty and the human decision. It teaches permutation importance, local contributions, metrics
by slice, proxies, an illustrative band, out-of-distribution abstention, the model card and the
override audit. The review found five shapes.

First, two P1s on the model card: the validator in the theory block and in the demo accepted
`use=fraud_label` and `contestability=False`, the two errors its own contract names, and a learner
asked to predict what fails with `use=fraud_label` saw nothing fail. A third P1: the T3-B guided
exercise's starter already printed its expected `PASS`.

Second, code that did not do what its prose said: a permutation-importance block that sorted a
hard-coded dict, a "four-layer card" that printed `causal False` as a literal, a precision of 0.9 on
8 alerts (only k/8 is possible), an AQP of 40 that the text called small, an action printed as a
literal instead of derived from the tag, an unclamped probability band, a z rule called a domain
change by one paragraph and the tail of the same domain by the next, an `assert` that `python -O`
removes, and a portfolio audit that never looked at `model_version`.

Third, warnings with no running counterexample (rule B8): reading the top feature as a fraud
label, publishing only the point, labelling an OOD case. Each block now runs the error and the
correction on the same data.

Fourth, exercises a wrong answer passed: a tampered record, the wrong metric, a gate that ignores
the layers, a build step left broken, `<=` at the min_n border, a decide that never builds the
report, a band of [0.6, 0.7], an OOD gate that ignores z, a card check on `use` alone.

Fifth, vocabulary: OOD, SHAP, LIME, TPR, atributo sensible, association_gap and CP-N3-C used
before they were explained; a Brier example that is false at the course's own prevalence; ten
sentences over 32 words.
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
SECTION = ROOT / "src" / "lib" / "course" / "sections" / "s35-system-design.ts"
BANK = "system-design"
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
const section = mod.section35 ?? mod.default?.section35;
if (!section) throw new Error('section35 not found in ' + Object.keys(mod).join(','));
console.log(JSON.stringify(section));
"""


@lru_cache(maxsize=None)
def s35() -> dict:
    script = DUMP.format(path=str(SECTION))
    done = subprocess.run(["node", "--import", "tsx", "--input-type=module", "-e", script],
                          cwd=ROOT, capture_output=True, text=True, timeout=300)
    if done.returncode != 0:
        raise RuntimeError("could not read S35 through tsx: " + done.stderr[-800:])
    return json.loads(done.stdout)


def block(subtopic: str) -> dict:
    hits = [b for b in s35()["theory"] if b.get("subtopicId") == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one theory block {subtopic!r}, found {len(hits)}")
    return hits[0]


def prose(subtopic: str) -> str:
    b = block(subtopic)
    return " ".join(b["paragraphs"]) + " " + b.get("callout", {}).get("content", "")


def demo(subtopic: str) -> dict:
    hits = [d for d in s35()["iDo"]["steps"] if d["subtopicId"] == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one demo for {subtopic!r}, found {len(hits)}")
    return hits[0]


def exercise(ex_id: str) -> dict:
    hits = [e for e in s35()["weDo"]["steps"] if e.get("id") == ex_id]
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


def learner_text() -> str:
    return " ".join(learner_strings(s35()))


def all_code() -> list[tuple[str, str]]:
    out = [(b.get("subtopicId") or b["heading"], b["code"]["code"]) for b in s35()["theory"] if b.get("code")]
    out += [(d["demoId"], d["code"]["code"]) for d in s35()["iDo"]["steps"]]
    for e in s35()["weDo"]["steps"]:
        out += [(e["id"] + " starter", e["starterCode"]["code"]), (e["id"], e["solutionCode"]["code"])]
    out.append(("youDo", s35()["youDo"]["starterCode"]))
    return out


def run_py(source: str, *flags: str) -> subprocess.CompletedProcess:
    if CONTENT_PY is None:
        raise unittest.SkipTest("needs the pinned content interpreter")
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp) / "snippet.py"
        path.write_text(source, encoding="utf-8")
        return subprocess.run([str(CONTENT_PY), "-I", *flags, str(path)], capture_output=True,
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


def mutated(code: str, edits: tuple[tuple[str, str], ...]) -> str:
    for old, new in edits:
        if code.count(old) != 1:
            raise AssertionError(f"mutation anchor found {code.count(old)} times: {old!r}")
        code = code.replace(old, new)
    return code


def definitions(code: str, stop: str) -> str:
    """The function definitions of a snippet: everything before the line that starts with `stop`."""
    head, sep, _ = code.partition("\n" + stop)
    if not sep:
        raise AssertionError(f"no line starting with {stop!r} in the snippet")
    return head + "\n"


LITERAL_PRINT = re.compile(r'print\(\s*"[a-z_]+",\s*(True|False)\s*\)')


class EveryPinRuns(unittest.TestCase):
    @needs_content_py
    def test_theory_and_demo_code_prints_its_pinned_output(self) -> None:
        # The count is a floor, not a ceiling: it catches a lost example without blocking an added one.
        snippets = [(b.get("subtopicId") or b["heading"], b["code"]) for b in s35()["theory"]
                    if b.get("code") and b["code"]["language"] == "python"]
        snippets += [(d["demoId"], d["code"]) for d in s35()["iDo"]["steps"]]
        self.assertGreaterEqual(len(snippets), 16, f"a theory or demo example was lost: {[n for n, _ in snippets]}")
        for name, code in snippets:
            with self.subTest(name):
                self.assertEqual(stdout_of(code["code"]), code["output"].rstrip("\n"),
                                 f"{name}: the code no longer prints its pinned output; re-run it and re-pin")

    @needs_content_py
    def test_every_solution_hits_its_pin_and_no_starter_does(self) -> None:
        """WEDO-16.1 (P1): the T3-B guided starter printed the expected PASS untouched."""
        for e in s35()["weDo"]["steps"]:
            with self.subTest(e["id"]):
                pin = e["solutionCode"]["output"].rstrip("\n")
                self.assertEqual(stdout_of(e["solutionCode"]["code"]), pin, f"{e['id']}: the solution misses its pin")
                done = run_py(e["starterCode"]["code"])
                self.assertTrue(done.returncode != 0 or done.stdout.rstrip("\n") != pin,
                                f"{e['id']}: the starter already prints the expected output {pin!r}")

    def test_no_code_prints_a_literal_boolean(self) -> None:
        """IDO-01.1, THEORY-04.2, IDO-02.1, IDO-04.1: `print("ok", True)` and `print("causal", False)`
        printed a constant the code never computed."""
        for name, code in all_code():
            with self.subTest(name):
                self.assertNotRegex(code, LITERAL_PRINT, f"{name}: prints a literal boolean; print a computed value")
        # Negative control: the old demo endings match the pattern.
        for old in ('print("ok", True)', 'print("causal", False)', 'print("auto_fraud", False)'):
            self.assertRegex(old, LITERAL_PRINT, "the pattern no longer matches the old literal prints")


class TheCardRejectsWhatItsContractNames(unittest.TestCase):
    """THEORY-09.1 and IDO-07.1 (P1): `card_ok` accepted use=fraud_label and contestability=False."""

    CARD = {"use": "queue_rank", "out_of_scope": ["fraud_label"], "owner": "risk_ops", "contestability": True}
    PROBES = (("valid", {}, True), ("use=fraud_label", {"use": "fraud_label"}, False),
              ("contestability=False", {"contestability": False}, False),
              ("empty scope", {"out_of_scope": []}, False))

    def verdicts(self, defs: str) -> dict[str, str]:
        lines = [f"print({name!r}, card_ok({{**{self.CARD!r}, **{change!r}}}))" for name, change, _ in self.PROBES]
        out = stdout_of(defs + "\n".join(lines) + "\n").splitlines()
        return dict(line.rsplit(" ", 1) for line in out)

    @needs_content_py
    def test_theory_and_demo_reject_the_named_errors(self) -> None:
        sources = {"theory": block("S35-T4-A")["code"]["code"], "demo": demo("S35-T4-A")["code"]["code"]}
        for where, code in sources.items():
            got = self.verdicts(definitions(code, "card = {"))
            for name, _, want in self.PROBES:
                with self.subTest(where=where, probe=name):
                    self.assertEqual(got[name], str(want), f"{where} card_ok({name}) should be {want}")

    @needs_content_py
    def test_the_old_validator_accepted_them(self) -> None:
        """Negative control: the validator before this round."""
        old = ('def card_ok(card):\n    need = {"use", "out_of_scope", "owner", "contestability"}\n'
               '    return need.issubset(card) and "fraud_label" in card.get("out_of_scope", [])\n')
        got = self.verdicts(old)
        self.assertEqual((got["use=fraud_label"], got["contestability=False"]), ("True", "True"),
                         "the negative control no longer reproduces the old defect")

    def test_the_demo_shows_what_fails(self) -> None:
        self.assertIn("use=fraud_label False", demo("S35-T4-A")["code"]["output"],
                      "the demo must print what card_ok says about use=fraud_label")


class TheCodeDoesWhatTheProseSays(unittest.TestCase):
    @needs_content_py
    def test_permutation_importance_is_computed_by_shuffling(self) -> None:
        """HEADER-01.2, THEORY-03.1: the block sorted a hard-coded dict of drops."""
        code = block("S35-T1-A")["code"]["code"]
        pinned = block("S35-T1-A")["code"]["output"]
        self.assertIn("drops {'shared_phone': 0.3, 'amount_7d': 0.01, 'region': 0.0}", pinned,
                      "the T1-A block must print the drops it computes")
        no_shuffle = mutated(code, (("        rng.shuffle(column)  # baraja solo esta columna entre los casos\n", ""),))
        self.assertIn("drops {'shared_phone': 0.0, 'amount_7d': 0.0, 'region': 0.0}", stdout_of(no_shuffle),
                      "without the shuffle every drop must be 0.0; the drops are not computed from the shuffle")
        self.assertIn("barajas los valores", " ".join(s35()["learningOutcomes"][0]["text"].split()) + prose("S35-T1-A"),
                      "the prose must say what is shuffled")

    def test_warnings_run_their_counterexample(self) -> None:
        """THEORY-03.3, THEORY-07.4, THEORY-08.4 (rule B8)."""
        for sub in ("S35-T1-A", "S35-T3-A", "S35-T3-B"):
            code = block(sub)["code"]
            with self.subTest(sub):
                self.assertIn("# Error", code["code"], f"{sub}: no # Error half")
                self.assertIn("# Corrección", code["code"], f"{sub}: no # Corrección half")
                self.assertIn("\nerror:", "\n" + code["output"], f"{sub}: the error half prints nothing")

    @needs_content_py
    def test_the_local_card_holds_causal_inside_the_model_layer(self) -> None:
        """THEORY-04.2, IDO-02.1."""
        for name, code in (("theory", block("S35-T1-B")["code"]), ("demo", demo("S35-T1-B")["code"])):
            with self.subTest(name):
                out = stdout_of(code["code"])
                self.assertIn("capas ['evidence', 'model', 'uncertainty', 'human']", out, f"{name}: four layers")
                self.assertRegex(out, r"model \{.*'causal': False\}", f"{name}: causal must live in the model layer")

    def test_precision_on_a_slice_is_a_possible_fraction(self) -> None:
        """THEORY-05.1, IDO-03.1: 0.9 on n=8 is impossible; only k/8 is. The We Do had 0.95 on n=5."""
        out = block("S35-T2-A")["code"]["output"] + "\n" + demo("S35-T2-A")["code"]["output"]
        pairs = re.findall(r"AQP (?:n )?(\d+) (?:precision )?([0-9.]+)", out)
        self.assertTrue(pairs, "no AQP n and precision printed")
        for n, p in pairs:
            self.assertAlmostEqual(float(p) * int(n), round(float(p) * int(n)), 9,
                                   f"precision {p} on n={n} is not k/{n}")
        self.assertNotIn("0.9 en AQP", learner_text(), "the impossible 0.9 on n=8 is back")
        # The same root cause in the We Do fixtures: n=5 with a precision of 0.95 (only k/5 is possible).
        for ex_id in ("S35-T2-A-E2", "S35-T2-A-E3"):
            code = exercise(ex_id)["solutionCode"]["code"]
            found = re.findall(r"""['"](?:slice_)?n['"]: (\d+),\s*['"]precision['"]: ([0-9.]+)""", code)
            with self.subTest(ex_id):
                self.assertTrue(found, f"{ex_id}: no (n, precision) fixture found")
                for n, p in found:
                    self.assertAlmostEqual(float(p) * int(n), round(float(p) * int(n)), 9,
                                           f"{ex_id}: precision {p} on n={n} is not k/{n}")
        # Negative control: the old value is not a fraction of 8.
        self.assertNotAlmostEqual(0.9 * 8, round(0.9 * 8), 9)

    @needs_content_py
    def test_the_proxy_action_is_derived_from_the_tag(self) -> None:
        """THEORY-06.1, IDO-04.1: the action was a printed literal and AQP was 40 in one block, 8 in another."""
        code = block("S35-T2-B")["code"]["code"]
        self.assertIn('n_by_group = {"LIM": 100, "AQP": 8}', code, "the T2-B fixture must use T2-A's AQP n=8")
        strict = mutated(code, (("def tag_from_evidence(ev, min_gap=0.15):", "def tag_from_evidence(ev, min_gap=0.5):"),))
        self.assertIn("action {}", stdout_of(strict), "with no high tag there must be no review action")
        for name, dm in (("demo", demo("S35-T2-B")["code"]["code"]),):
            with self.subTest(name):
                self.assertNotIn('print("action", "review")', dm, "the demo prints the action as a literal")
        self.assertIn("su acción pasa a `review`", prose("S35-T2-B"), "the prose must say review, not removal")

    @needs_content_py
    def test_the_band_stays_a_probability(self) -> None:
        """THEORY-07.3, IDO-05.1: p=0.95, q=0.1 ended at 1.05."""
        for name, code in (("theory", block("S35-T3-A")["code"]["code"]), ("demo", demo("S35-T3-A")["code"]["code"])):
            defs = definitions(code, "# Error") if name == "theory" else definitions(code, "lo, hi")
            probe = ("b = score_interval(0.95, 0.1)\nlo, hi = (b['lo'], b['hi']) if isinstance(b, dict) else b[:2]\n"
                     "print(lo, hi)\n")
            with self.subTest(name):
                self.assertEqual(stdout_of(defs + probe), "0.85 1.0", f"{name}: the band must be clamped to [0, 1]")
        old = "def score_interval(p, q):\n    return round(p - q, 2), round(p + q, 2)\nprint(*score_interval(0.95, 0.1))\n"
        self.assertEqual(stdout_of(old), "0.85 1.05", "negative control: the old band left [0, 1]")

    def test_brier_and_conformal_claims_are_true(self) -> None:
        """THEORY-07.1, THEORY-07.2."""
        p = " ".join(prose("S35-T3-A").split())
        self.assertNotIn("perfectamente calibrado que siempre dice 0.5 tiene mal Brier", p)
        self.assertIn("su Brier es p(1−p)", p, "the prevalence example must state its Brier")
        self.assertNotIn("decir «ninguna» es precisamente la abstención", p)
        self.assertIn("Traer las dos es la forma conformal de decir «no sé»", p)
        # The arithmetic the prose states: a constant prediction at the prevalence has Brier p(1-p),
        # and a constant 0.5 at a 2 % prevalence is not calibrated (its mean is not the frequency).
        prevalence = 0.02
        brier = prevalence * (1 - prevalence) ** 2 + (1 - prevalence) * prevalence ** 2
        self.assertAlmostEqual(brier, prevalence * (1 - prevalence), 12)
        self.assertNotAlmostEqual(0.5, prevalence, 2, "negative control: 0.5 is calibrated only at a 50 % prevalence")

    @needs_content_py
    def test_ood_has_one_meaning_and_both_signals_run(self) -> None:
        """THEORY-08.1, IDO-06.1: an extreme z was the same domain in one paragraph and OOD in the code."""
        self.assertNotIn("un z-score extremo sigue siendo el mismo dominio", prose("S35-T3-B"))
        out = block("S35-T3-B")["code"]["output"]
        self.assertIn("signal out_of_range action abstain reason ood", out)
        self.assertIn("signal new_channel action abstain reason ood", out)
        # Negative control: the old z rule does not see a new channel with ordinary z values.
        old = "def is_ood(zs, thr=3):\n    return max(abs(x) for x in zs) > thr\nprint(is_ood([0.4, 1.1, 0.2]))\n"
        self.assertEqual(stdout_of(old), "False")

    @needs_content_py
    def test_the_train_guard_survives_python_O(self) -> None:
        """THEORY-08.3: `assert reference_split == "train"` disappears under python -O."""
        for name, code in (("theory", block("S35-T3-B")["code"]["code"]), ("demo", demo("S35-T3-B")["code"]["code"])):
            with self.subTest(name):
                self.assertNotIn("assert reference_split", code, f"{name} still guards with assert")
                fn = re.search(r"def (\w+)\(zs", code).group(1)
                args = "[1], 'app', {'app'}, " if fn == "ood_signal" else "[1], "
                done = run_py(code + f"\n{fn}({args}reference_split='test')\n", "-O")
                self.assertIn("ValueError", done.stderr, f"{name}: under -O the test-split guard did not fire")
        old = 'def f(s):\n    assert s == "train"\n    return 1\nprint(f("test"))\n'
        self.assertEqual(run_py(old, "-O").stdout.strip(), "1", "negative control: -O removes the assert")

    @needs_content_py
    def test_the_portfolio_audit_checks_model_version_and_retirement(self) -> None:
        """THEORY-10.1, THEORY-10.2, IDO-08.1."""
        self.assertIn("portfolio_sin_model_version False", block("S35-T4-B")["code"]["output"])
        self.assertIn("retiro True sin_drift_flag False", block("S35-T4-B")["code"]["output"])
        dm = demo("S35-T4-B")["code"]["code"]
        self.assertIn('"model_version": "ranker-v3.2"', dm, "the demo event must carry model_version")
        probe = definitions(dm, "event = {") + (
            "print(audit_event({'case': 'c', 'human': 'h', 'by': 'b', 'ts': 't', 'reason': 'r'}, portfolio=True))\n")
        self.assertEqual(stdout_of(probe), "False", "the portfolio audit passes an event without model_version")
        old = ('def audit_event(event, require_ts=False):\n    ok = all(k in event for k in ("case", "human", "by"))\n'
               '    return ok and (not require_ts or bool(event.get("ts")))\n'
               "print(audit_event({'case': 'c', 'human': 'h', 'by': 'b', 'ts': 't'}, require_ts=True))\n")
        self.assertEqual(stdout_of(old), "True", "negative control: the old check certified the incomplete event")


#: (exercise, base, edits): the usual wrong answer, planted in the solution (or the starter); the pin
#: must catch it. Each row is a finding's reproduction.
MUTATIONS = [
    ("S35-T1-A-E1", "solutionCode", (('    "means_fraud": False,\n}', '    "means_fraud": True,\n}'),
                                     ('record["means_fraud"] is False', 'record["means_fraud"] is True'))),
    ("S35-T1-A-E2", "solutionCode", (('        and record["metric"] == "precision_at_k"\n', ""),)),
    ("S35-T1-B-E1", "starterCode", (('record["causal"] is True', 'record["causal"] is False'),)),
    ("S35-T1-B-E2", "solutionCode", ((' and set(record["layers"]) == {"evidence", "model", "uncertainty", "human"}', ""),)),
    ("S35-T1-B-E3", "solutionCode", (
        ('    return {\n        "evidence": raw["evidence"],\n', '    return {\n'),
        ('        "uncertainty": raw.get("uncertainty", {"interval": None, "ood": False}),\n'
         '        "human": {"decision": raw.get("decision"), "by": raw.get("by")},\n', ""),
        ("if ficha is None or not NEED.issubset(ficha.keys()):", "if ficha is None:"))),
    ("S35-T2-A-E1", "solutionCode", (('"low_n" if n < min_n', '"low_n" if n <= min_n'),)),
    ("S35-T2-A-E3", "solutionCode", (('        "flag": "low_n" if n < min_n else "ok_n",\n', ""),
                                     ('rep["flag"] == "low_n"', 'raw["n"] < raw.get("min_n", 30)'),
                                     ('rep["flag"] == "ok_n"', 'raw["n"] >= raw.get("min_n", 30)'))),
    ("S35-T2-B-E1", "starterCode", (('if v == "low"]', 'if v == "high"]'),)),
    ("S35-T2-B-E3", "solutionCode", (('        "high_risk": [k for k, v in feats.items() if v == "high"],\n', ""),
                                     ('audit.get("high_risk") and ', ""))),
    ("S35-T2-B-E3", "solutionCode", (('        "means_fraud": False,\n', '        "means_fraud": True,\n'),
                                     ('audit.get("means_fraud") is True or ', ""))),
    ("S35-T3-A-E1", "solutionCode", (("lo, hi = round(p - q, 2), round(p + q, 2)", "lo, hi = round(p, 2), round(p + q, 2)"),
                                     ('    and band["lo"] == 0.5\n', ""))),
    ("S35-T3-B-E2", "solutionCode", (('    ood = max(abs(z) for z in record["zs"]) > record["threshold"]\n'
                                      '    expected = "abstain" if ood else "score"\n'
                                      '    return "PASS" if record["action"] == expected else "REJECT_AUTO_LABEL"',
                                      '    return "PASS" if record["action"] == "abstain" else "REJECT_AUTO_LABEL"'),)),
    ("S35-T3-B-E3", "solutionCode", (('        "reason": "ood" if ood else None,\n', '        "reason": None,\n'),)),
    ("S35-T4-A-E1", "solutionCode", (('        and "fraud_label" in card.get("out_of_scope", [])\n'
                                      '        and card.get("contestability") is True\n', ""),)),
    ("S35-T4-A-E2", "solutionCode", (('record["use"] == "queue_rank" and "fraud_label" in record["out_of_scope"] '
                                      'and record["contestability"] is True', 'record["use"] == "queue_rank"'),)),
    ("S35-T4-A-E3", "solutionCode", (('        and "fraud_label" in card.get("out_of_scope", [])\n', ""),)),
]


class ExercisesCatchTheUsualMistake(unittest.TestCase):
    """WEDO-01.1 to 21.1: a wrong answer printed the expected output."""

    @needs_content_py
    def test_each_planted_mistake_changes_the_output(self) -> None:
        for ex_id, base, edits in MUTATIONS:
            e = exercise(ex_id)
            code, pin = e[base]["code"], e["solutionCode"]["output"]
            with self.subTest(ex_id, base=base, first=edits[0][0][:40]):
                self.assertEqual(escaped(code, pin, mutated(code, edits)), "",
                    f"{ex_id}: the planted mistake still prints the pinned output, so the exercise does not detect it. "
                    "Next step: make the fixture or the printed line reach the branch the mistake changes.")

    @needs_content_py
    def test_the_planted_mistakes_passed_the_old_exercises(self) -> None:
        """Negative control: on the exercises before this round, the same mistakes went unseen."""
        old_cases = [
            # WEDO-16: the untouched starter printed the pin.
            ('ood = max(abs(z) for z in [1.0, 2.0, 3.5]) > 3.0\naction = "auto_fraud"\n'
             'print("S35-T3-B", "PASS" if ood and action == "auto_fraud" else "REJECT_AUTO_LABEL")\n', "S35-T3-B PASS"),
            # WEDO-19: a check of use alone, on the one valid card.
            ('card = {"use": "queue_rank", "out_of_scope": ["fraud_label"], "contestability": True}\n'
             'print("S35-T4-A", "PASS" if card["use"] == "queue_rank" else "REJECT_SCOPE_BREACH")\n', "S35-T4-A PASS"),
            # WEDO-13: a band of [0.6, 0.7] under the old starter contract.
            ('lo, hi = 0.6, 0.7\nprint("S35-T3-A", "PASS" if hi > lo else "REJECT_POINT_ONLY")\n', "S35-T3-A PASS"),
            # WEDO-07: `<=` at the border, with only n=100 tested.
            ('print("S35-T2-A", "PASS" if not (100 <= 30) else "REJECT_LOW_N_CLAIM")\n', "S35-T2-A PASS"),
        ]
        for code, pin in old_cases:
            self.assertEqual(stdout_of(code), pin, "a negative control no longer reproduces the old pass")

    @needs_content_py
    def test_the_guided_ood_starter_says_reject(self) -> None:
        """WEDO-16.1 (P1), stated directly: the starter prints REJECT_AUTO_LABEL until the action is fixed."""
        self.assertEqual(stdout_of(exercise("S35-T3-B-E1")["starterCode"]["code"]), "S35-T3-B REJECT_AUTO_LABEL")


#: A full repair of the You Do starter, and the wrong one the review planted (reason left None, band
#: asymmetric). The first must print portfolio_ready True; the second must not.
YOUDO_FIX = '''
def fill_local_contrib(case, feats):
    case["model"]["contrib"] = {k: round(v * w, 3) for k, (v, w) in feats.items()}
    case["model"]["means_fraud"] = False
    case["model"]["causal"] = False
    return case

def fill_uncertainty(case, p, q, zs, thr=3.0):
    ood = max(abs(z) for z in zs) > thr
    case["uncertainty"].update(interval=(round(p - q, 2), round(p + q, 2)), ood=ood,
                               reason="ood" if ood else None, action="abstain" if ood else "score")
    return case

def fill_card_and_audit(case, owner="risk_ops"):
    case["card"] = {"use": "queue_rank", "out_of_scope": ["fraud_label"], "contestability": True, "owner": owner}
    case["human"] = {"decision": "override_skip", "by": "analyst_7"}
    return case
'''
YOUDO_WRONG = YOUDO_FIX.replace('reason="ood" if ood else None', "reason=None").replace(
    "(round(p - q, 2), round(p + q, 2))", "(p, round(p + q, 2))")


def youdo_with(fills: str) -> str:
    starter = s35()["youDo"]["starterCode"]
    head, sep, main = starter.partition('if __name__ == "__main__":')
    if not sep:
        raise AssertionError("the You Do starter has no __main__ block")
    return head + fills + sep + main


class TheYouDoCanBeDone(unittest.TestCase):
    @needs_content_py
    def test_a_full_repair_is_ready_and_the_planted_one_is_not(self) -> None:
        """YOUDO-01.2: reason=None and an asymmetric band printed portfolio_ready True."""
        self.assertEqual(stdout_of(youdo_with(YOUDO_FIX)).splitlines()[-1], "portfolio_ready True")
        self.assertEqual(stdout_of(youdo_with(YOUDO_WRONG)).splitlines()[-1], "portfolio_ready False",
                         "a repair that leaves reason=None and an asymmetric band must not be ready")
        self.assertEqual(stdout_of(s35()["youDo"]["starterCode"]).splitlines()[-1], "portfolio_ready False")

    def test_the_old_uncertainty_check_accepted_the_planted_repair(self) -> None:
        """Negative control: the old ok_unc expression on the planted repair's values."""
        lo, hi, ood, action = 0.6, 0.7, True, "abstain"
        self.assertTrue(hi > lo and ood is True and action == "abstain",
                        "negative control: the old ok_unc no longer accepts reason=None with a band of (0.6, 0.7)")

    def test_the_card_and_audit_are_graded(self) -> None:
        """YOUDO-01.1: the card and the audit were required but scored only as a bonus."""
        rubric = s35()["youDo"]["rubric"]
        weights = [int(r["weight"].rstrip("%")) for r in rubric if r["weight"].endswith("%")]
        self.assertEqual(sum(weights), 100, f"rubric weights sum to {sum(weights)}")
        card = [r for r in rubric if r["criterion"].startswith("Model card con out_of_scope")]
        self.assertEqual([r["weight"] for r in card], ["10%"], "the card and audit criterion must carry a weight")
        self.assertIn("estas comprobaciones deben imprimir True", s35()["youDo"]["starterCode"])


class LearnerFacingText(unittest.TestCase):
    def test_outcomes_name_skills_not_identifiers(self) -> None:
        """HEADER-01.1: outcomes written in identifiers (means_fraud=False, value×weight, p±q, case/human/by)."""
        for o in s35()["learningOutcomes"]:
            with self.subTest(o["text"][:40]):
                self.assertNotRegex(o["text"], r"[=×±|]|\w/\w", "an outcome is written in code identifiers")
        self.assertIn("fuera de distribución (OOD, out-of-distribution", s35()["learningOutcomes"][5]["text"])
        # Negative control: the old outcomes match the pattern.
        self.assertRegex("Construir explicación local value×weight y ficha de 4 capas con causal=False", r"[=×±|]")

    def test_terms_are_glossed_where_they_first_appear(self) -> None:
        """THEORY-01.1, 01.2, 04.1, 05.2, 06.2, 06.3, YOUDO-01.3."""
        first = " ".join(s35()["theory"][0]["paragraphs"]) + s35()["theory"][0]["callout"]["content"]
        self.assertIn("Un **atributo sensible** es un dato de la persona", first)
        self.assertIn("CP-N3-C, el proyecto integrador «Triaje responsable de casos", first)
        self.assertNotIn("Gate", s35()["theory"][0]["callout"]["title"])
        local = prose("S35-T1-B")
        self.assertIn("SHapley Additive exPlanations", local)
        self.assertIn("**LIME** (Local Interpretable Model-agnostic Explanations)", local)
        self.assertNotIn("log-odds", local)
        self.assertIn("*TPR gap*: la diferencia de tasa de verdaderos positivos, que es el recall de S34", prose("S35-T2-A"))
        self.assertIn("(0.31 son 31 puntos porcentuales)", prose("S35-T2-B"))
        self.assertIn("CP-N3-C, el proyecto integrador", s35()["youDo"]["context"])

    def test_removed_words_stay_out(self) -> None:
        """THEORY-03.2, 04.4, 05.2, 05.3, 08.2, 09.3, IDO-03.2: vague authority, English, wrong claims."""
        gone = ("FairML", "fairness group-aware", "precision@slice", "al feature dominante", "paridad a favor",
                "gritar paridad", "Lo que cambia no es la estructura", "; el caso puede **apelar**",
                "drops ya medidos** para enfocarte", "**Cierre.**", "precision 0.9")
        text = learner_text()
        for word in gone:
            with self.subTest(word):
                self.assertNotIn(word, text)

    def test_the_prose_states_what_the_code_checks(self) -> None:
        """THEORY-02.1, 04.3, 09.2, 10.3."""
        self.assertIn("**Códigos de política.**", " ".join(s35()["theory"][1]["paragraphs"]))
        caption = block("S35-T1-B")["figure"]["caption"]
        self.assertNotIn("distribución", caption, "the figure caption talks about OOD, which T3-B teaches")
        self.assertIn("El validador de este lab revisa solo uso, alcance, dueño y contestabilidad", prose("S35-T4-A"))
        self.assertIn("`human` guarda la acción humana", prose("S35-T4-B"))

    def test_no_sentence_is_over_32_words(self) -> None:
        """D1: ten sentences over 32 words, among them IDO-01.2, IDO-04.2, IDO-07.2 and THEORY-08.2."""
        long = []
        for s in learner_strings(s35()):
            long += [p for p in re.split(r"(?<=[.!?])\s+|\n+", s) if len(p.split()) > 32]
        self.assertEqual(long, [], "sentences over 32 words (D1): " + " | ".join(x[:80] for x in long))


class TheExamTeachesWhatTheSectionDoes(unittest.TestCase):
    CONCEPTS = ["coefs-perm-importance", "local-corr-limits", "cohorts-slice-metrics", "proxies-sample-harm",
                "cal-intervals-conformal", "ood-abstention", "model-card-contestability",
                "approve-override-appeal-retire"]

    def test_the_bank_keeps_its_shape_and_concepts(self) -> None:
        bank = exam_bank.bank_for(BANK)
        self.assertEqual(len(bank), 24, "the bank must keep 24 questions")
        self.assertEqual([q["concept"] for q in bank], [c for c in self.CONCEPTS for _ in range(3)])

    def test_the_key_is_not_the_longest_option(self) -> None:
        """EXAM-02 to EXAM-24 (length cue): the key was strictly longest on 22 of 24."""
        longest = 0
        for q in exam_bank.bank_for(BANK):
            lens = [len(o) for o in q["options"]]
            key = lens[q["correctIndex"]]
            longest += all(key > n for i, n in enumerate(lens) if i != q["correctIndex"])
        self.assertLessEqual(longest, 6, f"the key is strictly the longest option in {longest} of 24")

    def test_the_reviewed_wording_is_gone(self) -> None:
        """EXAM-08.2 (fishing), EXAM-11.1 (intervals untaught), EXAM-14.2, EXAM-18.2 (density), EXAM-22.2."""
        blob = json.dumps(exam_bank.bank_for(BANK), ensure_ascii=False)
        for word in ("fishing", "densidades", "scores de novedad", "alza la acción", "finita-sample"):
            with self.subTest(word):
                self.assertNotIn(word, blob)
        self.assertIn("intervalo de confianza (S18) es ancho", prose("S35-T2-A"),
                      "the exam keys an interval on n=8; the section must teach it")
        conformal = [q for q in exam_bank.bank_for(BANK) if q["question"].startswith("La predicción conformal")]
        self.assertIn("intercambiables", conformal[0]["explanation"])

    def test_no_item_repeats_a_self_check_stem(self) -> None:
        stems = {q["question"] for q in s35()["selfCheck"]["questions"]}
        for q in exam_bank.bank_for(BANK):
            with self.subTest(q["question"][:40]):
                self.assertNotIn(q["question"], stems)


if __name__ == "__main__":
    unittest.main()
