'''Proposal 16, S49 (agents, tools and context engineering): the findings of the review.

The file name and the bank slug (`data-contracts`) are historical.

First, the P1s. The compaction exercises asked for `facts_before <= facts_after`, so every real compaction failed
and an invented fact passed, against the theory (`CRITICAL <= facts_after`). Human approval was asked for by name
prefix (`prod_`), so `send_email` ran unseen. The budget loop charged the step first and looked at the cap later, and
"goal not met yet" was reported as an exhausted budget. An empty retrieval was `ok`. The effect and its idempotency
key were written apart although the prose asked for one atomic write. The You Do turned READY by typing four `True`,
and no check of its functions could fail. PASS meant "keep the workflow", so no exercise ever accepted an agent.

Second, fixtures that let a wrong solution through: one adverse record broke every rule and each E1 had one record.

Third, two figures under the wrong heading, warnings without a counterexample, gate vocabulary, and an exam bank
with joke distractors and one-line explanations.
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
SECTION = ROOT / "src" / "lib" / "course" / "sections" / "s49-data-contracts.ts"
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
const section = mod.section49 ?? mod.default?.section49;
if (!section) throw new Error('section49 not found in ' + Object.keys(mod).join(','));
console.log(JSON.stringify(section));
"""


@lru_cache(maxsize=None)
def s49() -> dict:
    script = DUMP.format(path=str(SECTION))
    done = subprocess.run(["node", "--import", "tsx", "--input-type=module", "-e", script],
                          cwd=ROOT, capture_output=True, text=True, timeout=300)
    if done.returncode != 0:
        raise RuntimeError("could not read S49 through tsx: " + done.stderr[-800:])
    return json.loads(done.stdout)


def block(subtopic: str) -> dict:
    hits = [b for b in s49()["theory"] if b.get("subtopicId") == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one theory block {subtopic!r}, found {len(hits)}")
    return hits[0]


def prose(subtopic: str) -> str:
    b = block(subtopic)
    return " ".join(b["paragraphs"]) + " " + b.get("callout", {}).get("content", "")


def demo(subtopic: str) -> dict:
    hits = [d for d in s49()["iDo"]["steps"] if d["subtopicId"] == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one demo for {subtopic!r}, found {len(hits)}")
    return hits[0]


def exercise(ex_id: str) -> dict:
    hits = [e for e in s49()["weDo"]["steps"] if e.get("id") == ex_id]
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
    out = [(b.get("subtopicId") or b["heading"], b["code"]["code"]) for b in s49()["theory"] if b.get("code")]
    out += [(d["demoId"], d["code"]["code"]) for d in s49()["iDo"]["steps"]]
    out += [(e["id"], e["solutionCode"]["code"]) for e in s49()["weDo"]["steps"]]
    out.append(("youDo", s49()["youDo"]["starterCode"]))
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


#: A printed constant posing as a result: `print("flag", True)` or `('1A-0' == '1A-0')`.
LITERAL_FLAG = re.compile(r"""print\(\s*"[a-z_]+",\s*(True|False)\s*\)|\('([^']+)' == '\2'\)""")

#: The rule of each exercise, planted wrong: (exercise, old, new). The pin must catch it.
ADV = "ventaja >= VENTAJA_MIN"
DIFF = 'record["agent_success"] - record["baseline_success"]'
SAME = "workflow.keys() != agente.keys()"
APPROVED = ' and record["approval"] != firma'
MUTATIONS = [
    ("S49-T1-A-E1", ADV, "ventaja > VENTAJA_MIN"),
    ("S49-T1-A-E1", ADV, "ventaja >= 0"),
    ("S49-T1-A-E1", ADV, "ventaja > 0"),
    ("S49-T1-A-E1", ' and bool(record["max_steps"])', ""),
    ("S49-T1-A-E2", "record.get(c) is None", "not record.get(c)"),
    ("S49-T1-A-E2", "record.get(c) is None", "c not in record"),
    ("S49-T1-A-E2", '("agent_success", "baseline_success")', '("agent_success",)'),
    ("S49-T1-A-E3", SAME, "len(workflow) != len(agente)"),
    ("S49-T1-A-E3", "not workflow or ", ""),
    ("S49-T1-A-E3", ADV, "ventaja > 0"),
    ("S49-T1-B-E1", "hechos == plan", "len(hechos) == len(plan)"),
    ("S49-T1-B-E1", "1 <= len(plan) <= MAX_STEPS", "len(plan) <= MAX_STEPS"),
    ("S49-T1-B-E1", "1 <= len(plan) <= MAX_STEPS", "1 <= len(plan)"),
    ("S49-T1-B-E1", 'record["route"] in RUTAS and ', ""),
    ("S49-T1-B-E1", ' and record["evaluator_pass"]', ""),
    ("S49-T1-B-E2", "vueltas[-1]", "vueltas[0]"),
    ("S49-T1-B-E2", " and len(vueltas) <= MAX_ITERS", ""),
    ("S49-T1-B-E2", "len(vueltas) <= MAX_ITERS", "len(vueltas) < MAX_ITERS"),
    ("S49-T1-B-E2", "if resultado is None:", "if not resultado:"),
    ("S49-T1-B-E3", 'len(plan["steps"]) > maximo', 'len(plan["steps"]) >= maximo'),
    ("S49-T1-B-E3", "rechazos >= MAX_ITERS or ", ""),
    ("S49-T1-B-E3", 'if maximo is None:\n        return "REPLAN_WITH_BOUNDS"', 'if plan is None:\n        return "REPLAN_WITH_BOUNDS"'),
    ("S49-T2-A-E1", 'if len(tool["actions"]) != 1:\n        return "SPLIT_TOOL_CONTRACT"\n', "pass\n"),
    ("S49-T2-A-E1", ' and "any" not in tool["params"].values()', ""),
    ("S49-T2-A-E1", '"*" not in tool["actions"] and ', ""),
    ("S49-T2-A-E1", 'len(tool["actions"]) != 1', 'len(tool["actions"]) != 1 or len(tool["params"]) > 2'),
    ("S49-T2-A-E2", 'tool.get("typed_errors") is None', 'not tool.get("typed_errors")'),
    ("S49-T2-A-E2", 'tool.get("typed_errors") is None', '"typed_errors" not in tool'),
    ("S49-T2-A-E2", ' or "any" in tool["params"].values()', ""),
    ("S49-T2-A-E3", " or abierto", ""),
    ("S49-T2-A-E3", " or sin_tipo", ""),
    ("S49-T2-A-E3", 'tool["actions"] == ["*"] or ', ""),
    ("S49-T2-A-E3", '.get("additionalProperties") is not False', '.get("additionalProperties") is True'),
    ("S49-T2-B-E1", '(not tool["efecto"] or bool(call["key"]))', 'bool(call["key"])'),
    ("S49-T2-B-E1", ' and (not tool["efecto"] or bool(call["key"]))', ""),
    ("S49-T2-B-E1", 'call["args"].keys() == tool["campos"]', 'call["args"].keys() >= tool["campos"]'),
    ("S49-T2-B-E1", 'call["args"].keys() == tool["campos"]', 'call["args"].keys() <= tool["campos"]'),
    ("S49-T2-B-E1", ' and tool["scope"] in GRANTED', ""),
    ("S49-T2-B-E2", 'log["status"] == "error" and kind is None', "kind is None"),
    ("S49-T2-B-E2", ' and log["effects"] <= 1', ""),
    ("S49-T2-B-E2", ' and log["effects"] <= 1', ' and log["effects"] == 1'),
    ("S49-T2-B-E2", "kind in CLASES and ", ""),
    ("S49-T2-B-E2", ' and log["effects"] == 0', ""),
    ("S49-T2-B-E3", "len(intentos) < MAX_INTENTOS", "len(intentos) <= MAX_INTENTOS"),
    ("S49-T2-B-E3", 'ultimo["error_kind"] == "retryable" and ', ""),
    ("S49-T2-B-E3", 'if len({intento["key"] for intento in intentos}) != 1:', "if False:"),
    ("S49-T3-A-E1", 'sum(h["tokens"] for h in hechos)', 'max(h["tokens"] for h in hechos)'),
    ("S49-T3-A-E1", "<= MAX_TOKENS", "< MAX_TOKENS"),
    ("S49-T3-A-E1", " and util", ""),
    ("S49-T3-A-E1", 'record["checkpoint"] >= record["ultimo_efecto"]', 'record["checkpoint"] > record["ultimo_efecto"]'),
    ("S49-T3-A-E1", ' and record["checkpoint"] >= record["ultimo_efecto"]', ""),
    ("S49-T3-A-E2", "if any(not", "if all(not"),
    ("S49-T3-A-E2", 'not h.get("provenance")', 'h.get("provenance") is None'),
    ("S49-T3-A-E2", "total <= MAX_TOKENS", "total <= MAX_TOKENS + 1"),
    ("S49-T3-A-E3", 'h["case_id"] == pedido["case_id"] and ', ""),
    ("S49-T3-A-E3", "not elegidos or ", ""),
    ("S49-T3-A-E3", ' or any(not h["fuente"] for h in elegidos)', ""),
    ("S49-T3-B-E1", 'CRITICAL <= record["facts_after"] and ', ""),
    ("S49-T3-B-E1", ' and record["facts_after"] <= record["facts_before"]', ""),
    ("S49-T3-B-E1", 'CRITICAL <= record["facts_after"]', 'record["facts_before"] <= record["facts_after"]'),
    ("S49-T3-B-E1", 'CRITICAL <= record["facts_after"]', '"case_id" in record["facts_after"]'),
    ("S49-T3-B-E2", 'record.get("last_known_good") not in CHECKPOINTS', 'not record.get("last_known_good")'),
    ("S49-T3-B-E2", 'CRITICAL <= record["facts_after"]', '"case_id" in record["facts_after"]'),
    ("S49-T3-B-E3", "despues.get(c) != antes[c]", "c not in despues"),
    ("S49-T3-B-E3", "despues.get(c) != antes[c]", "not despues.get(c)"),
    ("S49-T3-B-E3", ' if record["lkg"] in CHECKPOINTS else "REVIEW_COMPACTION_LOSS"', ""),
    ("S49-T4-A-E1", 'return "CONTINUE" if cabe', 'return "STOP_BUDGET_EXHAUSTED" if cabe'),
    ("S49-T4-A-E1", "all(usado[k] <= TECHO[k] for k in TECHO)", "all(usado[k] < TECHO[k] for k in TECHO)"),
    ("S49-T4-A-E1", "all(usado[k] <= TECHO[k] for k in TECHO)", 'usado["steps"] <= TECHO["steps"]'),
    ("S49-T4-A-E1", "all(usado[k] + SIGUIENTE[k] <= TECHO[k] for k in TECHO)", "all(usado[k] < TECHO[k] for k in TECHO)"),
    ("S49-T4-A-E2", "if max_cost is None:", "if not max_cost:"),
    ("S49-T4-A-E2", " and costo <= max_cost", ""),
    ("S49-T4-A-E2", " and tokens <= MAX_TOKENS", ""),
    ("S49-T4-A-E2", 'len(record["gastos"]) <= MAX_STEPS and ', ""),
    ("S49-T4-A-E3", 'sum(record["pendientes"]) <= queda', 'sum(record["pendientes"]) < queda'),
    ("S49-T4-A-E3", 'if sum(record["pendientes"][:1]) > queda:', "if False:"),
    ("S49-T4-A-E3", '["pendientes"][:1]) > queda', '["pendientes"]) > queda'),
    ("S49-T4-B-E1", APPROVED, ' and not record["approval"]'),
    ("S49-T4-B-E1", 'POLITICA[record["tool"]] == "aprobar"', 'record["tool"].startswith("prod_")'),
    ("S49-T4-B-E1", 'POLITICA[record["tool"]] == "aprobar" and ', ""),
    ("S49-T4-B-E1", ' and record["replayed_effects"] == 0', ""),
    ("S49-T4-B-E1", ' and record["network"] == "none"', ""),
    ("S49-T4-B-E2", "if repetidos is None:", "if not repetidos:"),
    ("S49-T4-B-E2", 'record["network"] != "none" or ', ""),
    ("S49-T4-B-E2", 'record["sensitive"] and ', ""),
    ("S49-T4-B-E2", " or (repetidos or 0) > 0", ""),
    ("S49-T4-B-E3", "reservados - hechos.keys()", "reservados"),
    ("S49-T4-B-E3", "if any(veces > 1 for veces in hechos.values()):", "if False:"),
    ("S49-T4-B-E3", "if dudosos:", "if False:"),
]


class EveryPinRuns(unittest.TestCase):
    @needs_content_py
    def test_theory_and_demo_code_prints_its_pinned_output(self) -> None:
        snippets = [(b.get("subtopicId") or b["heading"], b["code"]) for b in s49()["theory"] if b.get("code")]
        snippets += [(d["demoId"], d["code"]) for d in s49()["iDo"]["steps"]]
        # A floor, not a ceiling: it catches a lost example without blocking an added one.
        self.assertGreaterEqual(len(snippets), 17, f"a theory or demo example was lost: {[n for n, _ in snippets]}")
        for name, code in snippets:
            with self.subTest(name):
                self.assertEqual(stdout_of(code["code"]), code["output"].rstrip("\n"),
                                 f"{name} no longer prints its pin; run the code and paste what it prints")

    @needs_content_py
    def test_every_solution_hits_its_pin_and_no_starter_does(self) -> None:
        for e in s49()["weDo"]["steps"]:
            with self.subTest(e["id"]):
                pin = e["solutionCode"]["output"].rstrip("\n")
                self.assertEqual(stdout_of(e["solutionCode"]["code"]), pin, f"{e['id']} solution misses its pin")
                done = run_py(e["starterCode"]["code"])
                self.assertEqual(done.returncode, 0, f"{e['id']} starter must run so the learner can compare: {done.stderr[-300:]}")
                self.assertNotEqual(done.stdout.rstrip("\n"), pin, f"{e['id']}: the starter already prints the expected output")

    def test_no_shown_code_prints_a_literal_flag(self) -> None:
        for name, code in shown_code():
            with self.subTest(name):
                self.assertNotRegex(code, LITERAL_FLAG, f"{name} prints a constant as if it were a check")
        self.assertRegex('print("ok", True)', LITERAL_FLAG, "the pattern no longer catches the shape it guards")


class WarningsRun(unittest.TestCase):
    """B8: each technique block shows the mistake and its fix, and both outputs are pinned."""

    def test_every_block_labels_and_prints_both_halves(self) -> None:
        for sub in [f"S49-T{t}-{s}" for t in "1234" for s in "AB"]:
            code = block(sub)["code"]
            with self.subTest(sub):
                self.assertIn("# Error", code["code"], f"{sub} warns without showing the mistake")
                self.assertIn("# Corrección", code["code"], f"{sub} shows no fix")
                self.assertRegex(code["output"], r"(?m)^error:", f"{sub}: the mistake must print its effect")
                self.assertRegex(code["output"], r"(?m)^correccion:", f"{sub}: the fix must print")

    @needs_content_py
    def test_the_key_and_the_effect_are_one_write(self) -> None:
        code = block("S49-T2-B")["code"]
        self.assertIn("error: borradores 2", code["output"], "a crash between the effect and its key repeats the effect")
        self.assertIn("correccion: borradores 1", code["output"], "one row holds the effect and its key")
        unkeyed = mutated(code["code"], ("clave TEXT PRIMARY KEY", "clave TEXT"))
        self.assertIn("correccion: borradores 2", stdout_of(unkeyed), "without the unique key the retry must show")

    @needs_content_py
    def test_the_budget_is_checked_before_spending(self) -> None:
        code = block("S49-T4-A")["code"]
        self.assertIn("error: techo 5, gastado 6", code["output"], "a late check notices a cost already paid")
        late = mutated(code["code"], ("usado[k] + POR_PASO[k] > techo[k]", "usado[k] > techo[k]"))
        self.assertNotEqual(stdout_of(late), code["output"], "a late check must not print the pin")

    @needs_content_py
    def test_an_empty_search_is_not_a_small_context(self) -> None:
        code = block("S49-T3-A")["code"]
        self.assertIn("multa RETRIEVE_MINIMUM_CONTEXT []", code["output"], "nothing found means nothing to answer with")
        old = mutated(code["code"], ("if not elegidos or any(", "if any("))
        self.assertIn("multa PASS []", stdout_of(old), "the control no longer shows the old behaviour")


class CompactionKeepsTheCriticalFacts(unittest.TestCase):
    """The P1: `facts_before <= facts_after` rejects every real compaction and accepts an invented fact."""

    @needs_content_py
    def test_a_compaction_that_drops_noise_passes(self) -> None:
        for ex_id, line in (("S49-T3-B-E1", "quita_ruido PASS"), ("S49-T3-B-E2", "completa PASS"), ("S49-T3-B-E3", "quita_registro CONTINUE")):
            with self.subTest(ex_id):
                self.assertIn(line, exercise(ex_id)["solutionCode"]["output"], "dropping noise is what compaction is for")
        e = exercise("S49-T3-B-E1")
        rule = 'CRITICAL <= record["facts_after"] and record["facts_after"] <= record["facts_before"]'
        old = stdout_of(mutated(e["solutionCode"]["code"], (rule, 'record["facts_before"] <= record["facts_after"]')))
        self.assertIn("quita_ruido RESTORE_LAST_KNOWN_GOOD", old, "the old rule no longer rejects a good compaction")
        self.assertIn("inventa_un_hecho PASS", old, "the old rule no longer accepts an invented fact")

    def test_theory_and_exercises_state_the_same_rule(self) -> None:
        self.assertIn("`CRITICAL <= facts_after`", prose("S49-T3-B"), "the text states the rule")
        for ex_id in ("S49-T3-B-E1", "S49-T3-B-E2"):
            self.assertIn('CRITICAL <= record["facts_after"]', exercise(ex_id)["solutionCode"]["code"], f"{ex_id} uses it")


class ApprovalComesFromAPolicy(unittest.TestCase):
    PROBE = 'print(gate("send_email", {}, None), gate("delete_case", {}, None), gate("tool_nueva", {}, None))'

    @needs_content_py
    def test_a_sensitive_tool_without_the_prefix_waits(self) -> None:
        code = block("S49-T4-B")["code"]
        self.assertIn("error: send_email PASS", code["output"], "the prefix rule lets the mail out")
        want = "REQUEST_HUMAN_APPROVAL REQUEST_HUMAN_APPROVAL SANDBOX_AND_STOP"
        self.assertTrue(stdout_of(code["code"] + "\n" + self.PROBE).endswith(want), "a policy table decides, and an unknown tool stops")

    def test_no_correct_code_guesses_the_risk_from_the_name(self) -> None:
        for name, code in shown_code():
            fix = code.split("# Corrección")[-1]
            with self.subTest(name):
                self.assertNotIn('startswith("prod_")', fix, "`send_email` has no such prefix")
                self.assertNotIn('startswith("cp-")', fix, "a well-shaped name is not a stored checkpoint")


class TheTextAgreesWithTheCode(unittest.TestCase):
    def test_each_figure_sits_beside_its_topic(self) -> None:
        want = {"S49-T1-A": "S49-workflow-agent", "S49-T1-B": "S49-bounded-loop", "S49-T2-A": "S49-tool-schema",
                "S49-T2-B": "S49-tool-effects", "S49-T3-B": "S49-context-budget"}
        for sub, fig in want.items():
            self.assertEqual(block(sub)["figure"]["id"], fig, f"{sub} shows the figure of another topic")

    def test_the_memory_figure_uses_the_numbers_of_the_code(self) -> None:
        data = (ROOT / "src/components/course/figures/data/misc.ts").read_text(encoding="utf-8")
        figure = data.split("'S49-context-budget'")[1].split("\n  },\n")[0]
        out = block("S49-T3-B")["code"]["output"]
        self.assertIn("antes 2600 tokens", out, "the memory before compaction")
        self.assertIn("1200 tokens", out, "the memory after compaction")
        for value in (2600, 2000, 1200):
            self.assertIn(f"value: {value}", figure, f"the figure no longer draws {value}")

    def test_an_agent_can_be_accepted(self) -> None:
        outputs = [exercise(f"S49-T1-A-E{n}")["solutionCode"]["output"] for n in (1, 2, 3)]
        for out, word in zip(outputs, ("PASS", "PASS", "CONTINUE")):
            self.assertIn(word, out, "the outcome is to choose, so some proposal must be accepted")
            self.assertIn("KEEP_DETERMINISTIC_WORKFLOW", out, "and some proposal must be refused")

    def test_a_goal_not_met_is_not_an_exhausted_budget(self) -> None:
        out = exercise("S49-T4-A-E1")["solutionCode"]["output"]
        self.assertIn("falta_trabajo CONTINUE", out, "there is margin and work left")
        self.assertIn("sin_tokens STOP_BUDGET_EXHAUSTED", out, "the next step does not fit in the tokens")

    def test_no_residue_and_no_gate_vocabulary(self) -> None:
        residue = re.compile(r"debe devolver el PASS del contrato|\bpromote\b|\bbreach\b|\bfail-closed\b|\bgod-?tool|El dueño de S49|conserva que", re.I)
        for text in learner_strings({k: v for k, v in s49().items() if k != "resources"}):
            self.assertNotRegex(text, residue, f"authoring residue: {text[:80]!r}")
        self.assertRegex("La revisión de S49-T2-A conserva que Cada tool", residue, "the pattern no longer catches the old text")

    def test_the_capstone_id_comes_with_its_name(self) -> None:
        hits = [t for t in learner_strings(s49()) if "CP-N4-C" in t]
        self.assertTrue(hits, "the project says which capstone it belongs to")
        for text in hits:
            self.assertIn("«Copiloto y Harness Auditable de Operaciones Multi-Agente con IA» (`CP-N4-C`), que cierras en S51", text, "a bare id")

    def test_no_sentence_is_over_32_words(self) -> None:
        for text in learner_strings({k: v for k, v in s49().items() if k != "resources"}):
            for sentence in re.split(r"(?<=[.!?])[*»”)]*\s+|\n", text):
                with self.subTest(sentence[:40]):
                    self.assertLessEqual(len(sentence.split()), 32, f"split it (D1): {sentence!r}")


class ExercisesCatchTheUsualMistake(unittest.TestCase):
    @needs_content_py
    def test_each_planted_mistake_changes_the_output(self) -> None:
        self.assertEqual({ex for ex, _, _ in MUTATIONS}, {e["id"] for e in s49()["weDo"]["steps"]}, "every exercise plants its usual mistakes")
        for ex_id, old, new in MUTATIONS:
            solution = exercise(ex_id)["solutionCode"]
            with self.subTest(ex_id, wrong=(new or f"dropped {old.strip()}")[:60]):
                self.assertEqual(escaped(solution["output"], mutated(solution["code"], (old, new))), "",
                    "the planted mistake still prints the pinned output, so the exercise does not detect it. "
                    "Next step: add a case that breaks only the rule this mistake skips.")

    def test_hardcoding_one_verdict_fails_everywhere(self) -> None:
        for e in s49()["weDo"]["steps"]:
            with self.subTest(e["id"]):
                verdicts = {line.split()[2 if e["id"].endswith("E1") else 1] for line in e["solutionCode"]["output"].splitlines()}
                self.assertGreaterEqual(len(verdicts), 2, "an exercise with one verdict accepts a constant")


#: A reference solution of the seven functions of the You Do: (starter text, finished text).
REFERENCE = [
    ('    return "PENDIENTE"\n',
     '    if workflow is None or agente is None:\n        return "RUN_AGENT_BASELINE"\n    if agente - workflow >= VENTAJA_MIN and max_steps:\n        return "AGENT_CANDIDATE"\n    return "KEEP_DETERMINISTIC_WORKFLOW"\n'),
    ('no coincide; si no, PASS\n    return "PASS"\n',
     'no coincide; si no, PASS\n    tool = TOOLS.get(llamada["tool"])\n    if tool is None:\n        return "SANDBOX_AND_STOP"\n    if sorted(llamada["args"]) != sorted(tool["campos"]) or tool["scope"] not in GRANTED:\n        return "DENY_TOOL_CALL"\n    if tool["efecto"] and not llamada["key"]:\n        return "DENY_TOOL_CALL"\n    if tool["regla"] == "aprobar" and firma != {"tool": llamada["tool"], "args": llamada["args"]}:\n        return "REQUEST_HUMAN_APPROVAL"\n    return "PASS"\n'),
    ('    return "escrito"\n',
     '    if clave in efectos:\n        return "ya estaba" if efectos[clave] == args else "DENY_TOOL_CALL"\n    efectos[clave] = args\n    return "escrito"\n'),
    ('en el orden de `techo`\n    return []\n',
     'en el orden de `techo`\n    return [k for k in techo if usado[k] + siguiente[k] > techo[k]]\n'),
    ('COMPACT_AND_CHECKPOINT o PASS\n    return "PASS"\n',
     'COMPACT_AND_CHECKPOINT o PASS\n    elegidos = [h for h in hechos if h["case_id"] == case_id and h["paso"] == paso]\n    if not elegidos or any(not h["fuente"] for h in elegidos):\n        return "RETRIEVE_MINIMUM_CONTEXT"\n    return "PASS" if sum(h["tokens"] for h in elegidos) <= max_tokens else "COMPACT_AND_CHECKPOINT"\n'),
    ('    return "PASS", memoria\n',
     '    quedan = {k: v for k, v in memoria.items() if k not in quitar}\n    if set(CRITICAL) <= quedan.keys():\n        return "PASS", quedan\n    return ("RESTORE_LAST_KNOWN_GOOD", checkpoint) if checkpoint else ("REVIEW_COMPACTION_LOSS", {})\n'),
    ('un valor vacío también falta\n    return []\n',
     'un valor vacío también falta\n    return [c for c in ("estado", "plazo", "fuente") if not borrador.get(c)]\n'),
]


class TheYouDoCanFail(unittest.TestCase):
    def finished(self, skip: int | None = None) -> str:
        edits = [e for i, e in enumerate(REFERENCE) if i != skip]
        return mutated(s49()["youDo"]["starterCode"], *edits)

    def pending(self, code: str) -> str:
        return next(line for line in stdout_of(code).splitlines() if line.startswith("revisiones pendientes"))

    @needs_content_py
    def test_the_untouched_starter_fails_every_check(self) -> None:
        out = stdout_of(s49()["youDo"]["starterCode"])
        self.assertIn("revisiones pendientes 9", out, "a stub that already passes a check teaches nothing")
        self.assertTrue(out.endswith("decision NO OFRECER"), "pending checks block the agent")

    @needs_content_py
    def test_a_finished_agent_stops_at_the_signature(self) -> None:
        out = stdout_of(self.finished())
        self.assertIn("revisiones pendientes 0 []", out, "the reference solution must satisfy the checks")
        self.assertTrue(out.endswith("decision REQUEST_HUMAN_APPROVAL send_email"), "the mail waits for a person")
        self.assertIn("workflow 2 agente 5 de 6 AGENT_CANDIDATE", out, "the ADR numbers are measured by the program")

    @needs_content_py
    def test_each_missing_function_is_named(self) -> None:
        for i, want in enumerate(("modo", "llamadas", "efecto_unico", "presupuesto", "contexto", "compactacion", "evaluador")):
            with self.subTest(want):
                self.assertIn(f"'{want}'", self.pending(self.finished(skip=i)), "the check of this function must fail")

    @needs_content_py
    def test_wrong_agents_are_caught(self) -> None:
        breaks = [
            ('firma != {"tool": llamada["tool"], "args": llamada["args"]}', "firma is None", "documento_hostil"),
            ('if efectos[clave] == args else "DENY_TOOL_CALL"', "if True else None", "efecto_unico"),
            ("usado[k] + siguiente[k] > techo[k]", "usado[k] > techo[k]", "presupuesto"),
            ('h["case_id"] == case_id and ', "", "contexto"),
            ("workflow is None or agente is None", "not workflow or not agente", "modo"),
        ]
        for old, new, want in breaks:
            with self.subTest(want):
                self.assertIn(f"'{want}'", self.pending(mutated(self.finished(), (old, new))), "the check must notice this mistake")

    def test_ready_is_not_typed_by_hand(self) -> None:
        code = s49()["youDo"]["starterCode"]
        self.assertNotRegex(code, r"evidence\s*=|READY", "four hand-written True used to certify the project")

    def test_requirements_rubric_and_starter_agree(self) -> None:
        yd = s49()["youDo"]
        self.assertEqual(sum(int(r["weight"].rstrip("%")) for r in yd["rubric"]), 100, "the weights add up to 100")
        self.assertNotIn("SLO", json.dumps(yd["rubric"]), "S49 does not teach SLOs, so it does not grade them")
        reqs = " ".join(yd["requirements"])
        for name in ("elegir_modo", "revisar_llamada", "aplicar", "techos_agotados", "armar_contexto", "compactar", "evaluar",
                     "REQUEST_HUMAN_APPROVAL", "STOP_BUDGET_EXHAUSTED", "RETRIEVE_MINIMUM_CONTEXT", "REVIEW_COMPACTION_LOSS"):
            self.assertIn(name, reqs, f"the requirements name {name}")
            self.assertIn(name, yd["starterCode"], f"the starter carries {name}")


class TheExamTeachesWhatTheSectionDoes(unittest.TestCase):
    CONCEPTS = [c for c in ("workflow-vs-agent", "routing-planner-evaluator", "single-responsibility-fns",
                            "schema-perms-idempotency-errors", "min-context-jit-checkpoints", "memory-compaction-lkg",
                            "stopping-budgets", "sandbox-human-approval-recovery") for _ in range(3)]
    ABSOLUTE = re.compile(r"\b(siempre|nunca|jam[aá]s|todos?|todas?|ning[uú]n[oa]?|nada|solo|[uú]nicamente)\b", re.I)
    STOP = set("el la los las un una lo al del a con contra de desde en entre hacia hasta para por segun sin sobre "
               "y e o u ni pero que no mas muy como cuando si su sus se es son ser esta este esa ese cual qué".split())

    def bank(self) -> list[dict]:
        return exam_bank.bank_for("data-contracts")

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
        self.assertEqual(dict(places), {0: 6, 1: 6, 2: 6, 3: 6}, "the key sits in each position six times")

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
                key = q["options"][q["correctIndex"]]
                self.assertIsNone(self.ABSOLUTE.search(key), f"an absolute in the key is a cue: {key!r}")

    def test_items_the_review_named(self) -> None:
        blob = json.dumps(self.bank(), ensure_ascii=False)
        for gone in ("color del theme", "learning rate", "La VPC", "Entrenar LoRA", "usuario parpadea", "mágicamente", "enforcea"):
            with self.subTest(gone):
                self.assertNotIn(gone, blob, f"{gone!r} came back")

    def test_the_numbers_in_the_items_add_up(self) -> None:
        """The keys that rest on arithmetic, computed here with the section's rules."""
        bank = self.bank()
        key = lambda i: bank[i]["options"][bank[i]["correctIndex"]]  # noqa: E731
        self.assertGreater(1200 + 900, 2000, "item 15 compares the sum with the cap")
        self.assertIn("Compactar", key(14), "item 15 keys the compaction")
        self.assertGreater(4 + 2, 5, "item 19: the next step passes the cap")
        self.assertIn("antes del siguiente paso", key(18), "item 19 stops before spending")
        self.assertTrue(2 <= 3 < 3 * 2, "item 21: one step fits and three do not")
        self.assertIn("reducir el alcance", key(20), "item 21 asks for less scope")


if __name__ == "__main__":
    unittest.main()
