'''Proposal 16, S52 (the final project): the findings of the review.

S52 joins the twelve earlier projects: it revalidates who the platform is for, signs the no-gos, connects six
contexts, keeps a person deciding, runs the tests and a timed recovery drill, and prepares the demo and the
evidence bundle. The file name and the bank slug (`career-strategy`) are historical. The review found five shapes.

First, the RTO was compared with the rollback. The theory says the RTO runs until the service is back; the demo,
the three exercises and the You Do checked `rollback_min <= rto_min`, so an hour of outage passed.

Second, the You Do declared READY from strings and booleans typed by hand (eight paths that did not exist,
`cp_final_passed`, `sections_complete`), and its last assert, `status in {"READY", "BLOCKED"}`, could not fail.

Third, the routing hid a known fault: with a missing field the exercises asked for the field, even when a P0 was
open or the service had been down too long. A layer with 0 tests run, an empty risk list and one owned risk out of
five also passed.

Fourth, fixtures that let a wrong solution through: every adverse record broke all the rules at once, and each E1
had one passing record.

Fifth, the exam bank: every key sat at position 1 and was the longest option, beside joke distractors.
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
SECTION = ROOT / "src" / "lib" / "course" / "sections" / "s52-career-strategy.ts"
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
const section = mod.section52 ?? mod.default?.section52;
if (!section) throw new Error('section52 not found in ' + Object.keys(mod).join(','));
console.log(JSON.stringify(section));
"""


@lru_cache(maxsize=None)
def s52() -> dict:
    script = DUMP.format(path=str(SECTION))
    done = subprocess.run(["node", "--import", "tsx", "--input-type=module", "-e", script],
                          cwd=ROOT, capture_output=True, text=True, timeout=300)
    if done.returncode != 0:
        raise RuntimeError("could not read S52 through tsx: " + done.stderr[-800:])
    return json.loads(done.stdout)


def block(subtopic: str) -> dict:
    hits = [b for b in s52()["theory"] if b.get("subtopicId") == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one theory block {subtopic!r}, found {len(hits)}")
    return hits[0]


def prose(subtopic: str) -> str:
    b = block(subtopic)
    return " ".join(b["paragraphs"]) + " " + b.get("callout", {}).get("content", "")


def demo(subtopic: str) -> dict:
    hits = [d for d in s52()["iDo"]["steps"] if d["subtopicId"] == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one demo for {subtopic!r}, found {len(hits)}")
    return hits[0]


def exercise(ex_id: str) -> dict:
    hits = [e for e in s52()["weDo"]["steps"] if e.get("id") == ex_id]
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
    out = [(b.get("subtopicId") or b["heading"], b["code"]["code"]) for b in s52()["theory"] if b.get("code")]
    out += [(d["demoId"], d["code"]["code"]) for d in s52()["iDo"]["steps"]]
    out += [(e["id"], e["solutionCode"]["code"]) for e in s52()["weDo"]["steps"]]
    out.append(("youDo", s52()["youDo"]["starterCode"]))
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


TECHNIQUES = ("S52-T1-A", "S52-T1-B", "S52-T2-A", "S52-T2-B", "S52-T3-A", "S52-T3-B", "S52-T4-A", "S52-T4-B")


class EveryPinRuns(unittest.TestCase):
    @needs_content_py
    def test_theory_and_demo_code_prints_its_pinned_output(self) -> None:
        snippets = [(b.get("subtopicId") or b["heading"], b["code"]) for b in s52()["theory"] if b.get("code")]
        snippets += [(d["demoId"], d["code"]) for d in s52()["iDo"]["steps"]]
        # A floor, not a ceiling: it catches a lost example without blocking an added one.
        self.assertGreaterEqual(len(snippets), 17, f"a theory or demo example was lost: {[n for n, _ in snippets]}")
        for name, code in snippets:
            with self.subTest(name):
                self.assertEqual(stdout_of(code["code"]), code["output"].rstrip("\n"),
                                 f"{name} no longer prints its pin; run the code and paste what it prints")

    @needs_content_py
    def test_every_solution_hits_its_pin_and_no_starter_does(self) -> None:
        for e in s52()["weDo"]["steps"]:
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
        # Negative control: a line this section used to print matches the pattern.
        self.assertRegex('print("match_is_fraud", False)', LITERAL_FLAG, "the pattern no longer catches the shape it guards")


class WarningsRun(unittest.TestCase):
    """B8: each technique block shows the mistake and its fix with the same inputs, and both outputs are pinned."""

    def test_every_block_labels_and_prints_both_halves(self) -> None:
        for sub in TECHNIQUES:
            code = block(sub)["code"]
            with self.subTest(sub):
                self.assertIn("# Error", code["code"], f"{sub} warns without showing the mistake")
                self.assertIn("# Corrección", code["code"], f"{sub} shows no fix")
                self.assertRegex(code["output"], r"(?m)^error:", f"{sub}: the mistake must print its effect")
                self.assertRegex(code["output"], r"(?m)^correccion:", f"{sub}: the fix must print")

    @needs_content_py
    def test_averaging_two_grades_hides_the_low_one(self) -> None:
        code = s52()["theory"][1]["code"]
        self.assertIn("error: promedio 82.5 aprueba True", code["output"], "95 and 70 average above the minimum of 80")
        self.assertIn("correccion: False ['copiloto_s51']", code["output"], "each grade is read by itself")
        both = mutated(code["code"], ('"proyecto_final": 95, "copiloto_s51": 70', '"proyecto_final": 79, "copiloto_s51": 80'))
        self.assertIn("correccion: False ['proyecto_final']", stdout_of(both), "the rule applies to both grades")

    @needs_content_py
    def test_an_edited_baseline_changes_its_fingerprint(self) -> None:
        code = block("S52-T1-A")["code"]
        self.assertIn("baseline intacta True\ncon un número editado False", code["output"], "the fingerprint reads the content")
        blind = mutated(code["code"], ("repr(datos).encode()", "str(len(datos)).encode()"))
        self.assertIn("con un número editado True", stdout_of(blind), "a fingerprint of the length would miss the edit")


class RecoveryIsNotRollback(unittest.TestCase):
    """NIST SP 800-34: the RTO bounds the time in recovery, not the time one recovery step took."""

    def test_the_rto_is_never_compared_with_the_rollback(self) -> None:
        wrong = re.compile(r"rollback_min(\"\])?\s*(<=|>)")
        for name, code in shown_code():
            if name == "S52-T3-B":
                code = code.split("# Corrección")[1]  # the error half shows the comparison on purpose
            with self.subTest(name):
                self.assertNotRegex(code, wrong, f"{name} closes the RTO clock when the rollback ends")
        self.assertRegex('record["rollback_min"] <= record["rto_min"]', wrong, "the pattern catches the old predicate")

    @needs_content_py
    def test_an_hour_of_outage_fails_even_with_a_fast_rollback(self) -> None:
        self.assertIn("error: rollback 8 min, cumple True\ncorreccion: recuperación 60 min, cumple False",
                      block("S52-T3-B")["code"]["output"], "the block contrasts the two clocks")
        e = exercise("S52-T3-B-E1")
        self.assertIn("rollback_rapido_servicio_lento NO_GO_RESILIENCE", e["solutionCode"]["output"], "the service was down 60 min")
        old = mutated(e["solutionCode"]["code"], ('a_tiempo = record["recovery_min"]', 'a_tiempo = record["rollback_min"]'))
        self.assertIn("rollback_rapido_servicio_lento PASS", stdout_of(old), "the old comparison approved it")

    @needs_content_py
    def test_only_a_copy_that_opened_counts(self) -> None:
        out = demo("S52-T3-B")["code"]["output"]
        self.assertIn("la copia está dañada", out, "the newest copy must fail to open")
        self.assertIn("pérdida de 3 h", out, "the loss is measured from the copy that was restored")
        intact = mutated(demo("S52-T3-B")["code"]["code"], ('copias[9]["texto"] = copias[9]["texto"][:-5]', "pass"))
        self.assertIn("pérdida de 1 h", stdout_of(intact), "with an intact copy the loss is one hour")


class TheTextAgreesWithTheCode(unittest.TestCase):
    def test_the_bundle_figure_sits_beside_the_bundle(self) -> None:
        self.assertNotIn("figure", block("S52-T1-A"), "the bundle figure was attached to the stakeholder table")
        self.assertEqual(block("S52-T4-B")["figure"]["id"], "S52-defense-evidence", "the bundle block draws the bundle")
        self.assertNotIn("`", block("S52-T4-B")["figure"]["caption"], "markdown in a caption is shown as typed")

    def test_eight_artifacts_with_one_name_each(self) -> None:
        """The theory said demo_video and the exercises said video, so evidence could not be cross-checked."""
        eight = {"architecture.md", "README", "ADR", "system_card", "model_card", "LICENSE", "demo_video", "defense_notes"}
        places = {"theory": block("S52-T4-B")["code"]["code"], "demo": demo("S52-T4-B")["code"]["code"],
                  "youDo": s52()["youDo"]["starterCode"]}
        places |= {f"E{n}": exercise(f"S52-T4-B-E{n}")["solutionCode"]["code"] for n in (1, 2, 3)}
        for name, code in places.items():
            with self.subTest(name):
                self.assertEqual({a for a in eight if f'"{a}"' in code}, eight, f"{name} renames or drops an artifact")

    def test_one_order_for_every_decision(self) -> None:
        self.assertIn("primero lo que ya se sabe que incumple, y después lo que falta", " ".join(s52()["theory"][1]["paragraphs"]),
                      "the reference block states the rule")
        self.assertIn("primero lo que ya se sabe que incumple y después lo que falta", s52()["weDo"]["intro"], "so does the practice")

    def test_the_final_project_is_glossed(self) -> None:
        self.assertIn("`CP-FINAL` es el nombre de este proyecto", s52()["theory"][0]["callout"]["content"], "an id needs its name")
        for text in learner_strings({k: v for k, v in s52().items() if k != "resources"}):
            if "CP-N4-C" in text:
                self.assertIn("copiloto auditable de S51", text, f"a bare id: {text[:80]!r}")

    def test_internal_words_are_gone(self) -> None:
        text = " ".join(learner_strings({k: v for k, v in s52().items() if k != "resources"}))
        for word in ("teatro", "breach", "fail-closed", "ownership", "debe devolver el PASS del contrato", "carrera defendible"):
            with self.subTest(word):
                self.assertNotIn(word, text, f"{word!r} is house vocabulary or an empty slogan")
        for e in s52()["weDo"]["steps"]:
            self.assertNotIn("solutionCode", e["starterCode"]["code"], f"{e['id']}: authoring residue in a starter")

    def test_the_dead_link_is_gone(self) -> None:
        urls = [d["url"] for d in s52()["resources"]["docs"]]
        self.assertNotIn("https://sre.google/sre-book/disaster-recovery/", urls, "that chapter does not exist in the book")
        self.assertIn("https://sre.google/sre-book/data-integrity/", urls, "the chapter that covers restores")

    def test_no_sentence_is_over_32_words(self) -> None:
        for text in learner_strings({k: v for k, v in s52().items() if k != "resources"}):
            for sentence in re.split(r"(?<=[.!?])[*»”)]*\s+|\n", text):
                with self.subTest(sentence[:40]):
                    self.assertLessEqual(len(sentence.split()), 32, f"split it (D1): {sentence!r}")


CONTRIB = 'return "CONTINUE" if contribucion else "RECORD_PERSONAL_CONTRIBUTION"'

#: (exercise, old, new): a plausible wrong answer planted in the solution; the pin must catch it.
MUTATIONS = [
    ("S52-T1-A-E1", 'all(record["jobs"].get(rol) for rol in ROLES)', 'len(record["jobs"]) >= 3'),
    ("S52-T1-A-E1", 'all(record["jobs"].get(rol) for rol in ROLES)', 'set(ROLES) <= record["jobs"].keys()'),
    ("S52-T1-A-E1", 'all(record["jobs"].get(rol) for rol in ROLES)', 'set(ROLES) == record["jobs"].keys()'),
    ("S52-T1-A-E1", 'METRICAS <= record["metrics"]', 'len(record["metrics"]) >= 2'),
    ("S52-T1-A-E1", " and sin_editar", ""),
    ("S52-T1-A-E2", "if record.get(campo) is None", "if not record.get(campo, 1)"),
    ("S52-T1-A-E2", "        metrics is not None and not METRICAS <= metrics,\n", ""),
    ("S52-T1-A-E2", "        firmada is not None and actual is not None and firmada != actual,\n", ""),
    ("S52-T1-A-E2", "        jobs is not None and not all(jobs.get(rol) for rol in ROLES),\n", ""),
    ("S52-T1-A-E3", " | (ahora - antes)", ""),
    ("S52-T1-A-E3", "(antes - ahora) | ", ""),
    ("S52-T1-A-E3", "not change_log.get(rol)", "rol not in change_log"),
    ("S52-T1-A-E3", " or not ROLES <= ahora", ""),
    ("S52-T1-B-E1", " and not NO_GO & record[\"uses\"]", ""),
    ("S52-T1-B-E1", 'not NO_GO & record["uses"]', '"real-pii" not in record["uses"]'),
    ("S52-T1-B-E1", "all(owner", "any(owner"),
    ("S52-T1-B-E1", "residual <= 4", "residual < 4"),
    ("S52-T1-B-E1", 'RESTRICCIONES <= record["constraints"] and ', ""),
    ("S52-T1-B-E2", "if not riesgos or None in riesgos", "if not all(riesgos)"),
    ("S52-T1-B-E2", "not riesgos or None in riesgos", "None in riesgos"),
    ("S52-T1-B-E2", 'NO_GO & record["uses"] or ', ""),
    ("S52-T1-B-E3", " or altos", ""),
    ("S52-T1-B-E3", " or any(not owner for owner, r in riesgos)", ""),
    ("S52-T1-B-E3", " or not riesgos", ""),
    ("S52-T1-B-E3", " or any(not r.isdigit() for owner, r in riesgos)", ""),
    ("S52-T2-A-E1", " and len(set(bases.values())) == len(bases)", ""),
    ("S52-T2-A-E1", 'evento.rsplit(".v", 1)[-1].isdigit()', 'evento.endswith(".v1")'),
    ("S52-T2-A-E1", " and con_version", ""),
    ("S52-T2-A-E1", "set(RUTA) <= bases.keys()", "len(bases) == 6"),
    ("S52-T2-A-E1", 'CONEXIONES <= record["probadas"]', 'record["total_pruebas"] >= 10'),
    ("S52-T2-A-E2", "for conexion in CONEXIONES if", "for conexion in pruebas if"),
    ("S52-T2-A-E2", " or len(set(bases.values())) < len(bases)", ""),
    ("S52-T2-A-E2", 'missing += [nombre for nombre, dueno in record["responsables"].items() if not dueno]', "pass"),
    ("S52-T2-A-E2", "join(sorted(missing))", "join(missing)"),
    ("S52-T2-A-E3", "        if int(ejecutadas) > 0:\n            comprobadas", "        if True:\n            comprobadas"),
    ("S52-T2-A-E3", 'if any(base != "db_" + contexto for contexto, base in accesos):', "if False:"),
    ("S52-T2-A-E3", "if int(fallidas) > 0", "if False"),
    ("S52-T2-B-E1", 'record["decide"] in PERSONAS and ', 'record["human_decides"] and '),
    ("S52-T2-B-E1", ' and record["documentos"] >= 1', ""),
    ("S52-T2-B-E1", 'not record["etiquetas"] & PROHIBIDAS', '"fraude" not in record["etiquetas"]'),
    ("S52-T2-B-E1", "meets_contract = decide_persona", 'meets_contract = record["borrador_rpa"] and decide_persona'),
    ("S52-T2-B-E2", "if record[campo] is None", "if not record[campo]"),
    ("S52-T2-B-E2", "decide is not None and documentos == 0", "documentos == 0"),
    ("S52-T2-B-E2", "        decide is not None and decide not in PERSONAS,\n", ""),
    ("S52-T2-B-E3", " or citas == 0", ""),
    ("S52-T2-B-E3", "actor not in PERSONAS or ", ""),
    ("S52-T2-B-E3", "if dato in PROHIBIDAS", 'if dato == "fraude"'),
    ("S52-T3-A-E1", " and not graves_abiertos", ""),
    ("S52-T3-A-E1", "g in GRAVES", 'g == "P0"'),
    ("S52-T3-A-E1", ' and e == "abierto"', ""),
    ("S52-T3-A-E1", "for capa in LAYERS)", "for capa in LAYERS[:5])"),
    ("S52-T3-A-E2", "suite.get(capa, (0, 0))[0] == 0", "suite.get(capa, (1, 0))[0] == 0"),
    ("S52-T3-A-E2", "suite.get(capa, (0, 0))[0] == 0", "capa not in suite"),
    ("S52-T3-A-E2", 'missing += [nombre for nombre, prueba in record["cerrados"].items() if not prueba]', "pass"),
    ("S52-T3-A-E3", 'if gravedad in {"P0", "P1"}', 'if gravedad == "P0"'),
    ("S52-T3-A-E3", 'if gravedad in {"P0", "P1"}', "if True"),
    ("S52-T3-A-E3", "if falta or any", "if any"),
    ("S52-T3-A-E3", " or any(ejecutadas.get(capa, 0) == 0 for capa in LAYERS)", ""),
    ("S52-T3-B-E1", 'a_tiempo = record["recovery_min"]', 'a_tiempo = record["rollback_min"]'),
    ("S52-T3-B-E1", 'record["availability"] >= record["slo"]', 'record["availability"] > record["slo"]'),
    ("S52-T3-B-E1", 'record["backup_age_h"] <= record["rpo_h"] and ', ""),
    ("S52-T3-B-E1", ' and record["disaster_exercise"]', ""),
    ("S52-T3-B-E2", "if record[campo] is None", "if not record[campo]"),
    ("S52-T3-B-E2", 'record["disaster_exercise"] is False', 'not record["disaster_exercise"]'),
    ("S52-T3-B-E2", "        copia is not None and copia > RPO_H,\n", ""),
    ("S52-T3-B-E3", 'bitacora.get("copia_restaurada")', 'bitacora.get("ultima_copia")'),
    ("S52-T3-B-E3", 'bitacora.get("servicio_ok")', 'bitacora.get("rollback_listo")'),
    ("S52-T3-B-E3", "> 240", ">= 240"),
    ("S52-T3-B-E3", "> 15", ">= 15"),
    ("S52-T4-A-E1", 'record["result_ttr_min"] < record', 'record["result_ttr_min"] <= record'),
    ("S52-T4-A-E1", " and sin_empeorar", ""),
    ("S52-T4-A-E1", 'record["demo_minutes"] <= 10', 'record["demo_minutes"] < 10'),
    ("S52-T4-A-E1", 'all(record["fuentes"].values())', 'bool(record["fuentes"]["ttr"])'),
    ("S52-T4-A-E2", ".strip()", ""),
    ("S52-T4-A-E2", "if record[campo] is None", "if not record[campo]"),
    ("S52-T4-A-E2", 'or record["demo_minutes"] > 10', ""),
    ("S52-T4-A-E3", '[median(antes["ttr"]), median(despues["ttr"])]', '[max(antes["ttr"]), min(despues["ttr"])]'),
    ("S52-T4-A-E3", '[median(antes["ttr"]), median(despues["ttr"])]', '[antes["ttr"][1], despues["ttr"][1]]'),
    ("S52-T4-A-E3", " or not mismos_casos", ""),
    ("S52-T4-A-E3", CONTRIB, 'return "CONTINUE"'),
    ("S52-T4-B-E1", "all(tamanos.get(nombre, 0) > 0 for nombre in OCHO)", "len(tamanos) >= 8"),
    ("S52-T4-B-E1", "all(tamanos.get(nombre, 0) > 0 for nombre in OCHO)", "set(OCHO) <= tamanos.keys()"),
    ("S52-T4-B-E1", "all(tamanos.get(nombre, 0) > 0 for nombre in OCHO)", "all(tamanos.values()) and len(tamanos) >= 8"),
    ("S52-T4-B-E1", ' and record["exit_code"] == 0', ""),
    ("S52-T4-B-E1", '["cpn4c_score"] >= 80', '["cpn4c_score"] > 80'),
    ("S52-T4-B-E2", "if record[campo] is None", "if not record[campo]"),
    ("S52-T4-B-E2", "any(nota is not None and nota < 80 for nota in notas)", "False"),
    ("S52-T4-B-E2", '        OCHO - record["artefactos"]\n        or (', "        ("),
    ("S52-T4-B-E3", "if int(tamano) > 0", "if True"),
    ("S52-T4-B-E3", ' or acta["revisa"] == acta["autor"]', ""),
    ("S52-T4-B-E3", " or (nota is not None and nota < 80)", ""),
]


class ExercisesCatchTheUsualMistake(unittest.TestCase):
    @needs_content_py
    def test_each_planted_mistake_changes_the_output(self) -> None:
        self.assertEqual({ex for ex, _, _ in MUTATIONS}, {e["id"] for e in s52()["weDo"]["steps"]},
                         "every exercise plants its usual mistakes")
        for ex_id, old, new in MUTATIONS:
            e = exercise(ex_id)
            sol, pin = e["solutionCode"]["code"], e["solutionCode"]["output"]
            with self.subTest(ex_id, wrong=(new or f"dropped {old.strip()}")[:60]):
                self.assertEqual(escaped(pin, mutated(sol, (old, new))), "",
                    "the planted mistake still prints the pinned output, so the exercise does not detect it. "
                    "Next step: add a case that breaks only the rule this mistake skips.")

    def test_a_known_fault_is_reported_before_a_missing_field(self) -> None:
        """The old E2 and E3 asked for the missing field and left an open P0 or a long outage unsaid."""
        both = {
            "S52-T1-A-E2": "editada_y_sin_trabajos REOPEN_CF1", "S52-T1-A-E3": "sin_razon_ni_confirmar REOPEN_CF1",
            "S52-T1-B-E2": "alto_y_sin_medir DECLARE_NO_GO", "S52-T1-B-E3": "sin_responsable_ni_medida DECLARE_NO_GO",
            "S52-T2-A-E2": "rojo_y_sin_ejecutar STOP_INTEGRATION_RELEASE", "S52-T2-A-E3": "ausente_y_en_rojo STOP_INTEGRATION_RELEASE",
            "S52-T2-B-E2": "fraude_sin_decision BLOCK_", "S52-T2-B-E3": "etiqueta_sin_decision BLOCK_",
            "S52-T3-A-E2": "falla_y_hueco BLOCK_", "S52-T3-A-E3": "p1_abierto_y_capa_en_cero BLOCK_",
            "S52-T3-B-E2": "lento_y_sin_anotar NO_GO_", "S52-T3-B-E3": "copia_vieja_y_no_vuelve NO_GO_",
            "S52-T4-A-E2": "larga_y_en_blanco REJECT_", "S52-T4-A-E3": "inventada_y_sin_contribucion REJECT_",
            "S52-T4-B-E2": "copiloto_bajo_y_sin_defensa BLOCK_", "S52-T4-B-E3": "sin_video_ni_defensa BLOCK_",
        }
        for ex_id, line in both.items():
            with self.subTest(ex_id):
                self.assertIn(line, exercise(ex_id)["solutionCode"]["output"], "a double failure pins the order of the checks")

    def test_hardcoding_the_first_verdict_fails_everywhere(self) -> None:
        for e in s52()["weDo"]["steps"]:
            if not e["id"].endswith("E1"):
                continue
            with self.subTest(e["id"]):
                verdicts = {line.split()[2] for line in e["solutionCode"]["output"].splitlines() if line.startswith("S52-")}
                self.assertEqual(len(verdicts), 2, "an E1 with one verdict accepts `meets_contract = True`")

    def test_the_reference_does_not_reject_the_right_design(self) -> None:
        """A good record of every kind: an extra context, version 2, a robot that is down, a P2 left open."""
        good = {
            "S52-T1-A-E1": "interesado_extra PASS", "S52-T2-A-E1": "contexto_extra PASS", "S52-T2-B-E1": "sin_borrador PASS",
            "S52-T2-B-E3": "sin_robot CONTINUE", "S52-T3-A-E1": "p2_abierto PASS", "S52-T3-B-E1": "justo_en_el_limite PASS",
            "S52-T3-B-E3": "sin_rollback CONTINUE", "S52-T4-B-E1": "archivo_adicional PASS",
        }
        for ex_id, line in good.items():
            with self.subTest(ex_id):
                self.assertIn(line, exercise(ex_id)["solutionCode"]["output"], "a legitimate case must pass")


#: One correct answer per function of the You Do. The learner sees only the holes.
PIECES = {
    "er": '''
