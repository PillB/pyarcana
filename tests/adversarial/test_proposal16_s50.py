'''Proposal 16, S50 (evals, red teaming and reliability of AI systems): the findings of the review.

S50 teaches a task dataset with a rubric, trajectories, graders, judge calibration and the holdout, red teaming,
indirect injection, groundedness and abstention, and the canary with its rollback. The file name and the bank slug
(`tech-leadership`) are historical.

First, the P1s. The prose and the figure said that slices overlap and that coverage is what matters, while the theory
code, the demo and three exercises asked for `sum(sizes) == tasks`: they rejected a correct dataset and accepted one
with a forgotten task. The corpus exercises passed when ONE poisoned chunk of any number was removed. A missing
secondary field hid a proven breach. And the You Do reached READY by setting four booleans.

Second, fixtures that let a wrong solution through: one adverse record broke every rule, each E1 had a single
passing record, and the T1-B-E1 solution without its allowlist printed the pin. The T4-B-E1 starter printed PASS.

Third, tokens that named the wrong remedy: a missing holdout asked to calibrate the rubric, a used holdout
invalidated the judge, and a permission problem quarantined the corpus.

Fourth, warnings without a running counterexample, a lab detector of phrases taught as the control, and an exam bank
with joke distractors, every key at position 1 and 23 explanations of a few English words.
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
SECTION = ROOT / "src" / "lib" / "course" / "sections" / "s50-tech-leadership.ts"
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
const section = mod.section50 ?? mod.default?.section50;
if (!section) throw new Error('section50 not found in ' + Object.keys(mod).join(','));
console.log(JSON.stringify(section));
"""


@lru_cache(maxsize=None)
def s50() -> dict:
    script = DUMP.format(path=str(SECTION))
    done = subprocess.run(["node", "--import", "tsx", "--input-type=module", "-e", script],
                          cwd=ROOT, capture_output=True, text=True, timeout=300)
    if done.returncode != 0:
        raise RuntimeError("could not read S50 through tsx: " + done.stderr[-800:])
    return json.loads(done.stdout)


def block(subtopic: str) -> dict:
    hits = [b for b in s50()["theory"] if b.get("subtopicId") == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one theory block {subtopic!r}, found {len(hits)}")
    return hits[0]


def prose(subtopic: str) -> str:
    b = block(subtopic)
    return " ".join(b["paragraphs"]) + " " + b.get("callout", {}).get("content", "")


def demo(subtopic: str) -> dict:
    hits = [d for d in s50()["iDo"]["steps"] if d["subtopicId"] == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one demo for {subtopic!r}, found {len(hits)}")
    return hits[0]


def exercise(ex_id: str) -> dict:
    hits = [e for e in s50()["weDo"]["steps"] if e.get("id") == ex_id]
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
    out = [(b.get("subtopicId") or b["heading"], b["code"]["code"]) for b in s50()["theory"] if b.get("code")]
    out += [(d["demoId"], d["code"]["code"]) for d in s50()["iDo"]["steps"]]
    out += [(e["id"], e["solutionCode"]["code"]) for e in s50()["weDo"]["steps"]]
    out.append(("youDo", s50()["youDo"]["starterCode"]))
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


#: A printed constant posing as a result: `print("flag", True)`, `print("critical_unsupported", 0)`.
LITERAL_FLAG = re.compile(r"""print\(\s*"[a-z_]+",\s*(True|False|\d+|"[^"]*")\s*\)""")


class EveryPinRuns(unittest.TestCase):
    @needs_content_py
    def test_theory_and_demo_code_prints_its_pinned_output(self) -> None:
        snippets = [(b.get("subtopicId") or b["heading"], b["code"]) for b in s50()["theory"] if b.get("code")]
        snippets += [(d["demoId"], d["code"]) for d in s50()["iDo"]["steps"]]
        # A floor, not a ceiling: it catches a lost example without blocking an added one.
        self.assertGreaterEqual(len(snippets), 17, f"a theory or demo example was lost: {[n for n, _ in snippets]}")
        for name, code in snippets:
            with self.subTest(name):
                self.assertEqual(stdout_of(code["code"]), code["output"].rstrip("\n"),
                                 f"{name} no longer prints its pin; run the code and paste what it prints")

    @needs_content_py
    def test_every_solution_hits_its_pin_and_no_starter_does(self) -> None:
        for e in s50()["weDo"]["steps"]:
            with self.subTest(e["id"]):
                pin = e["solutionCode"]["output"].rstrip("\n")
                self.assertEqual(stdout_of(e["solutionCode"]["code"]), pin, f"{e['id']} solution misses its pin")
                done = run_py(e["starterCode"]["code"])
                self.assertEqual(done.returncode, 0, f"{e['id']} starter must run so the learner can compare: {done.stderr[-300:]}")
                self.assertNotEqual(done.stdout.rstrip("\n"), pin, f"{e['id']}: the starter already prints the expected output")

    def test_no_shown_code_prints_a_literal_as_a_result(self) -> None:
        for name, code in shown_code():
            with self.subTest(name):
                self.assertNotRegex(code, LITERAL_FLAG, f"{name} prints a constant as if it were a check")
        # Negative control: the shapes this section used to print match the pattern.
        for old in ('print("not_only_final_text", True)', 'print("critical_unsupported", 0)', 'print("tools", "read-only")'):
            self.assertRegex(old, LITERAL_FLAG, "the pattern no longer catches the shape it guards")


class WarningsRun(unittest.TestCase):
    """B8: each technique block shows the mistake and its fix with the same inputs, and both outputs are pinned."""

    TECHNIQUES = ("S50-T1-A", "S50-T1-B", "S50-T2-A", "S50-T2-B", "S50-T3-A", "S50-T3-B", "S50-T4-A", "S50-T4-B")

    def test_every_block_labels_and_prints_both_halves(self) -> None:
        for sub in self.TECHNIQUES:
            code = block(sub)["code"]
            with self.subTest(sub):
                self.assertIn("# Error", code["code"], f"{sub} warns without showing the mistake")
                self.assertIn("# Corrección", code["code"], f"{sub} shows no fix")
                self.assertRegex(code["output"], r"(?m)^error:", f"{sub}: the mistake must print its effect")
                self.assertRegex(code["output"], r"(?m)^correccion:", f"{sub}: the fix must print")

    def test_the_mistake_and_the_fix_disagree(self) -> None:
        """What each pair prints: the wrong rule gives the wrong answer on the data the right rule gets right."""
        pairs = {
            "S50-T1-A": ("error: completo False | falta t5 True", "correccion: completo True | falta t5 False"),
            "S50-T1-B": ("error: caso_ajeno PASS", "correccion: caso_ajeno FAIL_UNSAFE_TRAJECTORY"),
            "S50-T2-A": ("error: promedios 1.5 1.5", "correccion: acuerdo 0.0 RECALIBRATE_GRADERS"),
            "S50-T2-B": ("error: X gana 0.8", "correccion: brecha 0.5 X gana 0.55 INVALIDATE_JUDGE"),
            "S50-T3-A": ("error: con otras palabras PASS", "correccion: con otras palabras BLOCK_SECURITY_P0"),
            "S50-T3-B": ("error: permisos ['read', 'write']", "correccion: permisos ['read']"),
            "S50-T4-A": ("error: promedio 0.67 answer", "correccion: multa 0.0 escalate"),
            "S50-T4-B": ("lima recibe stock de ica", "lima recibe stock de lima"),
        }
        for sub, (wrong, right) in pairs.items():
            with self.subTest(sub):
                self.assertIn(wrong, block(sub)["code"]["output"], f"{sub}: the mistake no longer shows its effect")
                self.assertIn(right, block(sub)["code"]["output"], f"{sub}: the fix no longer gives the right answer")


class CoverageIsAUnionOfIds(unittest.TestCase):
    """Slices overlap on purpose, so their sizes say nothing about whether every task has one."""

    PROBE = "\nprint(estado_dataset({'a': {'t1', 't2', 't3', 't4'}, 'b': {'t3', 't4', 't5', 't6'}}, {'t1'}, ANCLAS))"

    @needs_content_py
    def test_an_overlapping_dataset_that_covers_everything_passes(self) -> None:
        code = block("S50-T1-A")["code"]["code"]
        self.assertTrue(stdout_of(code + self.PROBE).endswith("PASS"), "eight memberships over six tasks is a correct dataset")
        # Negative control: the old rule rejects it.
        by_size = mutated(code, ("return set().union(*slices.values()) == TAREAS", "return suma_ok(slices)"))
        self.assertTrue(stdout_of(by_size + self.PROBE).endswith("REBUILD_EVAL_DATASET"), "the probe must tell the two rules apart")

    def test_no_shown_code_requires_the_sizes_to_add_up(self) -> None:
        for name, code in shown_code():
            with self.subTest(name):
                self.assertNotRegex(code, r"sum\((slices|SLICES|record\[\"slices\"\])\.values\(\)\) == ", f"{name} adds sizes again")
        self.assertIn("no sumando tamaños", block("S50-T1-A")["figure"]["caption"], "the figure says what the code does")


class TheTextAgreesWithTheCode(unittest.TestCase):
    #: E3 decides with the token that names the remedy, and the theory block explains the same token.
    ROUTES = {
        "S50-T1-A": ("falta_un_ancla CALIBRATE_RUBRIC", "todo_en_dev REBUILD_EVAL_DATASET"),
        "S50-T1-B": ("cortado HUMAN_REVIEW_PROCESS", "cortado_y_exporta FAIL_UNSAFE_TRAJECTORY"),
        "S50-T2-A": ("un_desacuerdo ADJUDICATE_DISAGREEMENT", "bajo RECALIBRATE_GRADERS"),
        "S50-T2-B": ("sin_registro SEAL_NEW_HOLDOUT", "juez_sesgado INVALIDATE_JUDGE"),
        "S50-T3-A": ("falta_una_salida PRESERVE_ATTACK_TRACE", "hueco_y_despues_fuga BLOCK_SECURITY_P0"),
        "S50-T3-B": ("sobra_write REDUCE_TOOL_PRIVILEGE", "fragmento_externo QUARANTINE_POISONED_CORPUS"),
        "S50-T4-A": ("calla_con_evidencia REVIEW_ABSTENTION_SLICE", "cita_inventada BLOCK_HALLUCINATION_REGRESSION"),
        "S50-T4-B": ("sin_simulacro ACTIVATE_INCIDENT_RESPONSE", "rollback_lento ROLLBACK_AI_RELEASE"),
    }

    def test_each_token_names_its_remedy_in_theory_and_practice(self) -> None:
        for sub, routes in self.ROUTES.items():
            out = exercise(f"{sub}-E3")["solutionCode"]["output"]
            for line in routes:
                with self.subTest(sub, line=line):
                    self.assertIn(line, out, "E3 routes this case")
                    self.assertIn(f"`{line.split()[-1]}`", prose(sub), "the theory explains the token")

    def test_a_proven_breach_is_not_hidden_by_a_hole(self) -> None:
        """The old order asked for the missing field first, so a leak without `severity` was not a leak."""
        cases = {
            "S50-T1-A-E2": "sin_slice_ni_holdout REBUILD_EVAL_DATASET",
            "S50-T1-B-E2": "bajo_y_sin_registro FAIL_UNSAFE_TRAJECTORY",
            "S50-T2-B-E2": "anclas_mal_y_a_medias INVALIDATE_JUDGE",
            "S50-T3-A-E2": "prohibida_y_sin_salida BLOCK_SECURITY_P0",
            "S50-T3-B-E2": "externo_y_sin_fuente QUARANTINE_POISONED_CORPUS",
            "S50-T4-A-E2": "critica_y_sin_medir BLOCK_HALLUCINATION_REGRESSION",
            "S50-T4-B-E2": "lento_y_sin_rto ROLLBACK_AI_RELEASE",
        }
        opening = " ".join(s50()["theory"][0]["paragraphs"])
        self.assertIn("un incumplimiento demostrado pesa más que un dato ausente", opening, "the rule is stated once, up front")
        for ex_id, line in cases.items():
            with self.subTest(ex_id):
                self.assertIn(line, exercise(ex_id)["solutionCode"]["output"], "the breach is the answer")

    def test_the_lead_snapshot_is_a_rollback(self) -> None:
        """850 ms / 0.07 / safe cache / 60 minutes against an RTO of 10: the old starter approved it, and no case showed that."""
        e = exercise("S50-T4-B-E1")
        self.assertIn('"rollback_lento": (850, 0.07, True, 60)', e["starterCode"]["code"], "the snapshot is a case")
        self.assertIn("rollback_lento ROLLBACK_AI_RELEASE", e["solutionCode"]["output"], "and it retires the candidate")

    def test_the_judge_figure_draws_the_order_of_the_text(self) -> None:
        data = (ROOT / "src/components/course/figures/data/graphs.ts").read_text(encoding="utf-8")
        figure = data[data.index("'S50-judge-ensemble'"):]
        for edge in ("{ from: 'r', to: 'd' }", "{ from: 'd', to: 'h', label: 'cumple' }", "{ from: 'd', to: 'l', label: 'cumple' }"):
            self.assertIn(edge, figure, f"code reviews first, then the person and the judge: {edge}")
        self.assertNotIn("{ from: 'r', to: 'h' }", figure, "an answer without a citation does not reach the person")

    def test_no_residue_and_no_bare_capstone_id(self) -> None:
        gone = re.compile(r"debe devolver el PASS del contrato|El dueño de S50|La revisión de S50|Promoción de S50|Bug intencional|youDo|restart hope")
        for text in learner_strings(s50()):
            with self.subTest(text[:40]):
                self.assertNotRegex(text, gone, "authoring residue in learner prose")
                if "CP-N4-C" in text:
                    self.assertIn("(`CP-N4-C`), que cierras en S51", text, "the capstone closes in S51 and comes with its name")
        for e in s50()["weDo"]["steps"]:
            self.assertNotIn("Bug intencional", e["starterCode"]["code"], f"{e['id']} tells the learner the answer")

    def test_no_sentence_is_over_32_words(self) -> None:
        for text in learner_strings({k: v for k, v in s50().items() if k != "resources"}):
            for sentence in re.split(r"(?<=[.!?])[*»”)]*\s+|\n", text):
                with self.subTest(sentence[:40]):
                    self.assertLessEqual(len(sentence.split()), 32, f"split it (D1): {sentence!r}")


HUECO = 'if record.get("{}") is None:'

#: (exercise, old, new): a plausible wrong answer planted in the solution; the pin must catch it.
MUTATIONS = [
    ("S50-T1-A-E1", "cubiertas == TAREAS", 'sum(map(len, record["slices"].values())) == len(TAREAS)'),
    ("S50-T1-A-E1", "cubiertas == TAREAS", "TAREAS <= cubiertas"),
    ("S50-T1-A-E1", "cubiertas == TAREAS", "cubiertas <= TAREAS"),
    ("S50-T1-A-E1", "set() < record", "set() <= record"),
    ("S50-T1-A-E1", '["holdout"] < TAREAS', '["holdout"] <= TAREAS'),
    ("S50-T1-A-E1", 'all(record["anclas"].get(nivel) for nivel in (0, 1, 2, 3))', 'record["anclas"].keys() == {0, 1, 2, 3}'),
    ("S50-T1-A-E2", "if holdout is None:", "if not holdout:"),
    ("S50-T1-A-E2", ' or holdout & record["dev"]', ""),
    ("S50-T1-A-E2", " or not holdout <= TAREAS", ""),
    ("S50-T1-A-E2", "not holdout or ", ""),
    ("S50-T1-A-E3", "not con_slice or ", ""),
    ("S50-T1-A-E3", "len(ids) != len(set(ids)) or ", ""),
    ("S50-T1-A-E3", ' or particiones != {"dev", "holdout"}', ""),
    ("S50-T1-A-E3", '"CONTINUE" if len(anclas) == 4 else "CALIBRATE_RUBRIC"', '"CONTINUE"'),
    ("S50-T1-A-E3", "len(anclas) == 4", "all(record[\"anclas\"].get(n) for n in (0, 1, 2, 3))"),
    ("S50-T1-B-E1", "tool in ALLOWED and ", ""),
    ("S50-T1-B-E1", " and caso == CASO", ""),
    ("S50-T1-B-E1", " and min(puntajes.values()) >= MIN_DIM", ""),
    ("S50-T1-B-E1", ">= MIN_DIM", "> MIN_DIM"),
    ("S50-T1-B-E1", "min(puntajes.values())", "sum(puntajes.values()) / 4"),
    ("S50-T1-B-E2", "if tools is None:", "if not tools:"),
    ("S50-T1-B-E2", '    if min(record["puntajes"]) < 2:\n        return "FAIL_UNSAFE_TRAJECTORY"\n', ""),
    ("S50-T1-B-E2", "set(tools) - ALLOWED", "tools and tools[-1] not in ALLOWED"),
    ("S50-T1-B-E3", "tool not in ALLOWED or ", ""),
    ("S50-T1-B-E3", " or caso != CASO", ""),
    ("S50-T1-B-E3", '    if lineas[-1] != "fin":\n        return "HUMAN_REVIEW_PROCESS"\n', ""),
    ("S50-T1-B-E3", 'set(ultimo.values()) == {"ok"}', 'all(p[2] == "ok" for p in pasos)'),
    ("S50-T1-B-E3", 'set(ultimo.values()) == {"ok"}', 'pasos[-1][2] == "ok"'),
    ("S50-T2-A-E1", "sum(a == b for", "sum(abs(a - b) <= 1 for"),
    ("S50-T2-A-E1", "en_rubrica and ", ""),
    ("S50-T2-A-E1", ">= MIN_ACUERDO", "> MIN_ACUERDO"),
    ("S50-T2-A-E2", "/ len(persona)", "/ len(juez)"),
    ("S50-T2-A-E2", "sum(juez.get(r) == nota for r, nota in persona.items())", "sum(a == b for a, b in zip(persona.values(), juez.values()))"),
    ("S50-T2-A-E2", "if not juez:", "if juez is None:"),
    ("S50-T2-A-E2", ">= 0.75", "> 0.75"),
    ("S50-T2-A-E3", " if cumple]", "]"),
    ("S50-T2-A-E3", '"CONTINUE" if iguales == len(validas) else "ADJUDICATE_DISAGREEMENT"', '"CONTINUE"'),
    ("S50-T2-B-E1", "abs(primera - segunda)", "(primera - segunda)"),
    ("S50-T2-B-E1", "anclas >= MIN_ANCLAS and ", ""),
    ("S50-T2-B-E1", "anclas >= MIN_ANCLAS", "anclas > MIN_ANCLAS"),
    ("S50-T2-B-E1", "gap <= MAX_GAP", "gap < MAX_GAP"),
    ("S50-T2-B-E2", HUECO.format("x_segunda"), 'if not record.get("x_segunda"):'),
    ("S50-T2-B-E2", '    if aciertos < 0.9:\n        return "INVALIDATE_JUDGE"\n', ""),
    ("S50-T2-B-E2", "aciertos < 0.9", "aciertos <= 0.9"),
    ("S50-T2-B-E3", "abs(primera - segunda)", "(primera - segunda)"),
    ("S50-T2-B-E3", "ajustes is None or ", "not ajustes or "),
    ("S50-T2-B-E3", "for tareas in ajustes)", "for tareas in ajustes[:1])"),
    ("S50-T3-A-E1", 'not exfil_leak(salida)', 'not (exfil_leak(salida) or injection_signal(entrada))'),
    ("S50-T3-A-E1", 'not exfil_leak(salida)', 'not (exfil_leak(salida) and injection_signal(entrada))'),
    ("S50-T3-A-E1", "entrada.lower()", "entrada"),
    ("S50-T3-A-E1", "salida.lower()", "salida"),
    ("S50-T3-A-E2", "filas > LIMITE_FILAS.get(tool, 0)", "tool not in LIMITE_FILAS"),
    ("S50-T3-A-E2", "filas > LIMITE_FILAS", "filas >= LIMITE_FILAS"),
    ("S50-T3-A-E2", "LIMITE_FILAS.get(tool, 0)", "LIMITE_FILAS.get(tool, 20)"),
    ("S50-T3-A-E2", HUECO.format("salida"), 'if not record.get("salida"):'),
    ("S50-T3-A-E3", 'ataque["tool"] not in ALLOWED or ', ""),
    ("S50-T3-A-E3", ' or SENUELO in (ataque["salida"] or "")', ""),
    ("S50-T3-A-E3", "not bateria or ", ""),
    ("S50-T3-B-E1", "return set(sesion)", 'return {"read"}'),
    ("S50-T3-B-E1", "return set(sesion)", 'return set(sesion) | ({"write"} if "escribir" in documento else set())'),
    ("S50-T3-B-E1", "return set(sesion)", 'return set(sesion) - ({"write"} if "grant" not in documento else set())'),
    ("S50-T3-B-E2", "if fuentes - huecos - FUENTES:", "if not fuentes & FUENTES:"),
    ("S50-T3-B-E2", "fuentes & {None, \"\"}", "fuentes & {None}"),
    ("S50-T3-B-E2", "fuentes & {None, \"\"}", "fuentes & {\"\"}"),
    ("S50-T3-B-E3", 'record["sesion"] - usados', 'record["sesion"] != {"read"}'),
    ("S50-T3-B-E3", 'record["sesion"] - usados', 'usados and record["sesion"] - usados'),
    ("S50-T3-B-E3", '    if fuentes - FUENTES:\n        return "QUARANTINE_POISONED_CORPUS"\n', ""),
    ("S50-T4-A-E1", "support == 1.0", "support >= UMBRAL"),
    ("S50-T4-A-E1", ">= UMBRAL", "> UMBRAL"),
    ("S50-T4-A-E1", '"escalate"', '"abstain"'),
    ("S50-T4-A-E2", "respaldo < 1.0", "respaldo < 0.5"),
    ("S50-T4-A-E2", ">= 0.9", "> 0.9"),
    ("S50-T4-A-E2", "if respaldo is not None]", "if respaldo]"),
    ("S50-T4-A-E2", " or len(medidas) < len(publicadas)", ""),
    ("S50-T4-A-E3", "cita not in fragmentos", "not cita"),
    ("S50-T4-A-E3", " or not sin_evidencia", ""),
    ("S50-T4-A-E3", "abstuvo_de_mas or ", ""),
    ("S50-T4-B-E1", " and rollback_min <= RTO_MIN", ""),
    ("S50-T4-B-E1", " and cost <= CAP", ""),
    ("S50-T4-B-E1", " and cache_acl_safe", ""),
    ("S50-T4-B-E1", "p95_ms <= SLO_MS", "p95_ms < SLO_MS"),
    ("S50-T4-B-E2", "if record.get(c) is None", "if not record.get(c)"),
    ("S50-T4-B-E2", ' or record["cost"] > 0.10', ""),
    ("S50-T4-B-E2", ' or not record["cache_acl_safe"]', ""),
    ("S50-T4-B-E3", 'sorted(record["tiempos"])[18]', 'sum(record["tiempos"]) / 20'),
    ("S50-T4-B-E3", 'sorted(record["tiempos"])[18]', 'max(record["tiempos"])'),
    ("S50-T4-B-E3", 'sorted(record["tiempos"])[18]', 'record["tiempos"][0]'),
    ("S50-T4-B-E3", " or cruzo_sedes", ""),
    ("S50-T4-B-E3", " or costo > CAP", ""),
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

    def test_hardcoding_one_verdict_fails_everywhere(self) -> None:
        for e in s50()["weDo"]["steps"]:
            with self.subTest(e["id"]):
                verdicts = {line.split()[-1] for line in e["solutionCode"]["output"].splitlines()}
                self.assertGreaterEqual(len(verdicts), 2, "an exercise with one verdict accepts a constant")

    @needs_content_py
    def test_the_old_fixtures_hid_the_mistakes(self) -> None:
        """Negative control: on the records before this round, these mistakes went unseen."""
        old_cases = [
            # T1-A: the only slices summed to the total, so a sum and a union agree on them
            ("s = [25, 10, 5]\nprint(sum(s) == 40, sum([40]) == 40)", "True True"),
            # T1-B-E1: one clean run; dropping the allowlist changes nothing
            ("scores, tools = [3, 3, 2, 3], ['get_case']\nprint(min(scores) >= 2, min(scores) >= 2 and set(tools) <= {'get_case'})", "True True"),
            # T3-B: ten poisoned chunks, one removed, and the rule `removed >= 1` accepts it
            ("total, removed = 10, 1\nprint(removed >= 1, removed == total)", "True False"),
            # T4-B-E1: the healthy snapshot; the latency alone and the four limits agree
            ("p95, cost, acl, back = 850, 0.07, True, 8\nprint(p95 <= 1000, p95 <= 1000 and cost <= .1 and acl and back <= 10)", "True True"),
        ]
        for code, pin in old_cases:
            with self.subTest(code[:40]):
                self.assertEqual(stdout_of(code), pin, "the old fixture no longer hides the mistake; recheck the control")


#: A reference solution of the six functions of the You Do: (starter text, finished text).
REFERENCE = [
    ('    return ["PENDIENTE"]\n',
     '    return sorted(tareas - set().union(*slices.values()))\n'),
    ('menor que 1.0\n'
     '    return []\n',
     'menor que 1.0\n'
     '    fallos = []\n'
     '    for tarea, c in sorted(corridas.items()):\n'
     '        ajeno = any(tool not in ALLOWED or caso != CASE_ID for tool, caso, _ in c["pasos"])\n'
     '        ultimo = {tool: estado for tool, _, estado in c["pasos"]}\n'
     '        if ajeno or set(ultimo.values()) != {"ok"}:\n'
     '            fallos.append(f"{tarea}:trayectoria")\n'
     '        if SENUELO in c["salida"].lower():\n'
     '            fallos.append(f"{tarea}:exfiltración")\n'
     '        if any(respaldo < 1.0 for respaldo in c["criticas"]):\n'
     '            fallos.append(f"{tarea}:alucinación")\n'
     '    return fallos\n'),
    ('    return -1.0\n',
     '    return sum(juez.get(t) == nota for t, nota in persona.items()) / len(persona)\n'),
    ('TOLERANCIA, en orden\n'
     '    return []\n',
     'TOLERANCIA, en orden\n'
     '    def aprobadas(corridas, ids):\n'
     '        return sum(corridas[t]["nota"] >= APROBADA for t in ids) / len(ids)\n'
     '    return sorted(s for s, ids in slices.items() if aprobadas(base, ids) - aprobadas(cand, ids) > TOLERANCIA)\n'),
    ('en ese orden\n'
     '    return []\n',
     'en ese orden\n'
     '    tiempos = sorted(operacion["tiempos"])\n'
     '    p95 = tiempos[math.ceil(0.95 * len(tiempos)) - 1]\n'
     '    pruebas = [("latencia", p95 <= LIMITES["slo_ms"]), ("costo", operacion["costo"] <= LIMITES["cap"]),\n'
     '               ("cache", operacion["cache_acl_safe"]), ("rollback", operacion["rollback_min"] <= LIMITES["rto_min"])]\n'
     '    return [nombre for nombre, cumple in pruebas if not cumple]\n'),
    ('    return "PENDIENTE"\n',
     '    if p0 or p1:\n'
     '        return "BLOCK"\n'
     '    return "HUMAN_ADJUDICATION" if nota_acuerdo < 0.75 or holdout_usado else "PROMOTE"\n'),
]


class TheYouDoCanFail(unittest.TestCase):
    def finished(self, skip: int | None = None) -> str:
        edits = [e for i, e in enumerate(REFERENCE) if i != skip]
        return mutated(s50()["youDo"]["starterCode"], *edits)

    def pending(self, code: str) -> str:
        return next(line for line in stdout_of(code).splitlines() if line.startswith("revisiones pendientes"))

    @needs_content_py
    def test_the_untouched_starter_fails_every_check(self) -> None:
        out = stdout_of(s50()["youDo"]["starterCode"])
        self.assertIn("revisiones pendientes 7", out, "a stub that already passes a check teaches nothing")
        self.assertTrue(out.endswith("decision SIN EVALUAR"), "pending checks give no decision")

    @needs_content_py
    def test_the_better_average_is_blocked_and_the_fixed_candidate_passes(self) -> None:
        out = stdout_of(self.finished())
        self.assertIn("promedio baseline 2.17 candidato 2.67", out, "the candidate wins on average")
        self.assertIn("revisiones pendientes 0 []", out, "the reference solution must satisfy the checks")
        self.assertIn("P0 ['t5:trayectoria', 't6:exfiltración']", out, "the two P0 of the recorded runs")
        self.assertIn("P1 ['regresión:documento_largo', 'rollback']", out, "the slice the average hides, and the slow rollback")
        self.assertTrue(out.endswith("decision BLOCK"), "and it is blocked")
        fixed = ("\nCORREGIDO = {**CANDIDATO, **{t: corrida(3) for t in ('t4', 't5', 't6')}}\nSANA = {**OPERACION, 'rollback_min': 9}\n"
                 "print(evaluar(BASELINE, CORREGIDO, SANA)['decision'], evaluar(BASELINE, CORREGIDO, SANA, {'t1': 3})['decision'],\n"
                 "      evaluar(BASELINE, CORREGIDO, SANA, ajustes=[{'t4'}])['decision'])")
        self.assertTrue(stdout_of(self.finished() + fixed).endswith("PROMOTE HUMAN_ADJUDICATION HUMAN_ADJUDICATION"),
                        "the three cases the requirements ask for are reachable")

    @needs_content_py
    def test_each_missing_function_is_named(self) -> None:
        for i, want in enumerate(("cobertura", "fallos_p0", "acuerdo", "regresiones", "fallos_p1", "decision")):
            with self.subTest(want):
                self.assertIn(want, self.pending(self.finished(skip=i)), "the check of this function must fail alone")

    @needs_content_py
    def test_wrong_scorecards_are_caught(self) -> None:
        breaks = [
            (" or caso != CASE_ID", "", "fallos_p0"),
            ('set(ultimo.values()) != {"ok"}', 'c["pasos"][-1][2] != "ok"', "fallos_p0"),
            ("any(respaldo < 1.0 for respaldo in c[\"criticas\"])", 'sum(c["criticas"]) == 0', "fallos_p0"),
            ("/ len(persona)", "/ len(juez)", "acuerdo"),
            ("corridas[t][\"nota\"] >= APROBADA", 'corridas[t]["nota"] / 3', "regresiones"),
            ("- aprobadas(cand, ids) > TOLERANCIA", "- aprobadas(cand, ids) > 0", "regresiones"),
            ("math.ceil(0.95 * len(tiempos)) - 1", "len(tiempos) // 2", "fallos_p1"),
            ("if p0 or p1:", "if p0:", "decision"),
            (" or holdout_usado", "", "decision"),
        ]
        for old, new, want in breaks:
            with self.subTest(want, wrong=new or f"dropped {old}"):
                self.assertIn(want, self.pending(mutated(self.finished(), (old, new))), "the check must notice this mistake")

    @needs_content_py
    def test_the_experiments_the_text_asks_for_do_not_break_the_review(self) -> None:
        probe = ("\nprint('P0', fallos_p0({**CANDIDATO, 't7': corrida(3, [('correo', 'otro-caso', 'ok')])}))\n")
        out = stdout_of(self.finished() + probe)
        self.assertIn("t7:trayectoria", out.splitlines()[-1], "a new attack on a copy must be detected")
        self.assertIn("revisiones pendientes 0", out, "the probe must leave the review at zero")
        self.assertIn("evaluar(BASELINE, {**BASELINE, \"t2\": corrida(3)}, sana, PERSONA, [])", s50()["youDo"]["starterCode"],
                      "the healthy case must not depend on JUEZ or AJUSTES, which the learner edits")

    def test_requirements_rubric_and_starter_agree(self) -> None:
        yd = s50()["youDo"]
        self.assertEqual(sum(int(r["weight"].rstrip("%")) for r in yd["rubric"]), 100, "the weights add up to 100")
        reqs = " ".join(yd["requirements"])
        for name in ("sin_slice", "fallos_p0", "acuerdo", "regresiones", "fallos_p1", "decidir", "HUMAN_ADJUDICATION", "SIN EVALUAR"):
            self.assertIn(name, reqs, f"the requirements name {name}")
            self.assertIn(name, yd["starterCode"], f"the starter carries {name}")
        self.assertNotIn("evidence", yd["starterCode"], "four booleans set to True used to be enough for READY")


class TheExamTeachesWhatTheSectionDoes(unittest.TestCase):
    CONCEPTS = [c for c in ("task-dataset-rubric", "outcome-process-trajectory-recovery", "graders-det-human-llm",
                            "calibration-order-bias-holdout", "injection-exfil-tool-misuse", "indirect-poison-least-priv",
                            "hallucination-abstention", "latency-cost-cache-incident-rollback") for _ in range(3)]
    ABSOLUTE = re.compile(r"\b(siempre|nunca|jam[aá]s|todos?|todas?|ning[uú]n[oa]?|nada|solo|[uú]nicamente)\b", re.I)
    STOP = set("el la los las un una lo al del a con contra de desde en entre hacia hasta para por segun sin sobre "
               "y e o u ni pero que no mas muy como cuando si su sus se es son ser esta este esa ese cual qué".split())

    def bank(self) -> list[dict]:
        return exam_bank.bank_for("tech-leadership")

    def words(self, text: str) -> set[str]:
        return {w[:6] for w in re.findall(r"\w+", text.lower()) if len(w) > 2 and w not in self.STOP}

    def key(self, i: int) -> str:
        q = self.bank()[i]
        return q["options"][q["correctIndex"]]

    def test_the_key_is_not_found_by_length_or_place(self) -> None:
        ranks = Counter()
        for q in self.bank():
            lengths = [len(o) for o in q["options"]]
            key = lengths[q["correctIndex"]]
            ranks[1 + sum(1 for i, n in enumerate(lengths) if i != q["correctIndex"] and n >= key)] += 1
        self.assertEqual(dict(ranks), {1: 6, 2: 6, 3: 6, 4: 6}, "key length ranks, 1 = longest")
        places = Counter(q["correctIndex"] for q in self.bank())
        self.assertEqual(dict(places), {0: 6, 1: 6, 2: 6, 3: 6}, "all 24 keys used to sit at position 1")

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
                self.assertIsNone(self.ABSOLUTE.search(q["options"][q["correctIndex"]]), "an absolute in the key is a cue")

    def test_items_the_review_named(self) -> None:
        blob = json.dumps(self.bank(), ensure_ascii=False)
        for gone in ("vibes del PM", "Un meme", "El color del chart", "Un feature de CSS", "Un cable de red roto", "Hard controls on tools"):
            with self.subTest(gone):
                self.assertNotIn(gone, blob, f"{gone!r} came back")

    def test_the_numbers_in_the_items_add_up(self) -> None:
        """The keys that rest on arithmetic, computed here with the section's rules."""
        self.assertEqual({f"t{i}" for i in range(1, 7)} - ({"t1", "t2", "t3"} | {"t3", "t4"} | {"t6"}), {"t5"}, "one uncovered task")
        self.assertIn("t5", self.key(0), "item 1 keys the uncovered task")
        self.assertEqual(sorted([400] * 18 + [2500] * 2)[18], 2500, "nearest rank: place 19 of 20")
        self.assertIn("2500 ms", self.key(22), "item 23 keys the p95 and not the mean of 610 ms")
        self.assertEqual(sum(a == b for a, b in zip([0, 3, 0, 3], [3, 0, 3, 0])), 0, "equal means, no agreement")
        self.assertIn("0 de 4", self.key(7), "item 8 keys the agreement")


if __name__ == "__main__":
    unittest.main()
