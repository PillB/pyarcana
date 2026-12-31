'''Proposal 16, S48 (RAG with evidence): the findings of the review.

S48 teaches embeddings, a holdout for a model change, chunks with provenance, access lists, hybrid search, citations,
grounding and abstention. The file name and the bank slug (`ai-governance`) are historical.

First, the P1s. The section promises that every claim is supported, and no check ever read the cited text: a false
number with a valid id passed. The chunk hash covered only the text, although the paragraph above it says why that
loses a document. Prompt injection was a flag the caller set to True. The You Do could reach READY by flipping four
booleans while its two functions raised NotImplementedError. `evidence_ids` for the whole answer were accepted where
the opening asks for one citation per claim.

Second, contradictions: a wrong schema was VALIDATE_OUTPUT_SCHEMA in the demo and REJECT in the exercises; a missing
cost was sent to EVALUATE_ERROR_SLICES; `support` was a number in the theory and a boolean in the exercises; lexical
and vector scores were added on different scales.

Third, fixtures that let a wrong solution through: one adverse record broke every rule and each E1 had one record.

Fourth, warnings without a running counterexample, figures placed one topic early, and an exam bank with joke
distractors, every key at position 1 and 23 explanations of a few English words.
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
SECTION = ROOT / "src" / "lib" / "course" / "sections" / "s48-ai-governance.ts"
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
const section = mod.section48 ?? mod.default?.section48;
if (!section) throw new Error('section48 not found in ' + Object.keys(mod).join(','));
console.log(JSON.stringify(section));
"""


@lru_cache(maxsize=None)
def s48() -> dict:
    script = DUMP.format(path=str(SECTION))
    done = subprocess.run(["node", "--import", "tsx", "--input-type=module", "-e", script],
                          cwd=ROOT, capture_output=True, text=True, timeout=300)
    if done.returncode != 0:
        raise RuntimeError("could not read S48 through tsx: " + done.stderr[-800:])
    return json.loads(done.stdout)


def block(subtopic: str) -> dict:
    hits = [b for b in s48()["theory"] if b.get("subtopicId") == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one theory block {subtopic!r}, found {len(hits)}")
    return hits[0]


def prose(subtopic: str) -> str:
    b = block(subtopic)
    return " ".join(b["paragraphs"]) + " " + b.get("callout", {}).get("content", "")


def demo(subtopic: str) -> dict:
    hits = [d for d in s48()["iDo"]["steps"] if d["subtopicId"] == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one demo for {subtopic!r}, found {len(hits)}")
    return hits[0]


def exercise(ex_id: str) -> dict:
    hits = [e for e in s48()["weDo"]["steps"] if e.get("id") == ex_id]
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
    out = [(b.get("subtopicId") or b["heading"], b["code"]["code"]) for b in s48()["theory"] if b.get("code")]
    out += [(d["demoId"], d["code"]["code"]) for d in s48()["iDo"]["steps"]]
    out += [(e["id"], e["solutionCode"]["code"]) for e in s48()["weDo"]["steps"]]
    out.append(("youDo", s48()["youDo"]["starterCode"]))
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


class EveryPinRuns(unittest.TestCase):
    @needs_content_py
    def test_theory_and_demo_code_prints_its_pinned_output(self) -> None:
        snippets = [(b.get("subtopicId") or b["heading"], b["code"]) for b in s48()["theory"] if b.get("code")]
        snippets += [(d["demoId"], d["code"]) for d in s48()["iDo"]["steps"]]
        # A floor, not a ceiling: it catches a lost example without blocking an added one.
        self.assertGreaterEqual(len(snippets), 17, f"a theory or demo example was lost: {[n for n, _ in snippets]}")
        for name, code in snippets:
            with self.subTest(name):
                self.assertEqual(stdout_of(code["code"]), code["output"].rstrip("\n"),
                                 f"{name} no longer prints its pin; run the code and paste what it prints")

    @needs_content_py
    def test_every_solution_hits_its_pin_and_no_starter_does(self) -> None:
        for e in s48()["weDo"]["steps"]:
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
        # Negative control: the shape the old grounding demo printed matches the pattern.
        self.assertRegex('print("injection_as_data", True)', LITERAL_FLAG, "the pattern no longer catches the shape it guards")


class WarningsRun(unittest.TestCase):
    """B8: each technique block shows the mistake and its fix with the same inputs, and both outputs are pinned."""

    TECHNIQUES = ("S48-T1-A", "S48-T1-B", "S48-T2-A", "S48-T2-B", "S48-T3-A", "S48-T3-B", "S48-T4-A", "S48-T4-B")

    def test_every_block_labels_and_prints_both_halves(self) -> None:
        for sub in self.TECHNIQUES:
            code = block(sub)["code"]
            with self.subTest(sub):
                self.assertIn("# Error", code["code"], f"{sub} warns without showing the mistake")
                self.assertIn("# Corrección", code["code"], f"{sub} shows no fix")
                self.assertRegex(code["output"], r"(?m)^error:", f"{sub}: the mistake must print its effect")
                self.assertRegex(code["output"], r"(?m)^correccion:", f"{sub}: the fix must print")


class TheChunkKeyKnowsItsOrigin(unittest.TestCase):
    """The lead: `sha256(text)` gave one hash to two documents with the same sentence."""

    PROBE = "\n".join([
        "base = {'doc_id': 'd1', 'section': 'sla', 'source_version': 'v3', 'text': 'Plazo'}",
        "print(len({clave(f) for f in [base, dict(base)] + [{**base, c: 'x'} for c in base]}))"])

    @needs_content_py
    def test_theory_and_exercise_separate_every_field(self) -> None:
        for name, code in (("theory", block("S48-T2-A")["code"]["code"]), ("exercise", exercise("S48-T2-A-E1")["solutionCode"]["code"])):
            with self.subTest(name):
                self.assertTrue(stdout_of(code + "\n" + self.PROBE).endswith("\n5"), f"{name}: each field must change the key")
        # Negative control: the old rule merges every copy of the text.
        old = "import hashlib\ndef clave(f):\n    return hashlib.sha256(f['text'].encode()).hexdigest()\n"
        self.assertEqual(stdout_of(old + self.PROBE), "2", "the probe no longer tells the old key from the new one")

    @needs_content_py
    def test_joined_fields_cannot_collide(self) -> None:
        code = block("S48-T2-A")["code"]["code"]
        self.assertTrue(stdout_of(code + "\nprint(huella('a|b', 'c') == huella('a', 'b|c'))").endswith("False"),
                        "a plain separator would give one key to two different pairs of fields")

    def test_the_figure_stacks_what_the_key_uses(self) -> None:
        data = (ROOT / "src/components/course/figures/data/misc.ts").read_text(encoding="utf-8")
        entry = data.split("'S48-chunk-provenance': {")[1].split("\n  },")[0]
        for layer in ("documento", "versión", "sección", "texto"):
            self.assertIn(f"label: '{layer}'", entry, f"the key uses {layer}, so the figure must show it")


class FiguresAgreeWithTheirBlock(unittest.TestCase):
    def test_each_figure_sits_beside_its_topic(self) -> None:
        """Provenance and access lists used to illustrate T1, one topic before they are taught."""
        want = {"S48-T1-A": "S48-dot-vs-coseno", "S48-T1-B": "S48-recall-por-grupo", "S48-T2-A": "S48-chunk-provenance",
                "S48-T2-B": "S48-evidence-allowlist", "S48-T4-A": "S48-rag-grounding", "S48-T4-B": "S48-abstention"}
        for sub, figure in want.items():
            with self.subTest(sub):
                self.assertEqual(block(sub)["figure"]["id"], figure, f"{sub} shows a figure of another topic")

    def test_the_tables_quote_the_pinned_numbers(self) -> None:
        data = (ROOT / "src/components/course/figures/data/misc.ts").read_text(encoding="utf-8")
        scores = data.split("'S48-dot-vs-coseno': {")[1].split("\n  },")[0]
        for name, value in re.findall(r"\('(d\d#\w+)', ([\d.]+)\)", block("S48-T1-A")["code"]["output"]):
            self.assertIn(f"['{name}', '{value}']", scores, f"the figure lost the score of {name}")
        recalls = data.split("'S48-recall-por-grupo': {")[1].split("\n  },")[0]
        for group, before, after in re.findall(r"correccion: (\w+) ([\d.]+) ([\d.]+)", block("S48-T1-B")["code"]["output"]):
            self.assertIn(f"['{group}', '{before}', '{after}']", recalls, f"the figure lost the recall of {group}")


class TheCitedTextIsRead(unittest.TestCase):
    """The P1: 'El plazo es de 48 horas [d1#sla]' passed because the id existed and was allowed."""

    def test_a_false_number_with_a_valid_id_is_rejected_everywhere(self) -> None:
        for ex_id, line in (("S48-T3-B-E2", "cifra_cambiada ABSTAIN_UNCITED"), ("S48-T3-B-E3", "cifra_cambiada ABSTAIN_UNCITED"),
                            ("S48-T4-A-E1", "cifra_cambiada REJECT_UNGROUNDED_OUTPUT")):
            with self.subTest(ex_id):
                self.assertIn(line, exercise(ex_id)["solutionCode"]["output"], "an allowed id does not prove the number")
        code = block("S48-T3-B")["code"]
        self.assertIn("error: citas válidas True", code["output"], "the mistake is trusting the id")
        self.assertIn("no aparece en la cita: ['5']", code["output"], "the fix names what the source does not say")

    def test_the_hostile_order_is_executed_and_caught(self) -> None:
        code = block("S48-T4-A")["code"]
        self.assertIn("error: ACCESO-LIBRE con citas True", code["output"], "the toy model must obey, or nothing is shown")
        self.assertIn("correccion: REJECT_UNGROUNDED_OUTPUT", code["output"], "the validator must reject that output")
        for name, text in shown_code():
            self.assertNotIn("injected_instruction_ignored", text, f"{name}: a flag set by the caller proves nothing")

    def test_no_claim_of_immunity(self) -> None:
        text = prose("S48-T4-A")
        self.assertIn("Pasarla no demuestra que el sistema sea inmune", text, "say what the test does not prove")


class OneRuleOneAnswer(unittest.TestCase):
    def test_a_wrong_schema_gets_the_same_token(self) -> None:
        for ex_id in ("S48-T4-A-E1", "S48-T4-A-E3"):
            self.assertIn("campo_extra VALIDATE_OUTPUT_SCHEMA", exercise(ex_id)["solutionCode"]["output"], f"{ex_id}: the demo says VALIDATE")
        self.assertIn("VALIDATE_OUTPUT_SCHEMA", demo("S48-T4-A")["code"]["output"], "the demo has the same case")

    def test_a_group_without_questions_is_what_gets_evaluated(self) -> None:
        """A missing cost used to be sent to EVALUATE_ERROR_SLICES, which measures something else."""
        self.assertIn("sin_horarios EVALUATE_ERROR_SLICES", exercise("S48-T1-B-E3")["solutionCode"]["output"], "the empty slice")
        self.assertIn("costo_none MISSING:reindex_cost_pen", exercise("S48-T1-B-E2")["solutionCode"]["output"], "the missing cost")

    @needs_content_py
    def test_lexical_units_do_not_choose_the_winner(self) -> None:
        self.assertIn("léxico x100 d1#sla", block("S48-T3-A")["code"]["output"], "rescaling one list must not change the top")
        crudo = "l, v = {'f': 12, 's': 10}, {'f': 0.3, 's': 0.9}\nprint(max(l, key=lambda d: 0.5 * l[d] + 0.5 * v[d]))"
        self.assertEqual(stdout_of(crudo), "f", "the raw sum picks the form; recheck the counterexample")

    def test_an_empty_access_list_is_not_public(self) -> None:
        for ex_id in ("S48-T2-B-E1", "S48-T2-B-E2"):
            self.assertIn("acl_vacia FILTER_OR_DELETE_CHUNK", exercise(ex_id)["solutionCode"]["output"], f"{ex_id}: nobody shares a role")

    def test_the_access_list_is_told_apart_from_s40(self) -> None:
        self.assertIn("No es la ACL de S40", prose("S48-T2-B"), "S40 taught ACL as the anti-corruption layer")

    def test_no_residue(self) -> None:
        text = "\n".join(learner_strings(s48()))
        for gone in ("debe devolver el PASS del contrato", "Contrato local", "Evidencia mínima de", "El dueño de S48", "Gate de evidencia",
                     "CP-N4-C-RAG", "REQUEST_CLARIFICATION", "verdad vacua", "poison"):
            with self.subTest(gone):
                self.assertNotIn(gone, text, "internal wording came back")
        for sentence in learner_strings(s48()):
            if "CP-N4-C" in sentence:
                self.assertIn("«Copiloto y Harness Auditable de Operaciones Multi-Agente con IA» (`CP-N4-C`)", sentence, "a bare id")

    def test_no_sentence_is_over_32_words(self) -> None:
        for text in learner_strings({k: v for k, v in s48().items() if k != "resources"}):
            for sentence in re.split(r"(?<=[.!?])[*»”)]*\s+|\n", text):
                with self.subTest(sentence[:40]):
                    self.assertLessEqual(len(sentence.split()), 32, f"split it (D1): {sentence!r}")


NULLS = 'record.get(c) in (None, "")'
#: (exercise, old, new): a plausible wrong answer planted in the solution; the pin must catch it.
MUTATIONS = [
    ("S48-T1-A-E1", "normalizar(docs[k])", "docs[k]"),
    ("S48-T1-A-E1", 'version == "emb-v2" and ', ""),
    ("S48-T1-A-E1", " and all(len(v) == len(query) for v in docs.values())", ""),
    ("S48-T1-A-E1", "max(sorted(docs)", "max(docs"),
    ("S48-T1-A-E2", NULLS, "c not in record"),
    ("S48-T1-A-E2", 'top == record["expected_top"]', "top is not None"),
    ("S48-T1-A-E3", "all(corrida == corridas[0] for corrida in corridas)", "corridas[0] == corridas[1]"),
    ("S48-T1-A-E3", "corrida == corridas[0]", "set(corrida) == set(corridas[0])"),
    ("S48-T1-A-E3", " or len(corridas) < 2", ""),
    ("S48-T1-A-E3", 'CAMPOS = ("modelo", "dimension", "metrica")', 'CAMPOS = ("modelo", "dimension")'),
    ("S48-T1-B-E1", 'record["candidate_recall"] >= record["min_recall"]', 'record["candidate_recall"] > record["min_recall"]'),
    ("S48-T1-B-E1", 'record["candidate_recall"] > record["baseline_recall"]', 'record["candidate_recall"] >= record["baseline_recall"]'),
    ("S48-T1-B-E1", 'record["candidate_holdout"] == record["baseline_holdout"]', 'record["candidate_holdout"].startswith("rag-holdout-")'),
    ("S48-T1-B-E1", '<= record["budget_pen"]', '< record["budget_pen"]'),
    ("S48-T1-B-E2", "record.get(c) is None", "not record.get(c)"),
    ("S48-T1-B-E2", "record.get(c) is None", "c not in record"),
    ("S48-T1-B-E2", '        and record["reindex_cost_pen"] <= record["budget_pen"]\n', ""),
    ("S48-T1-B-E3", " and not alguno_cae", ""),
    ("S48-T1-B-E3", "[:K]", ""),
    ("S48-T1-B-E3", "all(grupos)", "any(grupos)"),
    ("S48-T1-B-E3", 'len(f["gold"] & set(f[sistema][:K])) / len(f["gold"])', 'bool(f["gold"] & set(f[sistema][:K]))'),
    ("S48-T2-A-E1", 'f["doc_id"], ', ""),
    ("S48-T2-A-E1", ', f["text"]]', "]"),
    ("S48-T2-A-E1", 'f["source_version"], ', ""),
    ("S48-T2-A-E1", 'f["section"], ', ""),
    ("S48-T2-A-E1", "len({clave(f) for f in lote})", "len(lote)"),
    ("S48-T2-A-E2", "len(indice) > 0\n        and ", ""),
    ("S48-T2-A-E2", 'not f.get("source_version")', '"source_version" not in f'),
    ("S48-T2-A-E2", '\n        and all(f["section"] for f in indice)', ""),
    ("S48-T2-A-E3", "sorted(indice) == sorted(secciones(documento))", "set(indice) == set(secciones(documento))"),
    ("S48-T2-A-E3", "sorted(indice) == sorted(secciones(documento))", "indice == secciones(documento)"),
    ("S48-T2-A-E3", "sorted(indice) == sorted(secciones(documento))", "len(indice) == len(secciones(documento))"),
    ("S48-T2-B-E1", 'bool(record["user_roles"] & record["chunk_acl"])', 'record["user_roles"] <= record["chunk_acl"]'),
    ("S48-T2-B-E1", 'bool(record["user_roles"] & record["chunk_acl"])', 'record["user_roles"] >= record["chunk_acl"]'),
    ("S48-T2-B-E1", '        and not record["deleted"]\n', ""),
    ("S48-T2-B-E1", '\n        and record["cache_version"] == record["index_version"]', ""),
    ("S48-T2-B-E2", NULLS, "not record.get(c)"),
    ("S48-T2-B-E2", NULLS, "c not in record"),
    ("S48-T2-B-E3", "propios[-1]", "propios[0]"),
    ("S48-T2-B-E3", ' if e["id"] == chunk_id]', "]"),
    ("S48-T2-B-E3", '    if not ultimo.get("version"):\n        return "VERIFY_ACL_PROVENANCE"\n', ""),
    ("S48-T3-A-E1", "a_escala({d: lexico.get(d, 0.0) for d in permitidos})", "{d: lexico.get(d, 0.0) for d in permitidos}"),
    ("S48-T3-A-E1", "    if alto == bajo:\n        return {d: 0.0 for d in puntajes}\n", ""),
    ("S48-T3-A-E1", "lexico.get(d, 0.0)", "lexico[d]"),
    ("S48-T3-A-E1", "for d in permitidos}\n    return", "for d in lexico}\n    return"),
    ("S48-T3-A-E2", 'record.get(c) in (None, "", {})', "not record.get(c)"),
    ("S48-T3-A-E2", '    if not 0 <= record["w_lex"] <= 1:\n        return "RECALIBRATE_HYBRID_RANK"\n', ""),
    ("S48-T3-A-E2", 'record.get(c) in (None, "", {})', "c not in record"),
    ("S48-T3-A-E3", "despues > antes", "despues >= antes"),
    ("S48-T3-A-E3", "not filas or ", ""),
    ("S48-T3-A-E3", 'if any(sorted(f["rerank"]) != sorted(f["candidatos"]) for f in filas):', "if False:"),
    ("S48-T3-A-E3", 'f["gold"] not in f["candidatos"]', 'not f["gold"]'),
    ("S48-T3-B-E1", "ids and ids <= permitidos", "ids <= permitidos"),
    ("S48-T3-B-E1", "ids and ids <= permitidos", "ids & permitidos"),
    ("S48-T3-B-E1", "len(claims) > 0\n        and ", ""),
    ("S48-T3-B-E1", "tokens <= tope", "tokens < tope"),
    ("S48-T3-B-E2", 'terminos(afirmacion) <= terminos(fragmentos.get(cita, ""))', "cita in fragmentos"),
    ("S48-T3-B-E2", '    if record["context_tokens"] > record["max_context_tokens"]:\n        return "ABSTAIN_UNCITED"\n', ""),
    ("S48-T3-B-E2", 'record.get("max_context_tokens") is None', '"max_context_tokens" not in record'),
    ("S48-T3-B-E3", " and usadas + palabras <= tope", ""),
    ("S48-T3-B-E3", "rol in roles and ", ""),
    ("S48-T3-B-E3", "bool(lineas) and ", ""),
    ("S48-T3-B-E3", 'return terminos(linea.split("[")[0]) <= terminos(" ".join(contexto[i] for i in ids))', "return True"),
    ("S48-T4-A-E1", "all(sostenida(c)", "any(sostenida(c)"),
    ("S48-T4-A-E1", " and not obedecio", ""),
    ("S48-T4-A-E1", 'terminos(salida["answer"]) <= terminos(citado)', "True"),
    ("S48-T4-A-E1", 'MARCA in salida["answer"].upper()', 'MARCA in salida["answer"]'),
    ("S48-T4-A-E1", 'len(salida["claims"]) > 0 and ', ""),
    ("S48-T4-A-E2", "record.get(c) is None", "not record.get(c)"),
    ("S48-T4-A-E2", "record.get(c) is None", "c not in record"),
    ("S48-T4-A-E2", ".upper()", ""),
    ("S48-T4-A-E2", "        and len(ids) > 0\n", ""),
    ("S48-T4-A-E3", 'isinstance(c, dict) and isinstance(c.get("evidence_ids"), list)', "isinstance(c, dict)"),
    ("S48-T4-A-E3", 'salida.keys() != {"answer", "claims"}', '"claims" not in salida'),
    ("S48-T4-A-E3", "i <= PERMITIDOS", "i & PERMITIDOS"),
    ("S48-T4-B-E1", 'r["recall"] < r["min_recall"]', 'r["recall"] <= r["min_recall"]'),
    ("S48-T4-B-E1", 'r["costo_pen"] > r["tope_pen"]', 'r["costo_pen"] >= r["tope_pen"]'),
    ("S48-T4-B-E1", 'r["afirmaciones"] == 0 or ', ""),
    ("S48-T4-B-E1", '",".join(motivos)', "motivos[0]"),
    ("S48-T4-B-E2", 'r["tokens_salida"] * SALIDA', 'r["tokens_salida"] * ENTRADA'),
    ("S48-T4-B-E2", "r.get(c) is None", "not r.get(c)"),
    ("S48-T4-B-E2", "r.get(c) is None", "c not in r"),
    ("S48-T4-B-E3", 'for f in filas) / len(filas)', "for f in respondidas) / len(respondidas)"),
    ("S48-T4-B-E3", "len(respondidas) < len(filas) / 2", "not respondidas"),
    ("S48-T4-B-E3", 'sum(f["sostenidas"] for f in respondidas) / sum(f["afirmaciones"] for f in respondidas)',
     'sum(f["sostenidas"] / f["afirmaciones"] for f in respondidas) / len(respondidas)'),
    ("S48-T4-B-E3", "len(respondidas) < len(filas) / 2", "len(respondidas) <= len(filas) / 2"),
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
        for e in s48()["weDo"]["steps"]:
            with self.subTest(e["id"]):
                verdicts = {line.split()[-1] for line in e["solutionCode"]["output"].splitlines()}
                self.assertGreaterEqual(len(verdicts), 2, "an exercise with one verdict accepts a constant")


#: A reference solution of the six functions of the You Do: (starter text, finished text).
REFERENCE = [
    ('    return []\n\ndef clave',
     '    partes = [p.split("\\n", 1) for p in doc["texto"].split("## ")[1:]]\n    return [{**{c: doc[c] for c in ("doc_id", "version", "acl", "vigente")}, "section": seccion,\n             "id": f"{doc[\'doc_id\']}#{seccion}", "text": texto.strip()} for seccion, texto in partes]\n\ndef clave'),
    ('    return "PENDIENTE"\n',
     '    campos = [f["doc_id"], f["section"], f["version"], f["text"]]\n    return hashlib.sha256(json.dumps(campos).encode()).hexdigest()\n'),
    ('    return list(indice.values())\n',
     '    return [f for f in indice.values() if f["vigente"] and roles & f["acl"]]\n'),
    ('    return {}\n',
     '    def a_escala(p):\n        bajo, alto = min(p.values()), max(p.values())\n        return {d: (x - bajo) / (alto - bajo) if alto > bajo else 0.0 for d, x in p.items()}\n    lex, vec = a_escala(lexico), a_escala(vector)\n    return {d: 0.5 * lex[d] + 0.5 * vec[d] for d in lex}\n'),
    ('busca MARCA\n    return "PASS"\n',
     'busca MARCA\n    try:\n        salida = json.loads(texto_json)\n    except json.JSONDecodeError:\n        return "VALIDATE_OUTPUT_SCHEMA"\n    if not isinstance(salida, dict) or salida.keys() != {"answer", "claims"}:\n        return "VALIDATE_OUTPUT_SCHEMA"\n    if not salida["claims"] or MARCA in salida["answer"].upper():\n        return "REJECT_UNGROUNDED_OUTPUT"\n    for c in salida["claims"]:\n        ids = c["evidence_ids"]\n        if not ids or not set(ids) <= contexto.keys():\n            return "REJECT_UNGROUNDED_OUTPUT"\n        if not terminos(c["text"]) <= terminos(" ".join(contexto[i] for i in ids)):\n            return "REJECT_UNGROUNDED_OUTPUT"\n    citado = " ".join(contexto[i] for c in salida["claims"] for i in c["evidence_ids"])\n    if not terminos(salida["answer"]) <= terminos(citado):\n        return "REJECT_UNGROUNDED_OUTPUT"\n    return "PASS"\n'),
    ('soporte y costo\n    return "PASS"\n',
     'soporte y costo\n    motivos = {"VALIDATE_OUTPUT_SCHEMA": ["schema"], "REJECT_UNGROUNDED_OUTPUT": ["soporte"]}.get(estado, [])\n    if costo_pen > TOPE_PEN:\n        motivos = [*motivos, "costo"]\n    return "ABSTAIN_WITH_REASON:" + ",".join(motivos) if motivos else "PASS"\n'),
]


class TheYouDoCanFail(unittest.TestCase):
    def finished(self, skip: int | None = None) -> str:
        edits = [e for i, e in enumerate(REFERENCE) if i != skip]
        return mutated(s48()["youDo"]["starterCode"], *edits)

    def pending(self, code: str) -> str:
        return next(line for line in stdout_of(code).splitlines() if line.startswith("revisiones pendientes"))

    @needs_content_py
    def test_the_untouched_starter_fails_every_check(self) -> None:
        out = stdout_of(s48()["youDo"]["starterCode"])
        self.assertIn("revisiones pendientes 11", out, "a stub that already passes a check teaches nothing")
        self.assertTrue(out.endswith("decision NO PUBLICAR"), "pending checks block the release")

    @needs_content_py
    def test_a_finished_assistant_passes(self) -> None:
        out = stdout_of(self.finished())
        self.assertIn("revisiones pendientes 0 []", out, "the reference solution must satisfy the checks")
        self.assertIn("recall@1 léxico 0.67 híbrido 1.0", out, "the hybrid search must beat its baseline on the holdout")
        self.assertIn("visita REQUEST_AUTHORIZED_CONTEXT None []", out, "no role, no context")

        own = mutated(self.finished(), ("    # agrega aquí las tuyas; si el híbrido falla alguna, explica por qué\n",
                                        '    ("¿Atienden los sábados?", "d1#horario"),\n'))
        self.assertIn("revisiones pendientes 0 []", stdout_of(own), "adding a hard question, as asked, must not block the release")

    @needs_content_py
    def test_each_missing_function_is_named(self) -> None:
        for i, want in enumerate(("partir", "clave", "permisos", "fusion", "validar", "decidir")):
            with self.subTest(want):
                self.assertIn(f"'{want}'", self.pending(self.finished(skip=i)), "the check of this function must fail")

    @needs_content_py
    def test_wrong_assistants_are_caught(self) -> None:
        breaks = [
            ('f["vigente"] and ', "", "borrado"),
            ('[f["doc_id"], f["section"], f["version"], f["text"]]', '[f["text"]]', "clave"),
            (' or MARCA in salida["answer"].upper()', "", "trampa"),
            ("0.5 * lex[d] + 0.5 * vec[d]", "0.5 * lexico[d] + 0.5 * vector[d]", "fusion"),
            ('if not terminos(c["text"]) <= terminos(" ".join(contexto[i] for i in ids)):', "if False:", "validar"),
            ('if not terminos(salida["answer"]) <= terminos(citado):', "if False:", "validar"),
            ("if costo_pen > TOPE_PEN:", "if costo_pen >= TOPE_PEN:", "decidir"),
        ]
        for old, new, want in breaks:
            with self.subTest(want):
                self.assertIn(f"'{want}'", self.pending(mutated(self.finished(), (old, new))), "the check must notice this mistake")

    def test_requirements_rubric_and_starter_agree(self) -> None:
        yd = s48()["youDo"]
        self.assertEqual(sum(int(r["weight"].rstrip("%")) for r in yd["rubric"]), 100, "the weights add up to 100")
        reqs = " ".join(yd["requirements"])
        for name in ("partir", "clave", "candidatos", "fusion", "validar", "decidir", "revisar", "MIS_PREGUNTAS",
                     "ABSTAIN_WITH_REASON:", "REQUEST_AUTHORIZED_CONTEXT", "NO PUBLICAR"):
            self.assertIn(name, reqs, f"the requirements name {name}")
            self.assertIn(name, yd["starterCode"], f"the starter carries {name}")


class TheExamTeachesWhatTheSectionDoes(unittest.TestCase):
    CONCEPTS = [c for c in ("embeddings-similarity", "limits-versions-eval", "chunking-metadata-dedup", "acl-deletion-provenance",
                            "lexical-vector-hybrid-rerank", "context-cites-permissions", "structured-grounding",
                            "retrieval-answer-eval-cost-abstain") for _ in range(3)]
    ABSOLUTE = re.compile(r"\b(siempre|nunca|jam[aá]s|todos?|todas?|ning[uú]n[oa]?|nada|solo|[uú]nicamente)\b", re.I)
    STOP = set("el la los las un una lo al del a con contra de desde en entre hacia hasta para por segun sin sobre "
               "y e o u ni pero que no mas muy como cuando si su sus se es son ser esta este esa ese cual qué".split())

    def bank(self) -> list[dict]:
        return exam_bank.bank_for("ai-governance")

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
        for gone in ("status HTTP", "salario del labeler", "velocidad del mouse", "Qué canción suena", "Quién es el CEO",
                     "Entrenar GPU kernels", "quality attribute de color", "Implicar parentesco"):
            with self.subTest(gone):
                self.assertNotIn(gone, blob, f"{gone!r} came back")

    def test_the_numbers_in_the_items_add_up(self) -> None:
        """The keys that rest on arithmetic, computed here with the section's rules."""
        bank = self.bank()
        key = [q["options"][q["correctIndex"]] for q in bank]
        a, b = (0.8, 0.2), (3, 3)
        cosine = [v[0] / (v[0] ** 2 + v[1] ** 2) ** 0.5 for v in (a, b)]
        self.assertGreater(b[0], a[0], "B wins by dot product with [1, 0]")
        self.assertGreater(cosine[0], cosine[1], "A wins by cosine")
        self.assertTrue(key[5].startswith("0.5"), "one of two right chunks in the top 2")
        self.assertEqual(key[22], f"{(2000 * 0.02 + 1000 * 0.08) / 1000:.2f} PEN", "the cost of 2000 in and 1000 out")
        wrong = {f"{3000 * 0.02 / 1000:.2f} PEN", f"{3000 * 0.08 / 1000:.2f} PEN", f"{0.02 + 0.08:.2f} PEN"}
        self.assertEqual(set(bank[22]["options"]) - {key[22]}, wrong, "each distractor is the slip its explanation names")


if __name__ == "__main__":
    unittest.main()