def er(recibidos):
    limpio = sorted((r["case_id"], "".join(c for c in r["contacto"] if c.isdigit())) for r in recibidos)
    return [(a, b) for i, (a, ca) in enumerate(limpio) for b, cb in limpio[i + 1:] if ca == cb]
''',
    "relationship": '''
def relationship(parejas, casos):
    grafo = {c["case_id"]: set() for c in casos}
    for a, b in parejas:
        grafo[a].add(b)
        grafo[b].add(a)
    return {k: sorted(v) for k, v in grafo.items()}
''',
    "triage": '''
def triage(grafo):
    return sorted(grafo, key=lambda c: (-len(grafo[c]), c))
''',
    "copilot": '''
def copilot(case_id, grafo):
    cita = grafo[case_id]
    return {"case_id": case_id, "cita": cita, "propone": "revisar" if cita else "pedir_documento"}
''',
    "revisar_bitacora": '''
def revisar_bitacora(bitacora):
    citas, decidido = 0, False
    for actor, accion, dato in bitacora:
        if dato in PROHIBIDAS:
            return "BLOCK_AUTOMATED_RISK_DECISION"
        citas += accion == "cita"
        if accion == "decide":
            if actor not in PERSONAS or citas == 0:
                return "BLOCK_AUTOMATED_RISK_DECISION"
            decidido = True
    return "PASS" if decidido else "REQUEST_HUMAN_REVIEW"
