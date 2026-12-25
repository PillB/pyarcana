'''Proposal 16, S51 (observability, governance and UX of the copilot): the findings of the review.

S51 teaches traces, cost and redaction, a version registry, change control, SLOs per slice, incidents, confirmation
of effects, and an accessible panel with a human appeal. The file name and the bank slug (`integrator-final`) are
historical.

First, the P1s. The cost multiplied the tokens of the retrieved documents by the model price, on top of the prompt
that already carries them, while the theory beside it said that retrieval is billed apart. Four We Do families
routed a record in another way than their theory: an incomplete trace was quarantined, an empty owner opened an
incident, a panel with no appeal failed accessibility. The export was clean with one redacted field, whatever was
left in it. `global-admin-read` passed as least privilege, any `copilot-*` as the last good version, and the request
itself said whether it needed confirmation. The You Do shipped finished helpers that no line checked.

Second, fixtures that let a wrong solution through: every E1 had one passing record and every adverse record broke
all the rules at once, so checking one of them was enough.

Third, evidence typed into the record (`pii_in_trace`, `immutable`, `audit_append_only`, `owners_assigned`) where
the lesson promises to compute it, and an exam bank with joke distractors and every key at position 1.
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
SECTION = ROOT / "src" / "lib" / "course" / "sections" / "s51-integrator-final.ts"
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
const section = mod.section51 ?? mod.default?.section51;
if (!section) throw new Error('section51 not found in ' + Object.keys(mod).join(','));
console.log(JSON.stringify(section));
"""


@lru_cache(maxsize=None)
def s51() -> dict:
    script = DUMP.format(path=str(SECTION))
    done = subprocess.run(["node", "--import", "tsx", "--input-type=module", "-e", script],
                          cwd=ROOT, capture_output=True, text=True, timeout=300)
    if done.returncode != 0:
        raise RuntimeError("could not read S51 through tsx: " + done.stderr[-800:])
    return json.loads(done.stdout)


def block(subtopic: str) -> dict:
    hits = [b for b in s51()["theory"] if b.get("subtopicId") == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one theory block {subtopic!r}, found {len(hits)}")
    return hits[0]


def prose(subtopic: str) -> str:
    b = block(subtopic)
    return " ".join(b["paragraphs"]) + " " + b.get("callout", {}).get("content", "")


def demo(subtopic: str) -> dict:
    hits = [d for d in s51()["iDo"]["steps"] if d["subtopicId"] == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one demo for {subtopic!r}, found {len(hits)}")
    return hits[0]


def exercise(ex_id: str) -> dict:
    hits = [e for e in s51()["weDo"]["steps"] if e.get("id") == ex_id]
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
    out = [(b.get("subtopicId") or b["heading"], b["code"]["code"]) for b in s51()["theory"] if b.get("code")]
    out += [(d["demoId"], d["code"]["code"]) for d in s51()["iDo"]["steps"]]
    out += [(e["id"], e["solutionCode"]["code"]) for e in s51()["weDo"]["steps"]]
    out.append(("youDo", s51()["youDo"]["starterCode"]))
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


#: A printed constant posing as a result: `print("flag", True)` or `("ok" == "ok")`.
LITERAL_FLAG = re.compile(r"""print\([^)\n]*"[^"\n]*",\s*(True|False)\s*\)|\(?(['"])([^'"\n]+)\2\s*==\s*\2\3\2""")


class EveryPinRuns(unittest.TestCase):
    @needs_content_py
    def test_theory_and_demo_code_prints_its_pinned_output(self) -> None:
        snippets = [(b.get("subtopicId") or b["heading"], b["code"]) for b in s51()["theory"] if b.get("code")]
        snippets += [(d["demoId"], d["code"]) for d in s51()["iDo"]["steps"]]
        # A floor, not a ceiling: it catches a lost example without blocking an added one.
        self.assertGreaterEqual(len(snippets), 17, f"a theory or demo example was lost: {[n for n, _ in snippets]}")
        for name, code in snippets:
            with self.subTest(name):
                self.assertEqual(stdout_of(code["code"]), code["output"].rstrip("\n"),
                                 f"{name} no longer prints its pin; run the code and paste what it prints")

    @needs_content_py
    def test_every_solution_hits_its_pin_and_no_starter_does(self) -> None:
        for e in s51()["weDo"]["steps"]:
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
        for bad in ('print("cf5_freeze", True)', "print('a', 'x' == 'x')"):
            self.assertRegex(bad, LITERAL_FLAG, "the pattern no longer catches the shape it guards")


class WarningsRun(unittest.TestCase):
    """B8: each technique block shows the mistake and its fix with the same inputs, and both outputs are pinned."""

    TECHNIQUES = tuple(f"S51-T{n}-{letter}" for n in (1, 2, 3, 4) for letter in "AB")

    def test_every_block_labels_and_prints_both_halves(self) -> None:
        for sub in self.TECHNIQUES:
            code = block(sub)["code"]
            with self.subTest(sub):
                self.assertIn("# Error", code["code"], f"{sub} warns without showing the mistake")
                self.assertIn("# Corrección", code["code"], f"{sub} shows no fix")
                self.assertRegex(code["output"], r"(?m)^error:", f"{sub}: the mistake must print its effect")
                self.assertRegex(code["output"], r"(?m)^correccion:", f"{sub}: the fix must print")

    @needs_content_py
    def test_the_contrast_formula_matches_the_wcag_examples(self) -> None:
        """Understanding 1.4.3: black on white is 21:1, and a computed ratio is not rounded."""
        code = block("S51-T4-B")["code"]["code"]
        probe = ('\nprint([round(contraste(a, "#ffffff"), 2) for a in ("#000000", "#ffffff", "#767676", "#777777")],'
                 ' contraste("#777777", "#ffffff") >= 4.5, contraste("#767676", "#ffffff") >= 4.5)')
        self.assertTrue(stdout_of(code + probe).endswith("[21.0, 1.0, 4.54, 4.48] False True"), "the formula drifted from WCAG")

    @needs_content_py
    def test_an_edited_audit_line_breaks_the_chain(self) -> None:
        code = block("S51-T2-B")["code"]
        self.assertIn("correccion: tras editar False", code["output"], "an edit must show")
        unchained = mutated(code["code"], ("(previo + evento)", "(evento)"), ('"previo": previo}', '"previo": "x"}'))
        self.assertNotIn("correccion: tras editar False", stdout_of(unchained), "without the previous digest nothing shows")


class CostIsPricedByWhatIsBilled(unittest.TestCase):
    """The lead: retrieval tokens were multiplied by the model price, on top of the prompt that contains them."""

    def test_the_text_and_the_numbers_agree(self) -> None:
        out = block("S51-T1-B")["code"]["output"]
        self.assertIn("error: 1900 tokens, USD 0.0038", out, "the wrong sum counts 400 tokens twice")
        self.assertIn("correccion: 1500 tokens, USD 0.0068", out, "1200 in, 300 out and two queries")
        self.assertEqual(round((1200 * 0.002 + 300 * 0.008) / 1000 + 2 * 0.001, 6), 0.0068, "the pin by hand")
        self.assertIn("Viajan **dentro** del prompt", prose("S51-T1-B"), "say why the documents are not added again")
        self.assertIn("La búsqueda de documentos se cobra aparte", prose("S51-T1-B"), "retrieval has its own price")

    def test_no_shown_code_prices_retrieved_tokens(self) -> None:
        for name, code in shown_code():
            fixed = code.split("# Corrección", 1)[-1]
            with self.subTest(name):
                self.assertNotRegex(fixed, r'(retr_t|retrieved_tokens"\]|retrieval_tokens"\])', f"{name} adds the documents again")

    @needs_content_py
    def test_more_searches_cost_more_with_the_same_tokens(self) -> None:
        out = demo("S51-T1-B")["code"]["output"]
        self.assertIn("normal 1500 tokens, USD 0.0068", out, "the base request")
        self.assertIn("cinco_busquedas 1500 tokens, USD 0.0098", out, "three more queries at 0.001")
        self.assertIn("respuesta_larga 1500 tokens, USD 0.0104", out, "same total, more output tokens")


class TheTextAgreesWithTheCode(unittest.TestCase):
    #: subtopic -> (the action for what is broken, the action for what is missing, a case of each, a case with both)
    ROUTES = {
        "S51-T1-A": ("REDACT_AND_QUARANTINE_TRACE", "RESTORE_TRACE_CONTEXT", "con_correo", "sin_release", "correo_y_sin_release"),
        "S51-T2-A": ("FREEZE_RELEASE_BUNDLE", "REGISTER_MISSING_VERSION", "indice_latest", "sin_dataset", "latest_y_sin_dataset"),
        "S51-T2-B": ("REJECT_UNGOVERNED_CHANGE", "REQUEST_INDEPENDENT_APPROVAL", "permiso_amplio", "sin_firma", "amplio_y_sin_firma"),
        "S51-T3-A": ("OPEN_COPILOT_INCIDENT", "TRIAGE_DRIFT_SLICE", "drift_alto", "sin_owner", "drift_y_sin_owner"),
        "S51-T3-B": ("ROLLBACK_AND_CONTAIN", "CONVENE_INCIDENT_REVIEW", "lento", "sin_acciones", "lento_y_sin_acciones"),
        "S51-T4-A": ("BLOCK_UNCONFIRMED_ACTION", "ASK_USER_TO_CONFIRM", "cita_que_no_abre", "tool_desconocida", "cita_rota_sin_preguntar"),
        "S51-T4-B": ("FAIL_ACCESSIBILITY_GATE", "ROUTE_CONTESTATION", "texto_4478", "sin_apelacion", "gris_y_sin_apelacion"),
    }

    def test_known_damage_goes_before_missing_data(self) -> None:
        """The P1: theory and exercise sent the same record to different actions, and a gap could hide a breach."""
        self.assertIn("un dato ausente no tapa un daño que ya conoces", json.dumps(s51()["theory"], ensure_ascii=False), "state the order once")
        for sub, (broken, missing, bad, gap, both) in self.ROUTES.items():
            out = exercise(f"{sub}-E1")["solutionCode"]["output"].splitlines()
            with self.subTest(sub):
                for case, action in ((bad, broken), (gap, missing), (both, broken)):
                    self.assertIn(f"{sub} {case} {action}", out, f"{case} must answer {action}")
                shown = block(sub)["code"]["output"] + demo(sub)["code"]["output"]
                self.assertIn(broken, shown, "theory or demo prints the same action")
                self.assertIn(missing, shown, "theory or demo prints the same action")

    def test_evidence_is_computed_and_not_declared(self) -> None:
        flags = ("pii_in_trace", "audit_append_only", "owners_assigned", '"immutable"', "citations_resolve", "min_contrast", "screen_reader_labels")
        for name, code in shown_code():
            for flag in flags:
                with self.subTest(name, flag=flag):
                    self.assertNotIn(flag, code, f"{name} believes a flag instead of checking the evidence")

    def test_names_are_not_permission(self) -> None:
        for name, code in shown_code():
            with self.subTest(name):
                fixed = code.split("# Corrección", 1)[-1]
                self.assertNotIn('endswith("-read")', fixed, "global-admin-read ends the same way")
                self.assertNotRegex(fixed, r'startswith\("(copilot-|tr-)"\)', "the faulty version has the same prefix")

    def test_the_capstone_ids_come_with_their_names(self) -> None:
        reference = " ".join(s51()["theory"][1]["paragraphs"])
        self.assertIn("«Copiloto y Harness Auditable de Operaciones Multi-Agente con IA» (`CP-N4-C`)", reference, "a bare id says nothing")
        self.assertIn("`CF-5` es la lista de evidencias", reference, "say what CF-5 is where it first appears")
        catalog = (ROOT / "src/lib/capstones/catalog.ts").read_text(encoding="utf-8")
        self.assertIn("Copiloto y Harness Auditable de Operaciones Multi-Agente con IA", catalog, "the name comes from the catalogue")

    def test_the_section_does_not_claim_to_close_cf5(self) -> None:
        self.assertIn("ABIERTO", s51()["theory"][1]["code"]["output"], "one system card does not close the checkpoint")
        for key in ("doce_proyectos_localizables", "interfaces_fijadas", "fichas_de_sistema", "plan_de_demostracion",
                    "pruebas_nivel_4", "sin_fallos_graves"):
            self.assertIn(key, s51()["youDo"]["starterCode"], f"CF-5 asks for {key} (learning_roadmap_52_V3.md)")

    def test_no_authoring_residue(self) -> None:
        blob = " ".join(learner_strings(s51()))
        for gone in ("debe devolver el PASS del contrato", "acepta que Al cerrar", "conserva que No promociones", "En tu revisión, exige",
                     "se vea pro", "fail-closed", "solutionCode", "prints decorativos", "parentesco"):
            with self.subTest(gone):
                self.assertNotIn(gone, blob, f"{gone!r} came back")

    def test_no_sentence_is_over_32_words(self) -> None:
        for text in learner_strings({k: v for k, v in s51().items() if k != "resources"}):
            for sentence in re.split(r"(?<=[.!?])[*»”)]*\s+|\n", text):
                with self.subTest(sentence[:40]):
                    self.assertLessEqual(len(sentence.split()), 32, f"split it (D1): {sentence!r}")

    def test_figures_draw_what_the_lesson_says(self) -> None:
        data = ROOT / "src/components/course/figures/data"
        tree = (data / "graphs.ts").read_text(encoding="utf-8").split("'S51-trace-spans'")[1].split("\n  },")[0]
        for edge in ("from: 'req', to: 'ret'", "from: 'req', to: 'gen'", "from: 'gen', to: 'tool'"):
            self.assertIn(edge, tree, "the figure is the tree of the worked example")
        self.assertNotIn("dura lo que duran sus hijos", block("S51-T1-A")["figure"]["caption"], "a child may end after its parent")
        redaction = (data / "misc.ts").read_text(encoding="utf-8").split("'S51-redaction-classes'")[1].split("\n  },")[0]
        self.assertIn("'cualquier otro', result: 'no sale'", redaction, "the lesson teaches an allowlist: the rest stays out")


EMPTY = 'record.get(c) in (None, "")'
#: (exercise, old, new): a plausible wrong answer planted in the solution; the pin must catch it.
MUTATIONS = [
    ("S51-T1-A-E1", "SPANS <= padres.keys()", "len(padres) >= 4"),
    ("S51-T1-A-E1", "SPANS <= padres.keys()", "SPANS == padres.keys()"),
    ("S51-T1-A-E1", " and arbol", ""),
    ("S51-T1-A-E1", ' and bool(record["release"])', ""),
    ("S51-T1-A-E2", EMPTY, "not record.get(c)"),
    ("S51-T1-A-E2", '    huecos += [cita for cita in record["cites"] if cita not in record["docs"]]\n', ""),
    ("S51-T1-A-E2", 'if record.get("pii_encontrada"):', 'if record.get("pii_encontrada") and record["release"]:'),
    ("S51-T1-A-E3", " if fila[0] == trace_id", ""),
    ("S51-T1-A-E3", "for _, span, _, _, _ in propias", "for _, span, _, _, _ in REGISTRO"),
    ("S51-T1-A-E3", " and not huerfanos", ""),
    ("S51-T1-B-E1", 'record["prompt_tokens"] + record["answer_tokens"]', 'record["prompt_tokens"] + record["retrieved_tokens"] + record["answer_tokens"]'),
    ("S51-T1-B-E1", 'record["p95_ms"] <= record["slo_ms"]', 'record["p95_ms"] < record["slo_ms"]'),
    ("S51-T1-B-E1", '    if record["sin_redactar"] > 0:\n        return "FIX_REDACTION_PIPELINE"\n', ""),
    ("S51-T1-B-E2", 'record["answer_tokens"] * SALIDA_1K', 'record["answer_tokens"] * ENTRADA_1K'),
    ("S51-T1-B-E2", ' + record["consultas"] * POR_CONSULTA', ""),
    ("S51-T1-B-E2", "record.get(c) is None", "not record.get(c)"),
    ("S51-T1-B-E3", "p95 = ordenadas[math.ceil(len(ordenadas) * 95 / 100) - 1]", "p95 = sum(ordenadas) / len(ordenadas)"),
    ("S51-T1-B-E3", "p95 = ordenadas[math.ceil(len(ordenadas) * 95 / 100) - 1]", "p95 = ordenadas[-1]"),
    ("S51-T1-B-E3", ' or "Bearer" in linea', ""),
    ("S51-T1-B-E3", "exportado is None or any(", "not exportado or any("),
    ("S51-T2-A-E1", '"latest" in versiones', 'record["model"] == "latest"'),
    ("S51-T2-A-E1", ' or record["digest_actual"] != record["digest_aprobado"]', ""),
    ("S51-T2-A-E1", "all(versiones)", "True"),
    ("S51-T2-A-E2", "[p for p in PIEZAS if not record[\"piezas\"].get(p)]", "[p for p, v in record[\"piezas\"].items() if not v]"),
    ("S51-T2-A-E2", ' or (ficha and ficha != record["release"])', ""),
    ("S51-T2-A-E3", 'REGISTRO.get(traza["release"])', 'REGISTRO.get("copilot-7")'),
    ("S51-T2-A-E3", 'traza["piezas"] == aprobadas', 'aprobadas.items() <= traza["piezas"].items()'),
    ("S51-T2-A-E3", 'traza["piezas"] == aprobadas', 'traza["piezas"]["model"] == aprobadas["model"]'),
    ("S51-T2-B-E1", 'record["scopes"] <= NECESARIOS', 'all(s.endswith("-read") or s in NECESARIOS for s in record["scopes"])'),
    ("S51-T2-B-E1", "1 <= record[\"retention_days\"] <= 30", "record[\"retention_days\"] >= 1"),
    ("S51-T2-B-E1", " and intacto", ""),
    ("S51-T2-B-E1", 'return "PASS" if record["approver"] else "REQUEST_INDEPENDENT_APPROVAL"', 'return "PASS"'),
    ("S51-T2-B-E2", 'normalizar(record["author"]) == normalizar(record["approver"])', 'record["author"] == record["approver"]'),
    ("S51-T2-B-E2", EMPTY, "not record.get(c)"),
    ("S51-T2-B-E2", "not 1 <= record[\"retention_days\"] <= 30", "record[\"retention_days\"] > 30"),
    ("S51-T2-B-E2", 'record["risk"] not in RIESGOS', "False"),
    ("S51-T2-B-E3", '            firma = ""\n', ""),
    ("S51-T2-B-E3", 'accion in {"propone", "edita"}', 'accion == "propone"'),
    ("S51-T2-B-E3", ' or (accion == "publica" and not firma)', ""),
    ("S51-T3-A-E1", ">= record[\"availability_slo\"]", "> record[\"availability_slo\"]"),
    ("S51-T3-A-E1", " and calidad", ""),
    ("S51-T3-A-E1", ' and record["drift"] <= record["max_drift"]', ""),
    ("S51-T3-A-E1", 'return "PASS" if record["owner"] else "TRIAGE_DRIFT_SLICE"', 'return "PASS"'),
    ("S51-T3-A-E2", EMPTY, "not record.get(c)"),
    ("S51-T3-A-E2", ' or (record.get("drift") or 0) > MAX_DRIFT', ""),
    ("S51-T3-A-E2", ' or (c == "revisadas" and n == 0)', ""),
    ("S51-T3-A-E3", "> MAX_CAIDA", ">= MAX_CAIDA"),
    ("S51-T3-A-E3", 'if any(s["base"] - 100 * s["bien"] / s["n"] >', 'if any(abs(s["base"] - 100 * s["bien"] / s["n"]) >'),
    ("S51-T3-A-E3", 'if s["n"] >= MIN_MUESTRA', 'if s["n"] > 0'),
    ("S51-T3-A-E3", ' and all(s["owner"] for s in slices.values())', ""),
    ("S51-T3-B-E1", 'record["rolled_back_to"] == record["last_good"]', 'record["rolled_back_to"].startswith("copilot-")'),
    ("S51-T3-B-E1", 'record["contenido_min"] is not None', 'bool(record["contenido_min"])'),
    ("S51-T3-B-E1", "contenido and ", ""),
    ("S51-T3-B-E1", '<= record["rto_min"]', '< record["rto_min"]'),
    ("S51-T3-B-E1", 'record["acciones"] >= 1 and ', ""),
    ("S51-T3-B-E1", ' and record["con_responsable"] == record["acciones"]', ""),
    ("S51-T3-B-E2", EMPTY, "not record.get(c)"),
    ("S51-T3-B-E2", 'record["rolled_back_to"] not in APROBADAS', "False"),
    ("S51-T3-B-E2", "if lento or mal_destino:", "if not huecos and (lento or mal_destino):"),
    ("S51-T3-B-E3", ' - hora["caida"]', ""),
    ("S51-T3-B-E3", ' or hora["contener"] > hora["rollback"]', ""),
    ("S51-T3-B-E3", "responsables and all(responsables)", "responsables"),
    ("S51-T3-B-E3", "responsables and all(responsables)", "all(responsables)"),
    ("S51-T4-A-E1", 'record["tool"] in REVERSIBLES', 'not record["pide_confirmar"]'),
    ("S51-T4-A-E1", 'record["tool"] in REVERSIBLES', 'record["tool"] != "enviar_respuesta"'),
    ("S51-T4-A-E1", ' and set(record["cites"]) <= set(record["docs"])', ""),
    ("S51-T4-A-E1", 'bool(record["duda"]) and ', ""),
    ("S51-T4-A-E1", ' or record["respuesta"] == "no"', ""),
    ("S51-T4-A-E2", ' or cambio', ""),
    ("S51-T4-A-E2", 'record.get("confirmed") is False', 'not record.get("confirmed")'),
    ("S51-T4-A-E3", 'visto, respuesta = linea, ""', "visto = linea"),
    ("S51-T4-A-E3", "        elif visto:", "        else:"),
    ("S51-T4-A-E3", ' or (respuesta == "si" and visto != efecto)', ""),
    ("S51-T4-A-E3", "apoyo < UMBRAL", "apoyo <= UMBRAL"),
    ("S51-T4-B-E1", "ratio >= MINIMO[tipo]", "round(ratio, 1) >= MINIMO[tipo]"),
    ("S51-T4-B-E1", "ratio >= MINIMO[tipo]", "ratio >= 4.5"),
    ("S51-T4-B-E1", "ratio >= MINIMO[tipo]", "ratio >= 3.0"),
    ("S51-T4-B-E1", ' and not record["pasos_sin_teclado"]', ""),
    ("S51-T4-B-E1", ' and not record["controles_sin_etiqueta"]', ""),
    ("S51-T4-B-E1", 'record["puede_corregir"] and ', ""),
    ("S51-T4-B-E2", 'record["px"] >= 24 or (record["negrita"] and record["px"] >= 18.66)', 'record["px"] >= 18'),
    ("S51-T4-B-E2", ' or (record["negrita"] and record["px"] >= 18.66)', ""),
    ("S51-T4-B-E2", ' or (record.get("pasos_fallidos") or 0) > 0', ""),
    ("S51-T4-B-E3", "automatica or ", ""),
    ("S51-T4-B-E3", 'not apelacion["trace_id"] or ', ""),
    ("S51-T4-B-E3", 'fin - apelacion["abierta"] > PLAZO_H', "fin > PLAZO_H"),
    ("S51-T4-B-E3", 'AHORA if apelacion["respondida"] is None else apelacion["respondida"]', 'apelacion["respondida"] or apelacion["abierta"]'),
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
        for e in s51()["weDo"]["steps"]:
            with self.subTest(e["id"]):
                verdicts = {line.split()[-1] for line in e["solutionCode"]["output"].splitlines()}
                self.assertGreaterEqual(len(verdicts), 3, "each exercise separates three answers; a constant gets one")

    @needs_content_py
    def test_the_old_fixtures_hid_the_mistakes(self) -> None:
        """Negative control: on the records before this round these mistakes went unseen, or the rule was wrong."""
        old_cases = [
            # one redacted field was enough, with three more left in the export
            ("record = {'redacted_fields': 1, 'left': 3}\nprint(record['redacted_fields'] >= 1)", "True"),
            # a wide scope and the faulty version both have the right name
            ("print('global-admin-read'.endswith('-read'), 'copilot-7'.startswith('copilot-'))", "True True"),
            # the adverse record broke five rules, so checking the contrast alone was enough
            ("good, bad = (1, 1, 5.1, 1, 1), (0, 0, 2.1, 0, 0)\n"
             "print([k and s and c >= 4.5 and f and a for k, s, c, f, a in (good, bad)] == [1, 0], [c >= 4.5 for _, _, c, _, _ in (good, bad)])",
             "True [True, False]"),
            # the request said it needed no confirmation, and it ran
            ("ui = {'confirmation_required': False, 'confirmed': False}\nprint(not ui['confirmation_required'] or ui['confirmed'])", "True"),
        ]
        for code, pin in old_cases:
            with self.subTest(code[:40]):
                self.assertEqual(stdout_of(code), pin, "the old fixture no longer hides the mistake; recheck the control")


#: A reference solution of the You Do: (starter text, finished text), in the order of CHECKS.
REFERENCE = [('con los campos de CAMPOS\n    return spans\n',
  'con los campos de CAMPOS\n    return [{k: v for k, v in span.items() if k in CAMPOS} for span in spans]\n'),
 ('    return 0.0\n',
  '    modelo = (uso["prompt_tokens"] * ENTRADA_1K + uso["answer_tokens"] * SALIDA_1K) / 1000\n'
  '    return round(modelo + uso["consultas"] * POR_CONSULTA, 6)\n'),
 ('RESTORE_TRACE_CONTEXT o PASS\n    return "PASS"\n',
  'RESTORE_TRACE_CONTEXT o PASS\n'
  '    if "@" in str(spans):\n'
  '        return "REDACT_AND_QUARANTINE_TRACE"\n'
  '    paso = {span["name"]: span for span in spans}\n'
  '    ids = {span["span_id"] for span in spans} | {None}\n'
  '    if not NECESARIOS <= paso.keys() or any(span["parent_id"] not in ids for span in spans):\n'
  '        return "RESTORE_TRACE_CONTEXT"\n'
  '    citas = set(paso["generacion"]["cites"]) <= set(paso["retrieval"]["docs"])\n'
  '    return "PASS" if citas and paso["peticion"].get("release") else "RESTORE_TRACE_CONTEXT"\n'),
 ('REGISTER_MISSING_VERSION o PASS\n    return "PASS"\n',
  'REGISTER_MISSING_VERSION o PASS\n'
  '    if "latest" in bundle.values():\n'
  '        return "FREEZE_RELEASE_BUNDLE"\n'
  '    return "PASS" if all(bundle.get(pieza) for pieza in PIEZAS) else "REGISTER_MISSING_VERSION"\n'),
 ('REQUEST_INDEPENDENT_APPROVAL o PASS\n    return "PASS"\n',
  'REQUEST_INDEPENDENT_APPROVAL o PASS\n'
  '    solo = cambio["author"] == cambio["approver"]\n'
  '    if solo or cambio["scopes"] - {"traces:read"} or not 1 <= cambio["retention_days"] <= 30:\n'
  '        return "REJECT_UNGOVERNED_CHANGE"\n'
  '    return "PASS" if cambio["approver"] else "REQUEST_INDEPENDENT_APPROVAL"\n'),
 ('en otro caso, PASS\n    return "PASS"\n',
  'en otro caso, PASS\n'
  '    grandes = [s for s in slices.values() if s["n"] >= 30]\n'
  '    if any(s["base"] - 100 * s["bien"] / s["n"] > 8 for s in grandes):\n'
  '        return "OPEN_COPILOT_INCIDENT"\n'
  '    completos = len(grandes) == len(slices) and all(s["owner"] for s in slices.values())\n'
  '    return "PASS" if completos else "TRIAGE_DRIFT_SLICE"\n'),
 ('    return releases[-1][0]\n', '    return [nombre for nombre, estado in releases if estado == "aprobado"][-1]\n'),
 ('ASK_USER_TO_CONFIRM o PASS\n    return "PASS"\n',
  'ASK_USER_TO_CONFIRM o PASS\n'
  '    if not accion["duda"] or accion["respuesta"] == "no" or accion["mostrado"] != accion["real"]:\n'
  '        return "BLOCK_UNCONFIRMED_ACTION"\n'
  '    libre = accion["tool"] in REVERSIBLES or accion["respuesta"] == "si"\n'
  '    return "PASS" if libre else "ASK_USER_TO_CONFIRM"\n'),
 ('ROUTE_CONTESTATION o PASS\n    return "PASS"\n',
  'ROUTE_CONTESTATION o PASS\n'
  '    legible = all(ratio >= MINIMO[tipo] for tipo, ratio in panel["contrastes"])\n'
  '    if not legible or panel["pasos_sin_teclado"]:\n'
  '        return "FAIL_ACCESSIBILITY_GATE"\n'
  '    return "PASS" if panel["apelacion"] else "ROUTE_CONTESTATION"\n'),
 ('{"uso_previsto": "", "limites": "", "evaluacion": "", "responsable": ""}',
  '{"uso_previsto": "consultas", "limites": "no decide", "evaluacion": "d5", "responsable": "ai-oncall"}')]
CHECKS = ("redaccion", "costo", "traza", "release", "cambio", "servicio", "rollback", "accion", "panel", "ficha")


class TheYouDoCanFail(unittest.TestCase):
    def finished(self, skip: int | None = None) -> str:
        return mutated(s51()["youDo"]["starterCode"], *(e for i, e in enumerate(REFERENCE) if i != skip))

    def pending(self, code: str) -> str:
        return next(line for line in stdout_of(code).splitlines() if line.startswith("revisiones pendientes"))

    @needs_content_py
    def test_the_untouched_starter_fails_every_check(self) -> None:
        out = stdout_of(s51()["youDo"]["starterCode"])
        for want in CHECKS:
            self.assertIn(f"'{want}'", self.pending(s51()["youDo"]["starterCode"]), f"the starter already passes {want}")
        self.assertIn("decision NO PROMOVER", out, "pending checks block the promotion")

    @needs_content_py
    def test_a_finished_copilot_passes_and_cf5_stays_open(self) -> None:
        out = stdout_of(self.finished())
        self.assertIn("revisiones pendientes 0 []", out, "the reference solution must satisfy the checks")
        self.assertIn("decision LISTO PARA CP-N4-C", out, "nothing pending means ready")
        self.assertIn("CF-5 ABIERTO", out, "finishing this section does not close the integration checkpoint")
        paths = re.sub(r'(_\w+|interfaces_fijadas)": ""', r'\1": "ruta.md"', self.finished())
        self.assertIn("CF-5 CERRADO faltan 0", stdout_of(paths), "a path for each evidence closes it")

    @needs_content_py
    def test_each_missing_function_is_named(self) -> None:
        self.assertEqual(len(REFERENCE), len(CHECKS), "one check per piece the learner writes")
        for i, want in enumerate(CHECKS):
            with self.subTest(want):
                self.assertIn(f"'{want}'", self.pending(self.finished(skip=i)), "the check of this piece must fail alone")

    @needs_content_py
    def test_wrong_copilots_are_caught(self) -> None:
        breaks = [
            ("if k in CAMPOS}", 'if k != "email"}', "redaccion"),
            ('(uso["prompt_tokens"] * ENTRADA_1K', '((uso["prompt_tokens"] + uso["retrieved_tokens"]) * ENTRADA_1K', "costo"),
            ('if "latest" in bundle.values():', 'if bundle["model"] == "latest":', "release"),
            ('cambio["scopes"] - {"traces:read"}', 'not all(s.endswith("read") for s in cambio["scopes"])', "cambio"),
            (' or any(span["parent_id"] not in ids for span in spans)', "", "traza"),
            ('not 1 <= cambio["retention_days"] <= 30', 'cambio["retention_days"] < 1', "cambio"),
            ('if s["n"] >= 30', 'if s["n"] > 0', "servicio"),
            ('if estado == "aprobado"][-1]', 'if estado == "aprobado"][0]', "rollback"),
            (' or accion["mostrado"] != accion["real"]', "", "accion"),
            ("ratio >= MINIMO[tipo]", "round(ratio, 1) >= MINIMO[tipo]", "panel"),
        ]
        for old, new, want in breaks:
            with self.subTest(want):
                self.assertIn(f"'{want}'", self.pending(mutated(self.finished(), (old, new))), "the check must notice this mistake")

    def test_requirements_rubric_and_starter_agree(self) -> None:
        yd = s51()["youDo"]
        self.assertEqual(sum(int(r["weight"].rstrip("%")) for r in yd["rubric"]), 100, "the weights add up to 100")
        reqs = " ".join(yd["requirements"])
        for name in ("limpiar_spans", "costo_usd", "revisar_traza", "revisar_release", "revisar_cambio", "revisar_servicio",
                     "ultima_buena", "revisar_accion", "revisar_panel", "SYSTEM_CARD", "CF5", "LISTO PARA CP-N4-C"):
            self.assertIn(name, reqs, f"the requirements name {name}")
            self.assertIn(name, yd["starterCode"], f"the starter carries {name}")


class TheExamTeachesWhatTheSectionDoes(unittest.TestCase):
    CONCEPTS = [c for c in ("traces-prompts-retrieval-tools", "tokens-cost-latency-redaction", "registry-model-prompt-dataset",
                            "change-access-retention-audit", "slo-feedback-drift", "incidents-rollback-postmortem",
                            "uncertainty-cites-confirm", "a11y-correction-contestability") for _ in range(3)]
    ABSOLUTE = re.compile(r"\b(siempre|nunca|jam[aá]s|todos?|todas?|ning[uú]n[oa]?|nada|solo|[uú]nicamente)\b", re.I)
    STOP = set("el la los las un una lo al del a con contra de desde en entre hacia hasta para por segun sin sobre "
               "y e o u ni pero que no mas muy como cuando si su sus se es son ser esta este esa ese cual qué".split())

    def bank(self) -> list[dict]:
        return exam_bank.bank_for("integrator-final")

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
                key = q["options"][q["correctIndex"]]
                self.assertIsNone(self.ABSOLUTE.search(key), "an absolute in the key is a cue")

    def test_items_the_review_named(self) -> None:
        blob = json.dumps(self.bank(), ensure_ascii=False)
        for gone in ("El wallpaper", "La silla del office", "El número de emojis", "El font del error", "El índice del exam",
                     "Full causal trace", "preferible a", "Callar siempre"):
            with self.subTest(gone):
                self.assertNotIn(gone, blob, f"{gone!r} came back")

    def test_low_support_is_keyed_to_abstaining(self) -> None:
        """Support 0.1 under a threshold of 0.5: the key says there is not enough evidence, and no option merely says silence."""
        item = next(q for q in self.bank() if "0.1" in q["question"] and "0.5" in q["question"])
        self.assertIn("no hay evidencia suficiente para responder", item["options"][item["correctIndex"]], "the copilot abstains")
        self.assertIn("se abstiene", item["explanation"], "name what the copilot does")
        self.assertIn("se abstiene", block("S51-T4-A")["code"]["output"], "the theory runs the same rule")

    def test_the_numbers_in_the_items_add_up(self) -> None:
        """The keys that rest on arithmetic, computed here with the section's rules."""
        bank = self.bank()
        ordered = sorted([200] * 18 + [5000] * 2)
        self.assertEqual((sum(ordered) / 20, ordered[-(-20 * 95 // 100) - 1]), (680, 5000), "mean and p95 of item 5")
        self.assertIn("5000 ms", bank[4]["options"][bank[4]["correctIndex"]], "item 5 keys that p95")
        self.assertIn("1200 al precio de entrada, 300 al de salida", bank[3]["options"][bank[3]["correctIndex"]], "item 4 does not add the 400")


if __name__ == "__main__":
    unittest.main()
