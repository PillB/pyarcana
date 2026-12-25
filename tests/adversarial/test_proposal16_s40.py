'''Proposal 16, S40 (architecture, DDD and technical decisions): the findings of the review.

S40 teaches how to write an architecture down so someone else can check it: quality scenarios with a
threshold and an owner, trade-offs by weighted cost, layers, ports and adapters, bounded contexts with a
context map, entities and value objects, C4 with ADRs, and additive API evolution. The file name and the
bank slug (`architecture-ddd-decisions`) are historical. The review found five shapes.

First, two P1s. The You Do declared READY from four flags the learner typed as True, never read the
artifacts, asserted `status in {"READY", "BLOCKED"}` (which cannot fail) and asked for two results,
BLOCK_ARCHITECTURE and REVIEW_ADR, that no code produced. And the layer exercises (T2-A-E2, E3) approved an
empty dependency graph while their own text said an empty graph proves nothing.

Second, fixtures that let a wrong solution through: every adverse record broke all the rules at once, so
checking one was enough, and E1 had a single passing record, so `meets_contract = True` passed.

Third, the lesson graded what its theory denied. The context map exercises rejected any shared word, although
the text said a shared word is valid when the map explains it; T4-B enforced a date nobody had taught and
called a missing date a breaking change.

Fourth, code that printed constants (`port_ok True`, `vo_frozen True`), a "weighted cost" that was never
weighted, warnings without a running counterexample (rule B8), and two figures attached to other subtopics.

Fifth, the exam bank: the key was the longest option in every item and many distractors were jokes; one key
said that a domain importing SQLAlchemy "inverts the dependency", the name of the principle that forbids it.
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
SECTION = ROOT / "src" / "lib" / "course" / "sections" / "s40-architecture-ddd.ts"
sys.path.insert(0, str(ROOT / "scripts"))

import exam_bank  # noqa: E402

VENV_PY = ROOT / ".venv-content/bin/python"
if VENV_PY.exists():
    CONTENT_PY: Path | None = VENV_PY
elif os.environ.get("PYARCANA_PINNED_CONTENT_ENV") == "1":
    CONTENT_PY = Path(sys.executable)
else:
    CONTENT_PY = None
#: The pins are the 3.12 output the runtime audit checks, so the snippets run under the pinned content
#: interpreter and nowhere else.
needs_content_py = unittest.skipUnless(
    CONTENT_PY, "needs the pinned content interpreter (Python 3.12, the interpreter the pins were taken with)")

#: A dynamic import, read from the named export or from `default`: Node 20 (content-gates) exposes
#: a .ts module's exports in this CommonJS package only on `default`. See docs/agents/lessons.md.
DUMP = """
const mod = await import({path!r});
const section = mod.section40 ?? mod.default?.section40;
if (!section) throw new Error('section40 not found in ' + Object.keys(mod).join(','));
console.log(JSON.stringify(section));
"""


@lru_cache(maxsize=None)
def s40() -> dict:
    script = DUMP.format(path=str(SECTION))
    done = subprocess.run(["node", "--import", "tsx", "--input-type=module", "-e", script],
                          cwd=ROOT, capture_output=True, text=True, timeout=300)
    if done.returncode != 0:
        raise RuntimeError("could not read S40 through tsx: " + done.stderr[-800:])
    return json.loads(done.stdout)


def block(subtopic: str) -> dict:
    hits = [b for b in s40()["theory"] if b.get("subtopicId") == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one theory block {subtopic!r}, found {len(hits)}")
    return hits[0]


def prose(subtopic: str) -> str:
    b = block(subtopic)
    return " ".join(b["paragraphs"]) + " " + b.get("callout", {}).get("content", "")


def demo(subtopic: str) -> dict:
    hits = [d for d in s40()["iDo"]["steps"] if d["subtopicId"] == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one demo for {subtopic!r}, found {len(hits)}")
    return hits[0]


def exercise(ex_id: str) -> dict:
    hits = [e for e in s40()["weDo"]["steps"] if e.get("id") == ex_id]
    if len(hits) != 1:
        raise AssertionError(f"expected one exercise {ex_id!r}, found {len(hits)}")
    return hits[0]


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


def shown_code() -> list[tuple[str, str]]:
    """Code that shows the right way: theory, demos, solutions and the You Do starter (not the We Do starters,
    whose planted defect is the exercise)."""
    out = [(b.get("subtopicId") or b["heading"], b["code"]["code"]) for b in s40()["theory"] if b.get("code")]
    out += [(d["demoId"], d["code"]["code"]) for d in s40()["iDo"]["steps"]]
    out += [(e["id"], e["solutionCode"]["code"]) for e in s40()["weDo"]["steps"]]
    out.append(("youDo", s40()["youDo"]["starterCode"]))
    return out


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


#: A printed constant posing as a result: `print("flag", True)`.
LITERAL_FLAG = re.compile(r'print\(\s*"[a-z_]+",\s*(True|False)\s*\)')


class EveryPinRuns(unittest.TestCase):
    @needs_content_py
    def test_theory_and_demo_code_prints_its_pinned_output(self) -> None:
        snippets = [(b.get("subtopicId") or b["heading"], b["code"]) for b in s40()["theory"] if b.get("code")]
        snippets += [(d["demoId"], d["code"]) for d in s40()["iDo"]["steps"]]
        # A floor, not a ceiling: it catches a lost example without blocking an added one.
        self.assertGreaterEqual(len(snippets), 17, f"a theory or demo example was lost: {[n for n, _ in snippets]}")
        for name, code in snippets:
            with self.subTest(name):
                self.assertEqual(stdout_of(code["code"]), code["output"].rstrip("\n"),
                                 f"{name} no longer prints its pin; run the code and paste what it prints")

    @needs_content_py
    def test_every_solution_hits_its_pin_and_no_starter_does(self) -> None:
        for e in s40()["weDo"]["steps"]:
            with self.subTest(e["id"]):
                pin = e["solutionCode"]["output"].rstrip("\n")
                self.assertEqual(stdout_of(e["solutionCode"]["code"]), pin, f"{e['id']} solution misses its pin")
                done = run_py(e["starterCode"]["code"])
                self.assertEqual(done.returncode, 0, f"{e['id']} starter must run so the learner can compare: {done.stderr[-300:]}")
                self.assertNotEqual(done.stdout.rstrip("\n"), pin, f"{e['id']}: the starter already prints the expected output")

    def test_no_shown_code_prints_a_literal_flag(self) -> None:
        for name, code in shown_code():
            with self.subTest(name):
                self.assertNotRegex(code, LITERAL_FLAG, f"{name} prints a literal True/False as if it were a check")
        # Negative control: the lines this section used to print match the pattern.
        for old in ('print("port_ok", True)', 'print("no_leak", True)', 'print("service_stateless", True)'):
            self.assertRegex(old, LITERAL_FLAG, "the pattern no longer catches the shape it guards")


class WarningsRun(unittest.TestCase):
    """B8: each technique block shows the mistake and its fix with the same inputs, and both outputs are pinned."""

    TECHNIQUES = ("S40-T1-A", "S40-T1-B", "S40-T2-A", "S40-T2-B", "S40-T3-A", "S40-T3-B", "S40-T4-A", "S40-T4-B")

    def test_every_block_labels_and_prints_both_halves(self) -> None:
        for sub in self.TECHNIQUES:
            code = block(sub)["code"]
            with self.subTest(sub):
                self.assertIn("# Error", code["code"], f"{sub} warns without showing the mistake")
                self.assertIn("# Corrección", code["code"], f"{sub} shows no fix")
                self.assertRegex(code["output"], r"(?m)^error:", f"{sub}: the mistake must print its effect")
                self.assertRegex(code["output"], r"(?m)^(correccion:|MemoryCaseRepository True 3 open)", f"{sub}: the fix must print")

    @needs_content_py
    def test_the_weighted_cost_is_weighted(self) -> None:
        """The outcome promises a weighted cost; the old code was handed 3.8 and 2.2 as constants."""
        code = block("S40-T1-B")["code"]
        self.assertIn("scores {'sync': 3.8, 'async': 2.2}", code["output"], "0.3*1 + 0.7*5 and 0.3*5 + 0.7*1")
        swapped = mutated(code["code"], ('scores = tabla_de_costos({"operacion": 0.3, "latencia": 0.7})',
                                         'scores = tabla_de_costos({"operacion": 0.7, "latencia": 0.3})'))
        self.assertIn("scores {'sync': 2.2, 'async': 3.8}", stdout_of(swapped), "the scores must follow the weights")
        self.assertIn("0.3 × 1 + 0.7 × 5 = 3.8", prose("S40-T1-B"), "the prose shows the same sum as the code")

    @needs_content_py
    def test_two_adapters_share_one_rule_and_one_contract(self) -> None:
        code = block("S40-T2-B")["code"]
        for name in ("MemoryCaseRepository True 3 open", "SqlCaseRepository True 3 open"):
            self.assertIn(name, code["output"], "both adapters pass the same three contract tests")
        # An adapter that has the method but the wrong behaviour passes isinstance and fails the contract.
        broken = mutated(code["code"], ('return {"case_id": cid, "status": fila[0]} if fila else None',
                                        'return {"case_id": cid, "status": fila[0] if fila else "open"}'))
        self.assertIn("SqlCaseRepository True 2 open", stdout_of(broken), "the contract count must drop; isinstance cannot see it")

    @needs_content_py
    def test_immutability_comes_from_the_type(self) -> None:
        code = block("S40-T3-B")["code"]
        self.assertIn("error: vo_frozen True y el monto es 9999", code["output"], "a flag does not freeze a dict")
        thawed = mutated(code["code"], ("@dataclass(frozen=True)", "@dataclass"))
        self.assertNotIn("cannot assign", stdout_of(thawed), "without frozen=True the assignment succeeds and the fix disappears")

    @needs_content_py
    def test_an_adr_is_judged_by_content(self) -> None:
        code = block("S40-T4-A")["code"]
        self.assertIn("error: títulos completos True", code["output"], "a field-name check approves an empty rollback")
        self.assertIn("correccion: False ['rollback']", code["output"], "a content check names the hole")
        one = mutated(code["code"], ('["HTTP síncrono", "lote nocturno"]', '["HTTP síncrono"]'))
        self.assertIn("adr_ok False", stdout_of(one), "one alternative is not an evaluation")


class TheTextAgreesWithTheCode(unittest.TestCase):
    def test_figures_sit_beside_what_they_draw(self) -> None:
        self.assertNotIn("figure", block("S40-T1-A"), "the layer figure was attached to quality attributes")
        self.assertNotIn("figure", block("S40-T1-B"), "the ports figure was attached to trade-offs")
        self.assertEqual(block("S40-T2-A")["figure"]["id"], "S40-layer-imports", "layers draw the layer figure")
        self.assertEqual(block("S40-T2-B")["figure"]["id"], "S40-ports-adapters", "ports draw the ports figure")
        for sub in ("S40-T2-A", "S40-T2-B"):
            # Figure.tsx renders the caption raw, so a backtick would show on the page.
            self.assertNotIn("`", block(sub)["figure"]["caption"], f"{sub}: markdown in a caption is shown as typed")

    def test_dependency_inversion_names_the_principle_only(self) -> None:
        """The breach was called «invierte la dependencia», the name T2-B gives to the fix."""
        text = " ".join(learner_strings({k: v for k, v in s40().items() if k != "selfCheck"}))
        self.assertNotIn("invierte la dependencia y no se promociona", text, "the breach took the principle's name")
        self.assertIn("es la orden de aplicarlo y no el nombre del error", text, "say how to read INVERT_DEPENDENCY")
        self.assertNotIn("no_inverted_deps", s40()["theory"][1]["code"]["code"], "that gate forbade the right design")

    def test_a_shared_word_is_valid_when_the_map_explains_it(self) -> None:
        """Fowler, BoundedContext: contexts may share a word with different meanings; the map relates them."""
        self.assertIn("siempre que el mapa lo declare", prose("S40-T3-A"), "state the rule the exercises grade")
        for ex_id in ("S40-T3-A-E1", "S40-T3-A-E2", "S40-T3-A-E3"):
            with self.subTest(ex_id):
                e = exercise(ex_id)
                self.assertNotIn("isdisjoint", e["solutionCode"]["code"], "disjoint vocabularies are not a DDD rule")
                self.assertRegex(e["solutionCode"]["output"], r"repetida_y_traducida (PASS|CONTINUE)", "an explained word passes")

    def test_a_scenario_has_its_six_parts(self) -> None:
        """Bass, Clements and Kazman: source, stimulus, artifact, environment, response, response measure."""
        self.assertIn("artefacto (la parte del sistema que lo recibe)", prose("S40-T1-A"), "the artifact was missing")
        for ex_id in ("S40-T1-A-E1", "S40-T1-A-E2", "S40-T1-A-E3"):
            self.assertIn('"artifact": "api de intake"', exercise(ex_id)["solutionCode"]["code"], f"{ex_id} drops the artifact")

    def test_additive_is_not_sold_as_always_compatible(self) -> None:
        self.assertIn("ignora los campos que no conoce", prose("S40-T4-B"), "a strict reader breaks on a new field")

    def test_e3_no_longer_promises_a_pass(self) -> None:
        for e in s40()["weDo"]["steps"]:
            with self.subTest(e["id"]):
                self.assertNotIn("debe devolver el PASS del contrato", e["instruction"], "E3 never prints PASS")
                self.assertNotIn("solutionCode", e["starterCode"]["code"], "authoring residue in a starter")

    def test_the_capstone_id_comes_with_its_name(self) -> None:
        for text in learner_strings({k: v for k, v in s40().items() if k != "selfCheck"}):
            if "CP-N4-A" in text:
                self.assertIn("«Plataforma de Servicio Python Gobernada» que cierras en S43", text, f"a bare id: {text[:80]!r}")

    def test_no_sentence_is_over_32_words(self) -> None:
        for text in learner_strings({k: v for k, v in s40().items() if k not in ("selfCheck", "resources")}):
            for sentence in re.split(r"(?<=[.!?])[*»”)]*\s+|\n", text):
                with self.subTest(sentence[:40]):
                    self.assertLessEqual(len(sentence.split()), 32, f"split it (D1): {sentence!r}")


T1A_OK = 'record["observed_ms"] <= record["target_ms"]'
T1B_OK = 'record["selected"] == min(record["scores"], key=record["scores"].get)'
RESIDUAL = ' and record["residual_risk"] <= 2'
IN_DOMAIN = ' and "domain" in record["layers"]'
PAIR = 'forbidden = {("domain", "infrastructure"), ("presentation", "infrastructure")}'
TRANSLATED = ' and record["translations"].get("case") == "record"'
EXPLAINED = "(intake & er) - set(record[\"translations\"])"
V1_KEPT = 'record["v1_fields"] <= record["v11_fields"]'
HOLES = 'sorted(k for k in required if record.get(k) in (None, ""))'
KEYS = "sorted(required - record.keys())"
LEVELS = '{"context", "container"} <= record["c4_levels"]'
FIELDS = '{"decision", "alternatives", "consequences", "rollback"} <= record["adr_fields"]'

#: (exercise, old, new): a plausible wrong answer planted in the solution; the pin must catch it.
MUTATIONS = [
    ("S40-T1-A-E1", T1A_OK, 'record["observed_ms"] < record["target_ms"]'),
    ("S40-T1-A-E1", ' and bool(record["owner"])', ""),
    ("S40-T1-A-E2", T1A_OK, 'record["observed_ms"] < record["target_ms"]'),
    ("S40-T1-A-E2", HOLES, KEYS),
    ("S40-T1-A-E3", HOLES, KEYS),
    ("S40-T1-A-E3", T1A_OK, "True"),
    ("S40-T1-B-E1", "min(record", "max(record"),
    ("S40-T1-B-E1", RESIDUAL, ""),
    ("S40-T1-B-E2", RESIDUAL, ""),
    ("S40-T1-B-E2", HOLES, KEYS),
    ("S40-T1-B-E2", 'record.get(k) in (None, "")', "not record.get(k)"),
    ("S40-T1-B-E3", RESIDUAL, ""),
    ("S40-T1-B-E3", T1B_OK, "True"),
    ("S40-T2-A-E1", PAIR, 'forbidden = {("domain", "infrastructure")}'),
    ("S40-T2-A-E1", PAIR, 'forbidden = {("presentation", "infrastructure")}'),
    ("S40-T2-A-E1", IN_DOMAIN, ""),
    ("S40-T2-A-E2", 'in (None, "", [])', 'in (None, "")'),
    ("S40-T2-A-E2", IN_DOMAIN, ""),
    ("S40-T2-A-E3", 'in (None, "", [])', 'in (None, "")'),
    ("S40-T2-A-E3", PAIR, 'forbidden = {("domain", "infrastructure")}'),
    ("S40-T2-B-E1", 'record["implements_port"] and ', ""),
    ("S40-T2-B-E1", ' and not record["domain_imports"]', ""),
    ("S40-T2-B-E1", ' and record["contract_tests"] >= 3', ""),
    ("S40-T2-B-E2", 'record["contract_tests"] < 3', 'record["contract_tests"] < 1'),
    ("S40-T2-B-E2", ' and not record["domain_imports"]', ""),
    ("S40-T2-B-E2", 'record["implements_port"] and ', ""),
    ("S40-T2-B-E3", 'record["contract_tests"] < 3', 'record["contract_tests"] < 1'),
    ("S40-T2-B-E3", ' and not record["domain_imports"]', ""),
    ("S40-T3-A-E1", EXPLAINED, "intake & er"),
    ("S40-T3-A-E1", TRANSLATED, ""),
    ("S40-T3-A-E2", EXPLAINED, "intake & er"),
    ("S40-T3-A-E2", TRANSLATED, ""),
    ("S40-T3-A-E2", 'in (None, "", {})', 'in (None, "")'),
    ("S40-T3-A-E3", EXPLAINED, "intake & er"),
    ("S40-T3-A-E3", 'in (None, "", {})', 'in (None, "")'),
    ("S40-T3-B-E1", 'entity_a.startswith("CASE-") and ', ""),
    ("S40-T3-B-E1", "entity_a == entity_b and ", ""),
    ("S40-T3-B-E1", "vo_a == vo_b", "vo_a.currency == vo_b.currency"),
    ("S40-T3-B-E1", ' and vo_a.currency == "PEN"', ""),
    ("S40-T3-B-E2", 'record["entity_id"].startswith("CASE-")\n        and ', ""),
    ("S40-T3-B-E2", '        and record["vo_frozen"]\n', ""),
    ("S40-T3-B-E2", '        and record["service_stateless"]\n', ""),
    ("S40-T3-B-E3", HOLES, KEYS),
    ("S40-T3-B-E3", '        and record["vo_frozen"]\n', ""),
    ("S40-T4-A-E1", "all(decision[campo] for campo in CAMPOS)", "set(CAMPOS) <= decision.keys()"),
    ("S40-T4-A-E1", ' and len(decision["alternatives"]) >= 2', ""),
    ("S40-T4-A-E1", ' and decision["status"] == "accepted"', ""),
    ("S40-T4-A-E1", ' and bool(diagrama["container"])', ""),
    ("S40-T4-A-E2", LEVELS, "True"),
    ("S40-T4-A-E2", FIELDS, 'len(record["adr_fields"]) >= 4'),
    ("S40-T4-A-E2", '        and record["adr_status"] == "accepted"\n', ""),
    ("S40-T4-A-E3", HOLES, KEYS),
    ("S40-T4-A-E3", FIELDS, 'len(record["adr_fields"]) >= 4'),
    ("S40-T4-B-E1", "v1.keys() <= nuevo.keys()", "v1.keys() < nuevo.keys()"),
    ("S40-T4-B-E1", "v1.keys() <= nuevo.keys()", "len(v1) <= len(nuevo)"),
    ("S40-T4-B-E1", ' and bool(deuda["owner"])', ""),
    ("S40-T4-B-E1", ' and bool(deuda["retire_on"])', ""),
    ("S40-T4-B-E2", V1_KEPT, 'len(record["v1_fields"]) <= len(record["v11_fields"])'),
    ("S40-T4-B-E2", V1_KEPT, 'record["v1_fields"] < record["v11_fields"]'),
    ("S40-T4-B-E2", HOLES, KEYS),
    ("S40-T4-B-E3", V1_KEPT, 'len(record["v1_fields"]) <= len(record["v11_fields"])'),
    ("S40-T4-B-E3", 'record.get(k) in (None, "")', "k not in record"),
]


class ExercisesCatchTheUsualMistake(unittest.TestCase):
    @needs_content_py
    def test_each_planted_mistake_changes_the_output(self) -> None:
        self.assertEqual(len({ex for ex, _, _ in MUTATIONS}), 24, "every exercise plants its usual mistakes")
        for ex_id, old, new in MUTATIONS:
            e = exercise(ex_id)
            sol, pin = e["solutionCode"]["code"], e["solutionCode"]["output"]
            with self.subTest(ex_id, wrong=(new or f"dropped {old.strip()}")[:60]):
                self.assertEqual(escaped(pin, mutated(sol, (old, new))), "",
                    "the planted mistake still prints the pinned output, so the exercise does not detect it. "
                    "Next step: add a case that breaks only the rule this mistake skips.")

    @needs_content_py
    def test_a_stateful_service_is_visible(self) -> None:
        """T3-B-E1: one call hides the state; three calls show it."""
        e = exercise("S40-T3-B-E1")
        self.assertIn("merged 0.7 0.3 0.7", e["solutionCode"]["output"], "the third call repeats the first")
        self.assertIn("merged 0.7 0.5 0.567", stdout_of(e["starterCode"]["code"]), "the starter's service remembers")

    def test_hardcoding_the_first_verdict_fails_everywhere(self) -> None:
        for e in s40()["weDo"]["steps"]:
            if not e["id"].endswith("E1"):
                continue
            with self.subTest(e["id"]):
                verdicts = {line.split()[2] for line in e["solutionCode"]["output"].splitlines() if line.startswith("S40-")}
                self.assertEqual(len(verdicts), 2, "an E1 with one verdict accepts `meets_contract = True`")

    @needs_content_py
    def test_the_planted_mistakes_passed_the_old_fixtures(self) -> None:
        """Negative control: on the records before this round, the same mistakes went unseen."""
        old_cases = [
            # the only adverse record was slow and the good one was under the threshold: < and <= agree
            ("print((280 < 300) == (280 <= 300), (410 < 300) == (410 <= 300))", "True True"),
            # an empty graph was approved by the reference solution
            ("deps = []\nprint(all(tuple(e) not in {('domain', 'infrastructure')} for e in deps))", "True"),
            # the adverse model broke every rule, so checking the currency alone was enough
            ("good, bad = ('CASE-001', 'PEN'), ('', 'USD')\n"
             "full = [i.startswith('CASE-') and c == 'PEN' for i, c in (good, bad)]\n"
             "print(full == [c == 'PEN' for _, c in (good, bad)])", "True"),
            # v1.1 lost one field and gained none: counting looked as good as comparing sets
            ("v1, v11 = {'case_id', 'status'}, {'case_id'}\nprint((len(v1) <= len(v11)) == (v1 <= v11))", "True"),
        ]
        for code, pin in old_cases:
            with self.subTest(code[:40]):
                self.assertEqual(stdout_of(code), pin, "the old fixture no longer hides the mistake; recheck the control")


FILL = '''
import copy
d = copy.deepcopy(dossier)
d["qa_scenarios"][0]["observed_ms"] = sorted(muestras_ms)[18]
d["terms"].update({"relacion": {"link"}, "ia": {"draft"}})
d["relations"] += [("er", "relacion", "ACL"), ("reporting", "ia", "ACL")]
for adr in d["adrs"]:
    adr.update(context="picos", decision="cola", alternatives=["a", "b"], consequences=["c"],
               residual_risk=2, rollback="feature_flag_off", accepted_by="arquitectura", status="accepted")
