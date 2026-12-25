'''Proposal 16, S39 (responsible ML case triage, end of level 3): the P1, P2 and P3 findings of the review.

S39 joins what S27 to S38 teach into one triage: intake, entity resolution, graph, features, score and a
human queue, with an evidence packet, an audit log, cards and an external review. The file name and the
bank slug (`integrator-phase2`) are historical. The review found five shapes.

First, P1s. The starter of S39-T2-A-E1 printed `S39-T2-A PASS`, the solution's output. The You Do
starter already "passed": it wrote performance numbers nobody measured into the model card, declared a
regression that never ran, had nothing left to do, and deleted whatever folder it was given.

Second, exercises a half-fixed answer passed: one happy fixture for eight predicates, the same token for
two causes (`REJECT_STAGE_ORDER` for a policy breach, `REJECT_NO_AUDIT` for leakage), a boundary-free table.

Third, contradictions: four "layers" that were not S35's four, `packet_ok` rejecting a score of 0.0, an
override counted when the person confirmed the automatic action, 2.1.0 and 3.0.0 labelled major and minor,
an audit event without author, reason or time, `CP-N3-C` listed as something the learner receives, CF-3
never defined, a figure of five stages for a flow of six.

Fourth, code that printed literals (`label_space`, `score_alone_ok`, `audit True`) as if they were results.

Fifth, the exam bank: joke distractors, the key longest in nearly every item and at index 1 in 17 of 24.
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
SECTION = ROOT / "src" / "lib" / "course" / "sections" / "s39-integrator-phase2.ts"
FLOWS = ROOT / "src" / "components" / "course" / "figures" / "data" / "flows.ts"
sys.path.insert(0, str(ROOT / "scripts"))

import exam_bank  # noqa: E402

VENV_PY = ROOT / ".venv-content/bin/python"
if VENV_PY.exists():
    CONTENT_PY: Path | None = VENV_PY
elif os.environ.get("PYARCANA_PINNED_CONTENT_ENV") == "1":
    CONTENT_PY = Path(sys.executable)
else:
    CONTENT_PY = None
#: The pins are the 3.12 output the runtime audit checks, so the snippets run under that interpreter only.
needs_content_py = unittest.skipUnless(
    CONTENT_PY, "needs the pinned content interpreter (Python 3.12, the interpreter the pins were taken with)")

#: A dynamic import, read from the named export or from `default`: see docs/agents/lessons.md (Node 20).
DUMP = """
const mod = await import({path!r});
const section = mod.section39 ?? mod.default?.section39;
if (!section) throw new Error('section39 not found in ' + Object.keys(mod).join(','));
console.log(JSON.stringify(section));
"""


@lru_cache(maxsize=None)
def s39() -> dict:
    script = DUMP.format(path=str(SECTION))
    done = subprocess.run(["node", "--import", "tsx", "--input-type=module", "-e", script],
                          cwd=ROOT, capture_output=True, text=True, timeout=300)
    if done.returncode != 0:
        raise RuntimeError("could not read S39 through tsx: " + done.stderr[-800:])
    return json.loads(done.stdout)


def one(items: list[dict], key: str, value: str) -> dict:
    hits = [x for x in items if x.get(key) == value]
    if len(hits) != 1:
        raise AssertionError(f"expected one item with {key}={value!r}, found {len(hits)}")
    return hits[0]


def block(subtopic: str) -> dict:
    return one(s39()["theory"], "subtopicId", subtopic)


def prose(subtopic: str) -> str:
    b = block(subtopic)
    return " ".join(b["paragraphs"]) + " " + b.get("callout", {}).get("content", "")


def demo(subtopic: str) -> dict:
    return one(s39()["iDo"]["steps"], "subtopicId", subtopic)


def exercise(ex_id: str) -> dict:
    return one(s39()["weDo"]["steps"], "id", ex_id)


def learner_strings(node, key: str = "") -> list[str]:
    """Prose a learner reads: every string except code, pinned output and URLs."""
    if key in ("code", "starterCode", "solutionCode", "output", "url"):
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
        return subprocess.run([str(CONTENT_PY), "-I", str(path)], capture_output=True,
                              text=True, timeout=180, encoding="utf-8", cwd=tmp)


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
    """Empty when the planted mistake shows (the run fails or the output differs from the pin).

    Otherwise it is what the mutant printed, so a failure says which behaviour survived."""
    done = run_py(mutated_code)
    if done.returncode != 0 or done.stdout.rstrip("\n") != pinned.rstrip("\n"):
        return ""
    return "exit 0 and the pinned output:\n" + done.stdout[-400:]


class EveryPinRuns(unittest.TestCase):
    @needs_content_py
    def test_theory_and_demo_code_prints_its_pinned_output(self) -> None:
        snippets = [(b.get("subtopicId") or b["heading"], b["code"]) for b in s39()["theory"] if b.get("code")]
        snippets += [(d["demoId"], d["code"]) for d in s39()["iDo"]["steps"]]
        # A floor, not a ceiling: it catches a lost example without blocking an added one.
        self.assertGreaterEqual(len(snippets), 17, f"a theory or demo example was lost: {[n for n, _ in snippets]}")
        for name, code in snippets:
            with self.subTest(name):
                self.assertEqual(stdout_of(code["code"]), code["output"].rstrip("\n"), f"{name} no longer prints its pin")

    @needs_content_py
    def test_every_solution_hits_its_pin_and_no_starter_does(self) -> None:
        """P1: the untouched starter of S39-T2-A-E1 printed `S39-T2-A PASS`, like its solution."""
        steps = s39()["weDo"]["steps"]
        self.assertEqual(len(steps), 24, "the section keeps its 24 exercises")
        for e in steps:
            with self.subTest(e["id"]):
                pin = e["solutionCode"]["output"].rstrip("\n")
                self.assertEqual(stdout_of(e["solutionCode"]["code"]), pin, f"{e['id']} solution misses its pin")
                done = run_py(e["starterCode"]["code"])
                self.assertEqual(done.returncode, 0, f"{e['id']}: the starter must run: {done.stderr[-300:]}")
                self.assertNotEqual(done.stdout.rstrip("\n"), pin, f"{e['id']}: the starter prints the expected output")


#: (exercise, old, new): a half-fixed or usual wrong answer, planted in the solution. The pin must catch it.
MUTATIONS = [
    ("S39-T1-A-E1", "\n        and record[\"auto_fraud\"] is False", ""),
    ("S39-T1-A-E1", "\n        and record[\"label_space\"] == \"needs_review\"", ""),
    ("S39-T1-A-E2", ' or record["auto_fraud"]', ""),
    ("S39-T1-A-E2", 'return "REJECT_POLICY"', 'return "REJECT_STAGE_ORDER"'),
    ("S39-T1-A-E3", '    if record["er_claims_parentesco"]:\n        return "REJECT_ER_SCOPE"\n', ""),
    ("S39-T1-A-E3", 'record["label_space"] != "needs_review" or ', ""),
    ("S39-T1-B-E1", 'not record["breaking"] or record["bump"] == "major"', 'record["bump"] == "major"'),
    ("S39-T1-B-E1", ' and bool(record["owner"])', ""),
    ("S39-T1-B-E2", '    if not record["owner"]:\n        return "MISSING:owner"\n', ""),
    ("S39-T1-B-E2", 'record["breaking"] and record["bump"]', 'record["bump"]'),
    ("S39-T1-B-E3", '    return "CONTINUE"\n', '        return "CONTINUE"\n'),
    ("S39-T2-A-E1", 'packet.get(k) not in (None, "", [])', "bool(packet.get(k))"),
    ("S39-T2-A-E1", '"evidence", "graph_path")\n', '"evidence")\n'),
    ("S39-T2-A-E2", ' or not packet["graph_path"]', ""),
    ("S39-T2-A-E3", "sum(packet.get(k) not in (None, []) for k in LAYERS)", "4"),
    ("S39-T2-A-E3", '    if "human" not in packet:\n        return "REQUEST_HUMAN_SLOT", n_layers\n', ""),
    ("S39-T2-A-E3", 'if "uncertainty" not in packet:\n        return "REQUEST_UNCERTAINTY", n_layers\n    ', ""),
    ("S39-T2-B-E1", "return final, final != auto", "return final, human is not None"),
    ("S39-T2-B-E2", 'if second == record["reviewer"]:', "if False:"),
    ("S39-T2-B-E3", ' and event["reason"]', ""),
    ("S39-T2-B-E3", 'return "REJECT_LEAKAGE"', 'return "REJECT_NO_AUDIT"'),
    ("S39-T3-A-E1", ' not c["secrets_in_repo"],', ""),
    ("S39-T3-A-E2", '"PASS" if all(c[k] for k in controls) else "REJECT_RELEASE"', '"PASS"'),
    ("S39-T3-A-E3", "max(rates, key=rates.get)", "next(iter(rates))"),
    ("S39-T3-B-E1", 'return "abstain_more"', 'return "human_only"'),
    ("S39-T3-B-E2", "    if incident:\n        return \"human_only\"\n    if drift_high:\n        return \"abstain_more\"\n",
     "    if drift_high:\n        return \"abstain_more\"\n    if incident:\n        return \"human_only\"\n"),
    ("S39-T3-B-E3", ' and ops["prev_thr_id"]', ""),
    ("S39-T4-A-E1", "ESENCIALES <= set(acceptance)", '"no_auto_fraud_label" in acceptance'),
    ("S39-T4-A-E1", "ESENCIALES <= set(acceptance)", '{"no_auto_fraud_label", "audit_log"} <= set(acceptance)'),
    ("S39-T4-A-E2", 'regression_status(notes["regression_log"]) != "pass"', 'not notes["regression_log"]'),
    ("S39-T4-A-E2", ' or notes["cf3_review"] != "external"', ""),
    ("S39-T4-A-E3", "if covered == CANON:", "if len(paths) == 3:"),
    ("S39-T4-B-E1", '{"model", "data", "system"} <= set(cards)', "len(cards) >= 3"),
    ("S39-T4-B-E1", '{"model", "data", "system"} <= set(cards)', '{"model", "data", "system"} == set(cards)'),
    ("S39-T4-B-E2", 'KEYS <= payload["value"].keys()', '"override_rate" in payload["value"]'),
    ("S39-T4-B-E2", 'KEYS <= payload["value"].keys()', 'all(payload["value"].get(k) for k in KEYS)'),
    ("S39-T4-B-E3", '    if not pm["actions"]:\n        return "REQUEST_ACTIONS", False\n', ""),
]


class ExercisesCatchTheUsualMistake(unittest.TestCase):
    @needs_content_py
    def test_each_planted_mistake_changes_the_output(self) -> None:
        self.assertEqual(len({ex for ex, _, _ in MUTATIONS}), 24, "every exercise plants its usual mistake")
        for ex_id, old, new in MUTATIONS:
            sol = exercise(ex_id)["solutionCode"]
            with self.subTest(ex_id, edit=old[:50]):
                self.assertEqual(escaped(sol["output"], mutated(sol["code"], (old, new))), "",
                                 "the planted mistake prints the pinned output, so the exercise does not detect it. "
                                 "Next step: add a fixture that reaches the branch the mistake changes.")

    @needs_content_py
    def test_the_planted_mistakes_passed_the_old_fixtures(self) -> None:
        """Negative control: on the single fixtures before this round, the same mistakes went unseen."""
        old_cases = {
            "score > 0 accepts the complete packet": "print({'score': 0.81}['score'] > 0)",
            "human_only always, one fixture with both flags": "print((lambda d, i: 'human_only')(True, True) == 'human_only')",
            "override = someone looked, one fixture that changes": "print(('skip' is not None) == ('skip' != 'queue'))",
            "a list of three names is three paths": "print(len(['happy', 'override', 'ood_abstain']) == 3)",
        }
        for name, code in old_cases.items():
            with self.subTest(name):
                self.assertEqual(stdout_of(code), "True", "the old fixture no longer hides the mistake; recheck the control")

    def test_the_success_line_matches_the_pin(self) -> None:
        """An instruction that promises a code the solution never prints sends the learner to a dead end."""
        token = re.compile(r"\b(?:PASS|CONTINUE|LOGGED|ROLLBACK|MONITOR|STAY|REJECT_[A-Z_]+|REQUEST_[A-Z_]+|ESCALATE_[A-Z_]+|MISSING:\w+)")
        for e in s39()["weDo"]["steps"]:
            success = re.search(r"\*\*Éxito:\*\*(.*)", e["preamble"])
            with self.subTest(e["id"]):
                self.assertIsNotNone(success, "each exercise states its success line")
                promised = set(token.findall(success.group(1)))
                printed = set(token.findall(e["solutionCode"]["output"]))
                self.assertEqual(promised, printed, f"{e['id']}: the codes promised and the codes printed differ")
                self.assertEqual(e["hint"], e["hints"][0], f"{e['id']}: the first hint is the short hint")


class TheTheoryIsTrue(unittest.TestCase):
    @needs_content_py
    def test_skipping_er_raises_the_score(self) -> None:
        """T1-A claimed that the order matters and printed literals; now the block runs both orders."""
        out = block("S39-T1-A")["code"]["output"]
        self.assertIn("error: sin ER 2 vinculos, score 0.97", out, "show what the wrong order does")
        self.assertIn("correccion: con ER 1 vinculo, score 0.66", out, "and the same rows with ER first")
        no_er = mutated(block("S39-T1-A")["code"]["code"], ('"entity": "E:" + r["email"]', '"entity": "E:" + r["record"]'),
                        ('"E:titular1@example.pe")\n', '"E:r1")\n'))
        self.assertIn("correccion: con ER 2 vinculo", stdout_of(no_er), "an ER that merges nothing must show")

    @needs_content_py
    def test_semver_is_computed(self) -> None:
        """T1-B: `"." in ver` called any dotted string semver, and 2.1.0 was a major bump in two places."""
        b = block("S39-T1-B")["code"]
        self.assertIn("error: cambio incompatible publicado como patch", b["output"], "the warning needs its counterexample")
        lines = dict(line.split(" ", 1) for line in b["output"].splitlines()[:4])
        self.assertEqual({k: v.split()[1] for k, v in lines.items()},
                         {"er_engine": "patch", "graph_schema": "major", "feature_set": "minor", "ranker": "minor"},
                         "each version must match the bump it claims")
        for ex_id in ("S39-T1-B-E2", "S39-T1-B-E3"):
            for ver, bump in re.findall(r'"ver": "([\d.]+)"[^}]*?"bump": "(\w+)"', exercise(ex_id)["solutionCode"]["code"]):
                _, minor, patch = ver.split(".")
                expected = "major" if minor == patch == "0" else "minor" if patch == "0" else "patch"
                with self.subTest(ex_id, ver=ver):
                    self.assertEqual(bump, expected, f"{ver} is not a {bump} release")

    @needs_content_py
    def test_the_packet_has_the_four_layers_of_s35(self) -> None:
        """T2-A counted case_id, score, evidence and graph_path as S35's layers, and rejected a score of 0.0."""
        b = block("S39-T2-A")["code"]
        self.assertIn("capas ['evidencia', 'modelo', 'incertidumbre', 'humano']", b["output"], "S35's four layers")
        self.assertIn("score 0.0, capas 4", b["output"], "a score of 0.0 is a value, not a gap")
        truthy = mutated(b["code"], ("all(packet.get(k) not in (None, []) for k in keys)", "all(packet.get(k) for k in keys)"))
        self.assertIn("score 0.0, capas 3", stdout_of(truthy), "a truthiness check must lose the 0.0 packet")
        self.assertIn("capas de S35", prose("S39-T2-A"), "name where the four layers come from")
        self.assertNotIn("REQUEST_PACKET_EVIDENCE", json.dumps(s39()), "a code no exercise uses")

    @needs_content_py
    def test_an_override_changes_the_decision_and_has_an_author(self) -> None:
        """T2-B: a person who confirmed counted as an override, and the event had no author, reason or time."""
        b = block("S39-T2-B")["code"]
        self.assertIn("eventos 3 overrides 1", b["output"], "confirming is a review, not an override")
        self.assertIn("error: decision humana sin by o sin reason", b["output"], "a silent override must be refused")
        for field in ('"by": by', '"reason": reason', '"ts": ts'):
            self.assertIn(field, b["code"], "the event must hold what the prose says it holds")
        counted = mutated(b["code"], ('"override": final != auto', '"override": human is not None'))
        self.assertIn("overrides 2", stdout_of(counted), "counting every review must show")

    @needs_content_py
    def test_release_regression_and_drift_blocks_can_fail(self) -> None:
        t3a = block("S39-T3-A")["code"]["output"]
        self.assertIn("correccion: lanza False ['secrets_in_repo']", t3a, "a secret blocks whatever the AUC")
        t4a = block("S39-T4-A")["code"]["output"]
        for line in ("error: not_run", "primera corrida: fail", "segunda corrida: pass []"):
            self.assertIn(line, t4a, "the regression needs commands with their exit codes, as in S26")
        t3b = block("S39-T3-B")["code"]
        same = mutated(t3b["code"], ("hoy = [0.50, 0.55, 0.61, 0.66, 0.73]", "hoy = [0.31, 0.36, 0.43, 0.47, 0.55]"))
        self.assertIn("drift False\nsolo drift normal", stdout_of(same), "a stable day must not raise the drift flag")
        self.assertEqual(demo("S39-T3-A")["code"]["output"].splitlines()[2], "rbac sin revisar ['rbac']",
                         "a control nobody checked blocks too")

    @needs_content_py
    def test_value_metrics_come_from_the_reviews(self) -> None:
        """T4-B: the metrics were typed in. Now they move when a review moves."""
        b = block("S39-T4-B")["code"]
        self.assertIn("{'precision_at_k': 0.75, 'override_rate': 0.25, 'median_review_s': 90.0}", b["output"], "computed values")
        changed = mutated(b["code"], ('(0.95, 1, "queue", "queue", 85)', '(0.95, 0, "queue", "skip", 85)'))
        self.assertIn("'precision_at_k': 0.5, 'override_rate': 0.375", stdout_of(changed), "one review changes both rates")
        for value in ("0.75", "0.25", "90 segundos"):
            self.assertIn(value, prose("S39-T4-B"), "the prose quotes the values the code prints")

    def test_level_closure_is_defined(self) -> None:
        """CF-3 appeared 37 times and was never defined; CP-N3-C was listed as an input."""
        s = s39()
        opening = s["theory"][0]["callout"]["content"]
        self.assertIn("CF-3 es el control de cierre del Nivel 3, como CF-2 lo fue del Nivel 2 en S26", opening, "define CF-3")
        self.assertIn("una persona que no escribió el código", opening, "say who the external reviewer is")
        contract = " ".join(s["theory"][1]["paragraphs"])
        self.assertNotIn("Recibes CP-N3-A, CP-N3-B y CP-N3-C", contract, "CP-N3-C is what S39 delivers")
        self.assertIn("Entregas CP-N3-C", contract, "say what the learner delivers")
        for gloss in ("*role-based access control*", "*server-side request forgery*"):
            self.assertIn(gloss, prose("S39-T3-A"), f"expand the acronym: {gloss}")

    def test_the_figure_shows_the_six_stages(self) -> None:
        figure = FLOWS.read_text(encoding="utf-8").split("'S39-triage-stages': {")[1].split("\n  },")[0]
        labels = re.findall(r"label: '([^']+)'", figure)
        self.assertEqual(labels, ["intake", "ER", "grafo", "features", "modelo", "cola"], "the flow has six stages")
        self.assertIn("boundaryAfter: 4", figure, "the boundary separates the score from the human queue")
        with_figure = [b["subtopicId"] for b in s39()["theory"] if b.get("figure")]
        self.assertEqual(with_figure, ["S39-T1-A"], "the figure sits beside the flow it draws")


#: The learner's six TODOs, solved. Each edit is (starter text, solution text).
YOUDO_SOLUTION = {
    "TODO 1": [("    return 0.5\n", "    options = [t for t in sorted(set(scores)) if cost_and_load(scores, labels, t)[1] <= capacity]\n"
                "    return min(options, key=lambda t: cost_and_load(scores, labels, t)[0])\n")],
    "TODO 2": [('    return "normal"\n', '    return "human_only" if incident else "abstain_more" if drift_high else "normal"\n')],
    "TODO 3a": [("    final = human if human is not None else auto\n",
                 "    if human is not None and not (by and reason):\n        raise ValueError('sin by o reason')\n"
                 "    final = human if human is not None else auto\n")],
    "TODO 3b": [('    return "reopen"\n', '    return "reopen" if second_reviewer and second_reviewer != event["by"] else "REJECT_SAME_REVIEWER"\n')],
    "TODO 4": [("    return {}\n", "    top = sorted(VALIDATION, reverse=True)[:k]\n"
                "    return {'precision_at_k': sum(r[2] for r in top) / k,\n"
                "            'override_rate': sum(e['override'] for e in audit) / len(audit),\n"
                "            'median_review_s': median(e['review_s'] for e in audit if e['review_s'] is not None)}\n")],
    "TODO 5": [('"feature_set": {"ver": "3.1.0", "owner": ""}', '"feature_set": {"ver": "3.1.0", "owner": "ml-platform"}'),
               ('"ranker": {"ver": "2.1.0", "owner": ""}', '"ranker": {"ver": "2.1.0", "owner": "ml-risk"}'),
               ('"rbac": None, "slice_metrics": None', '"rbac": True, "slice_metrics": True'),
               ('"input_limits": None, "secrets_in_repo": None', '"input_limits": True, "secrets_in_repo": False'),
               ('"timeline": [], "root_cause": "", "actions": []',
                '"timeline": ["09:00 alerta"], "root_cause": "umbral sin version", "actions": ["comparar versiones"]')],
    "TODO 6": [("REGRESSION_LOG = []", 'REGRESSION_LOG = [("python -m pytest s%d/ -q" % n, 0) for n in range(27, 40)]')],
}
#: Which acceptance line turns False when one TODO stays undone.
YOUDO_WATCHES = {
    "TODO 1": "umbral_por_costo", "TODO 2": "modos", "TODO 3a": "override_con_autor", "TODO 3b": "apelacion_con_otro_revisor",
    "TODO 4": "metricas_desde_el_registro", "TODO 5": "inventario_controles_postmortem", "TODO 6": "regresion_s27_s39",
}


def solved(*skip: str) -> str:
    edits = [e for todo, pairs in YOUDO_SOLUTION.items() if todo not in skip for e in pairs]
    return mutated(s39()["youDo"]["starterCode"], *edits)


def verdicts(code: str) -> dict[str, bool]:
    rows = re.findall(r"^(\w+) (True|False)$", stdout_of(code), re.M)
    return {name: value == "True" for name, value in rows}


class TheYouDoCanFail(unittest.TestCase):
    @needs_content_py
    def test_the_starter_runs_and_leaves_its_todos_red(self) -> None:
        """P1: the old starter was complete, wrote made-up metrics and declared the level ready for acceptance."""
        starter = s39()["youDo"]["starterCode"]
        self.assertEqual(sorted(set(re.findall(r"TODO \d[ab]?", starter)) - {"TODO 1", "TODO 2", "TODO 4", "TODO 5", "TODO 6"}),
                         ["TODO 3a", "TODO 3b"], "the starter marks its six TODOs")
        red = {name for name, ok in verdicts(starter).items() if not ok}
        self.assertLessEqual(set(YOUDO_WATCHES.values()), red, "each TODO must leave its criterion red")

    @needs_content_py
    def test_solving_the_todos_turns_every_criterion_green(self) -> None:
        result = verdicts(solved())
        self.assertEqual(len(result), 10, "the requirements promise ten criteria")
        self.assertEqual([n for n, ok in result.items() if not ok], [], "a complete solution passes")

    @needs_content_py
    def test_each_todo_left_undone_is_seen(self) -> None:
        for todo, criterion in YOUDO_WATCHES.items():
            with self.subTest(todo):
                self.assertFalse(verdicts(solved(todo))[criterion], f"{criterion} is green with {todo} undone")

    @needs_content_py
    def test_wrong_solutions_are_seen(self) -> None:
        cases = {
            # A cut that fits the turn but loses a case costs 12, and 0.70 costs 2.
            "umbral_por_costo": ("    return min(options, key=lambda t: cost_and_load(scores, labels, t)[0])\n", "    return 0.74\n"),
            "modos": ('"human_only" if incident else "abstain_more" if drift_high', '"abstain_more" if drift_high else "human_only" if incident'),
            "metricas_desde_el_registro": ("sum(e['override'] for e in audit) / len(audit)", "0.12"),
            "regresion_s27_s39": ('% n, 0) for n', '% n, int(n == 32)) for n'),
        }
        for criterion, edit in cases.items():
            with self.subTest(criterion):
                self.assertFalse(verdicts(mutated(solved(), edit))[criterion], f"{criterion} accepts a wrong solution")

    @needs_content_py
    def test_the_bundle_never_deletes_a_folder_it_did_not_write(self) -> None:
        """P2: `shutil.rmtree(out)` ran on any path, so `build_bundle(Path("."))` erased the learner's folder."""
        head = s39()["youDo"]["starterCode"].split('if __name__ == "__main__":')[0]
        probe = head + ("p = Path('mis_notas'); p.mkdir(); (p / 'notas.txt').write_text('x')\n"
                        "try:\n    build_bundle(p)\nexcept FileExistsError:\n    print('se detuvo', (p / 'notas.txt').exists())\n"
                        "build_bundle(Path('b')); build_bundle(Path('b')); print('repite', (Path('b') / 'manifest.json').exists())\n")
        self.assertEqual(stdout_of(probe), "se detuvo True\nrepite True", "refuse foreign folders, rebuild its own")

    @needs_content_py
    def test_card_numbers_are_computed(self) -> None:
        code = solved()
        for typed in ("false_queue=0.08", "median_review_s≈90"):
            self.assertNotIn(typed, code, "a card number typed by hand came back")
        show = "\nprint(Path('out/normal/model-card.md').read_text())\n"
        card = stdout_of(code + show)
        self.assertIn('"thr": 0.7, "n_review": 5, "cost_model": 2, "cost_baseline": 14', card, "the card quotes the run")
        moved = stdout_of(mutated(code, ('(0.62, 0, 0, "canal_web")', '(0.62, 0, 1, "canal_web")')) + show)
        self.assertNotIn('"cost_model": 2,', moved, "a changed label must change the card")

    def test_rubric_and_requirements(self) -> None:
        yd = s39()["youDo"]
        weights = [r["weight"] for r in yd["rubric"]]
        self.assertEqual(sum(int(w.rstrip("%")) for w in weights if w.endswith("%")), 100, "weights add up to 100")
        self.assertNotIn("bonus", " ".join(weights), "the deliverable itself was graded as a bonus")
        gates = [r["criterion"] for r in yd["rubric"] if r["weight"] == "gate"]
        self.assertTrue(gates and all(g.startswith("Requisito eliminatorio") for g in gates), "say what a gate row means")
        self.assertIn("diez criterios", " ".join(yd["requirements"]), "the requirements name the check")
        self.assertIn("triage.score(case) -> TriageDecision", yd["context"], "name the capstone's own interface")


class LearnerFacingText(unittest.TestCase):
    GONE = ("batchar", "workbench", "teatro", "cacería", "blocker duro", "breach", "auto-PASS", "throughput", "control plane",
            "umbral calibrado")

    @staticmethod
    def texts() -> list[str]:
        return learner_strings({k: v for k, v in s39().items() if k not in ("selfCheck", "resources")})

    def test_removed_words_stay_out(self) -> None:
        blob = "\n".join(self.texts())
        for word in self.GONE:
            with self.subTest(word):
                self.assertNotIn(word, blob, f"{word!r} came back")

    def test_no_sentence_is_over_32_words(self) -> None:
        for text in self.texts():
            # A sentence ends at . ! or ?, also inside bold (`?**`), or at a line break.
            for sentence in re.split(r"(?<=[.!?])\s+|(?<=[.!?]\*\*)\s+|\n", text):
                with self.subTest(sentence=sentence[:40]):
                    self.assertLessEqual(len(sentence.split()), 32, repr(sentence))


class TheExamTeachesWhatTheSectionDoes(unittest.TestCase):
    CONCEPTS = ["intake-er-rel-features-model", "contracts-versions-ownership", "queue-evidence-packet-explain",
                "decision-override-feedback-appeal", "privacy-fairness-security", "drift-incidents-rollback-human",
                "acceptance-demo", "cards-value-metrics-postmortem"]
    ABSOLUTE = re.compile(r"\b(siempre|nunca|jam[aá]s|todos?|todas?|ning[uú]n[oa]?|nada|solo|[uú]nicamente)\b", re.I)

    @staticmethod
    def bank() -> list[dict]:
        return exam_bank.bank_for("integrator-phase2")

    def test_the_key_is_not_found_by_length_or_position(self) -> None:
        ranks = Counter()
        for q in self.bank():
            lengths = [len(o) for o in q["options"]]
            key = lengths[q["correctIndex"]]
            ranks[1 + sum(1 for i, n in enumerate(lengths) if i != q["correctIndex"] and n >= key)] += 1
        self.assertEqual(dict(ranks), {1: 6, 2: 6, 3: 6, 4: 6}, "key length ranks, 1 = longest")
        positions = Counter(q["correctIndex"] for q in self.bank())
        self.assertEqual(dict(positions), {0: 6, 1: 6, 2: 6, 3: 6}, "the key sat at index 1 in 17 of 24")

    def test_concepts_size_and_explanations(self) -> None:
        bank = self.bank()
        self.assertEqual([q["concept"] for q in bank], [c for c in self.CONCEPTS for _ in range(3)], "each item keeps its slot")
        stems = {q["question"] for q in s39()["selfCheck"]["questions"]}
        for q in bank:
            with self.subTest(q["question"][:40]):
                self.assertGreaterEqual(len(q["explanation"]), 200, "say why the key is right and each distractor wrong")
                self.assertFalse(any(self.ABSOLUTE.search(o) for o in q["options"]), "an absolute in an option is a cue")
                self.assertNotIn(q["question"], stems, "the item repeats a self-check stem")

    def test_joke_distractors_stay_out(self) -> None:
        blob = json.dumps(self.bank(), ensure_ascii=False)
        for gone in ("font del PDF", "password", "Solo un GIF", "Twitter", "logo", "Explain for humans"):
            with self.subTest(gone):
                self.assertNotIn(gone, blob, f"{gone!r} came back")

    @needs_content_py
    def test_keys_agree_with_the_code_of_the_section(self) -> None:
        """Four items quote a value; the section's own code must print it."""
        keys = {q["question"]: q["options"][q["correctIndex"]] for q in self.bank()}
        code = block("S39-T2-A")["code"]["code"]
        bucket = stdout_of(code + "\nprint(priority_bucket(0.55, 0.75, 0.40))\n").splitlines()[-1]
        queue_item = [k for q, k in keys.items() if "score 0.55" in q]
        self.assertTrue(queue_item and bucket in queue_item[0], f"the code sends 0.55 to {bucket}, the key says {queue_item}")
        ops = stdout_of(block("S39-T3-B")["code"]["code"] + "\nprint(mode(True, True))\n").splitlines()[-1]
        self.assertTrue(any(ops in k for q, k in keys.items() if "drift alto y, a la vez, un incidente" in q), "incident first")
        override = [k for q, k in keys.items() if q.startswith("De ocho decisiones")]
        self.assertTrue(override and str(2 / 8) in override[0], "two changes in eight decisions are 0.25")


if __name__ == "__main__":
    unittest.main()