''',
    "revisar_simulacro": '''
def revisar_simulacro(hechos):
    m = {k: int(v[:2]) * 60 + int(v[3:]) for k, v in hechos.items()}
    if "copia_restaurada" in m and m["caida"] - m["copia_restaurada"] > 240:
        return "NO_GO_RESILIENCE"
    if "servicio_ok" in m and m["servicio_ok"] - m["caida"] > 15:
        return "NO_GO_RESILIENCE"
    return "PASS" if {"copia_restaurada", "servicio_ok"} <= m.keys() else "RUN_DISASTER_EXERCISE"
''',
    "revisar_suite": '''
def revisar_suite(suite):
    if any(c["fallidas"] for c in suite.values()):
        return "BLOCK_FINAL_ON_P0_P1"
    corrio = all(suite.get(c, {"ejecutadas": 0})["ejecutadas"] for c in LAYERS)
    return "PASS" if corrio else "FIX_AND_RERUN_REGRESSION"
''',
}
DOSSIER = '''
EXPEDIENTE.update(interesados={"ops": "a", "relationship": "b", "privacy": "c"}, contribucion="yo hice esto",
                  trade_off={"elegi": "x", "descarte": "y", "perdi": "z"})
'''
FILES = '''
Path("entrega").mkdir()
for nombre in OCHO:
    (Path("entrega") / nombre).write_text("contenido", encoding="utf-8")