d["debt"]["retire_on"] = "2027-03-01"
'''


class TheYouDoCanFail(unittest.TestCase):
    def verdict(self, extra: str = "") -> str:
        code = s40()["youDo"]["starterCode"] + FILL + extra + "\nprint('VERDICT', *review_dossier(d))\n"
        return stdout_of(code).splitlines()[-1]

    @needs_content_py
    def test_the_starter_lists_its_own_holes(self) -> None:
        out = stdout_of(s40()["youDo"]["starterCode"])
        self.assertTrue(out.startswith("CASO-LIM-040 REVIEW_ADR 20"), f"the untouched dossier is incomplete: {out[:60]!r}")
        for hole in ("falta el contexto ia", "falta el contexto relacion", "ADR-002 sin rollback", "deuda sin retire_on"):
            self.assertIn(hole, out, "the reviewer names each hole")

    @needs_content_py
    def test_ready_is_read_from_the_artifacts(self) -> None:
        self.assertEqual(self.verdict(), "VERDICT READY []", "a complete dossier is approved")
        breaks = {
            'd["dependencies"].append(("domain", "infrastructure"))': "BLOCK_ARCHITECTURE",
            'd["qa_scenarios"][0]["observed_ms"] = 410': "BLOCK_ARCHITECTURE",
            'd["terms"]["ia"].add("score")': "BLOCK_ARCHITECTURE",
            'd["adrs"][0]["residual_risk"] = 6': "BLOCK_ARCHITECTURE",
            'd["adrs"][1]["rollback"] = ""': "REVIEW_ADR",
            'd["adrs"][1]["alternatives"] = ["a"]': "REVIEW_ADR",
            'd["adrs"][0]["status"] = "draft"': "REVIEW_ADR",
            'd["dependencies"] = []': "REVIEW_ADR",
            'del d["terms"]["ia"]': "REVIEW_ADR",
            'd["c4"]["container"] = []': "REVIEW_ADR",
        }
        for edit, want in breaks.items():
            with self.subTest(edit):
                self.assertIn(f"VERDICT {want}", self.verdict(edit), "the reviewer must read this artifact")

    def test_no_flag_is_typed_by_hand(self) -> None:
        code = s40()["youDo"]["starterCode"]
        self.assertNotIn("evidence[", code, "READY came from four booleans")
        self.assertNotIn('in {"READY", "BLOCKED"}', code, "an assert that cannot fail")

    def test_requirements_rubric_and_starter_agree(self) -> None:
        yd = s40()["youDo"]
        self.assertEqual(sum(int(r["weight"].rstrip("%")) for r in yd["rubric"]), 100, "the weights add up to 100")
        rubric = " ".join(r["criterion"] for r in yd["rubric"])
        for untaught in ("SLO", "least privilege", "lineage"):
            self.assertNotIn(untaught, rubric, f"S40 does not teach {untaught}, so it cannot grade it")
        reqs = " ".join(yd["requirements"])
        for token in ("READY", "BLOCK_ARCHITECTURE", "REVIEW_ADR"):
            self.assertIn(token, reqs, f"the requirements name {token}")
            self.assertIn(token, yd["starterCode"], f"the starter can produce {token}")


class TheExamTeachesWhatTheSectionDoes(unittest.TestCase):
    CONCEPTS = [c for c in ("functional-quality-attrs", "tradeoffs-risks-measurable", "cohesion-coupling-layers",
                            "ports-adapters-domain-dep", "bounded-contexts-ubiquitous", "entities-vo-services",
                            "c4-flow-adr", "apis-events-debt-compat") for _ in range(3)]
    ABSOLUTE = re.compile(r"\b(siempre|nunca|jam[aá]s|todos?|todas?|ning[uú]n[oa]?|nada|solo|[uú]nicamente)\b", re.I)
    STOP = set("el la los las un una lo al del a con contra de desde en entre hacia hasta para por segun sin sobre "
               "y e o u ni pero que no mas muy como cuando si su sus se es son ser esta este esa ese cual qué".split())

    def bank(self) -> list[dict]:
        return exam_bank.bank_for("architecture-ddd-decisions")

    def words(self, text: str) -> set[str]:
        return {w[:6] for w in re.findall(r"\w+", text.lower()) if len(w) > 2 and w not in self.STOP}

    def test_the_key_is_not_found_by_length_or_place(self) -> None:
        ranks = Counter()
        for q in self.bank():
            lengths = [len(o) for o in q["options"]]
            key = lengths[q["correctIndex"]]
            ranks[1 + sum(1 for i, n in enumerate(lengths) if i != q["correctIndex"] and n >= key)] += 1
        self.assertEqual(dict(ranks), {1: 6, 2: 6, 3: 6, 4: 6}, "key length ranks, 1 = longest")
        places = Counter(q["correctIndex"] for q in self.bank())
        self.assertEqual(dict(places), {0: 6, 1: 6, 2: 6, 3: 6}, "keys stay spread over the four places")

    def test_the_key_does_not_echo_the_stem(self) -> None:
        """Clang: picking the option that repeats the stem's words must not beat chance."""
        hits = 0.0
        for q in self.bank():
            stem = self.words(q["question"])
            shared = [len(stem & self.words(o)) for o in q["options"]]
            if shared[q["correctIndex"]] == max(shared):
                hits += 1 / shared.count(max(shared))
        self.assertLessEqual(hits, 6, "picking the option that echoes the stem scores above the 6 of 24 of chance")

    def test_concepts_size_and_explanations(self) -> None:
        bank = self.bank()
        self.assertEqual([q["concept"] for q in bank], self.CONCEPTS, "each item keeps its concept slot")
        for q in bank:
            with self.subTest(q["question"][:40]):
                self.assertGreaterEqual(len(q["explanation"]), 200, "the explanation must say why each distractor fails")
                self.assertFalse(any(self.ABSOLUTE.search(o) for o in q["options"]), "an absolute in an option is a cue")

    def test_items_the_review_named(self) -> None:
        blob = json.dumps(self.bank(), ensure_ascii=False)
        for gone in ("salary band", "color de UI", "plan de marketing", "color del logo", "versión de Python",
                     "Solo píxeles", "Quieres evitar tests", "Invierte la dependencia y acopla"):
            with self.subTest(gone):
                self.assertNotIn(gone, blob, f"{gone!r} came back")
        dip = [q for q in self.bank() if "SQLAlchemy" in q["question"]]
        self.assertEqual(len(dip), 1, "one item on the coupled domain")
        self.assertIn("conviene aplicar DIP", dip[0]["options"][dip[0]["correctIndex"]], "DIP is the fix, not the breach")


if __name__ == "__main__":
    unittest.main()