'''
SPLIT = "corrida = correr(CASOS)\nprint(CASE_ID"


class TheYouDoCanFail(unittest.TestCase):
    def outcome(self, pieces: dict | None = None, setup: str = DOSSIER + FILES) -> tuple[str, str]:
        code = s52()["youDo"]["starterCode"]
        self.assertEqual(code.count(SPLIT), 1, "the starter's closing lines moved; update SPLIT")
        head, tail = code.split(SPLIT)
        out = stdout_of(head + "".join((PIECES if pieces is None else pieces).values()) + setup + SPLIT + tail)
        pending, decision = out.splitlines()[-2:]
        return pending.removeprefix("revisiones pendientes "), decision.removeprefix("decision ")

    @needs_content_py
    def test_the_untouched_starter_lists_ten_holes(self) -> None:
        out = stdout_of(s52()["youDo"]["starterCode"])
        self.assertIn("revisiones pendientes 10 ", out, "every review fails before the learner writes anything")
        self.assertTrue(out.endswith("decision BLOCK_INCOMPLETE_EVIDENCE_BUNDLE"), f"an empty project was approved: {out[-80:]!r}")

    @needs_content_py
    def test_ready_needs_another_persons_grade(self) -> None:
        self.assertEqual(self.outcome(), ("0 []", "SCHEDULE_TECHNICAL_DEFENSE"), "complete work still needs the defence")
        for grades, want in (((80, 88), "READY"), ((79, 95), "BLOCK_INCOMPLETE_EVIDENCE_BUNDLE"), ((84, None), "SCHEDULE_TECHNICAL_DEFENSE")):
            with self.subTest(grades):
                setup = DOSSIER + FILES + f"NOTAS.update(copiloto_s51={grades[0]}, defensa_final={grades[1]})\n"
                self.assertEqual(self.outcome(setup=setup)[1], want, "each grade is read by itself")

    @needs_content_py
    def test_the_files_are_read_from_disk(self) -> None:
        self.assertEqual(self.outcome(setup=DOSSIER)[0], "1 ['carpeta']", "no folder, no bundle: paths typed by hand used to pass")
        empty = FILES + 'Path("entrega/LICENSE").write_text("")\n'
        self.assertEqual(self.outcome(setup=DOSSIER + empty)[0], "1 ['carpeta']", "an empty file documents nothing")
        self.assertEqual(self.outcome(setup=FILES)[0], "1 ['expediente']", "a blank contribution is a hole")

    @needs_content_py
    def test_each_missing_or_wrong_function_is_named(self) -> None:
        for name in PIECES:
            with self.subTest(missing=name):
                rest = {k: v for k, v in PIECES.items() if k != name}
                self.assertNotEqual(self.outcome(pieces=rest)[0], "0 []", f"{name} can stay unwritten")
        wrong = [
            ("er", 'if c.isdigit()', "if True", "er"),
            ("triage", "(-len(grafo[c]), c)", "len(grafo[c])", "triage"),
            ("copilot", '"revisar" if cita else "pedir_documento"', '"revisar"', "copilot"),
            ("revisar_bitacora", " or citas == 0", "", "bitacora"),
            ("revisar_simulacro", 'm["servicio_ok"] - m["caida"] > 15', 'm.get("rollback_listo", 0) - m["caida"] > 15', "simulacro"),
            ("revisar_simulacro", 'm["servicio_ok"] - m["caida"] > 15', 'm["servicio_ok"] - m["caida"] >= 15', "simulacro"),
            ("revisar_suite", 'return "PASS" if corrio else "FIX_AND_RERUN_REGRESSION"', 'return "PASS"', "suite"),
        ]
        for name, old, new, review in wrong:
            with self.subTest(wrong=name):
                pending = self.outcome(pieces={**PIECES, name: mutated(PIECES[name], (old, new))})[0]
                self.assertIn(f"'{review}'", pending, f"the wrong {name} passed its review")

    def test_no_graduation_flag_is_typed_by_hand(self) -> None:
        code = s52()["youDo"]["starterCode"]
        for gone in ("cp_final_passed", "sections_complete", "hitl_chain_ok", "milestones", 'in {"READY", "BLOCKED"}'):
            self.assertNotIn(gone, code, f"{gone}: the learner certified the conclusion")

    def test_requirements_rubric_and_starter_agree(self) -> None:
        yd = s52()["youDo"]
        self.assertEqual(sum(int(r["weight"].rstrip("%")) for r in yd["rubric"]), 100, "the weights add up to 100")
        reqs = " ".join(yd["requirements"])
        for token in ("READY", "BLOCK_INCOMPLETE_EVIDENCE_BUNDLE", "SCHEDULE_TECHNICAL_DEFENSE"):
            self.assertIn(token, reqs, f"the requirements name {token}")
            self.assertIn(token, yd["starterCode"], f"the starter can produce {token}")
        for name in PIECES:
            self.assertIn(f"`{name}`", reqs, f"the requirements do not ask for {name}")


class TheExamTeachesWhatTheSectionDoes(unittest.TestCase):
    CONCEPTS = [c for c in ("stakeholders-jobs-success-cf1", "changes-constraints-risks-nogo", "bounded-apis-events",
                            "data-models-rpa-rag-human", "tests-evals-redteam-perf", "slo-backup-rollback-disaster",
                            "demo-cv-narrative", "arch-readme-cards-license-video-defense") for _ in range(3)]
    ABSOLUTE = re.compile(r"\b(siempre|nunca|jam[aá]s|todos?|todas?|ning[uú]n[oa]?|nada|solo|[uú]nicamente)\b", re.I)
    STOP = set("el la los las un una lo al del a con contra de desde en entre hacia hasta para por segun sin sobre "
               "y e o u ni pero que no mas muy como cuando si su sus se es son ser esta este esa ese cual qué".split())

    def bank(self) -> list[dict]:
        return exam_bank.bank_for("career-strategy")

    def words(self, text: str) -> set[str]:
        return {w[:6] for w in re.findall(r"\w+", text.lower()) if len(w) > 2 and w not in self.STOP}

    def test_the_key_is_not_found_by_length_or_place(self) -> None:
        ranks = Counter()
        for q in self.bank():
            lengths = [len(o) for o in q["options"]]
            key = lengths[q["correctIndex"]]
            ranks[1 + sum(1 for i, n in enumerate(lengths) if i != q["correctIndex"] and n >= key)] += 1
        self.assertEqual(dict(ranks), {1: 6, 2: 6, 3: 6, 4: 6}, "key length ranks, 1 = longest; it used to be 1 in all 24")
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
                self.assertFalse(any(self.ABSOLUTE.search(o) for o in q["options"]), "an absolute in an option is a cue")

    def test_items_the_review_named(self) -> None:
        blob = json.dumps(self.bank(), ensure_ascii=False)
        for gone in ("Número de memes", "Likes en redes", "El color del logo", "La playlist", "Borrar el firewall",
                     "Hard constraints.", "ER ≠ fraud/kinship claims."):
            with self.subTest(gone):
                self.assertNotIn(gone, blob, f"{gone!r} came back")

    def test_the_numbers_in_the_items_add_up(self) -> None:
        bank = self.bank()
        keys = {q["question"]: q["options"][q["correctIndex"]] for q in bank}
        outage = [k for s, k in keys.items() if "termina a las 10:08" in s]
        self.assertEqual([k[:10] for k in outage], [f"{11 * 60 - 10 * 60} minutos"], "10:00 to 11:00, not the rollback")
        loss = [k for s, k in keys.items() if "otra de las 06:00" in s]
        self.assertEqual(10 - 6, 4, "10:00 minus the copy that opened")
        self.assertTrue(loss and loss[0].startswith("Cuatro horas"), "the copy that did not open does not count")


if __name__ == "__main__":
    unittest.main()
