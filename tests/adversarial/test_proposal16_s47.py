'''Proposal 16, S47 (MLOps: experiments, registry and serving): the findings of the review.

First, the P1s. The rollback rule answered ROLLBACK_TO_LAST_GOOD exactly when the previous version was incompatible or
nobody had rehearsed the return, and also when no version had been retired; the text of the same block sent the last
case to REVIEW_RETIREMENT. The serving rule activated a fallback that did not exist or was never tested. The
comparison checked the lineage of the candidate only: the baseline was a bare number, and the outcome asked for equal
data and code, which leaves nothing to compare. And the You Do had no check that could fail.

Second, evidence typed by hand: any text starting with `sha256:` was a digest, `approved: True` served for any file,
`contract_tests: 3` was a test run, p95 and the fallback rehearsal were given.

Third, fixtures that let a wrong solution through: one adverse record broke every rule, each E1 had one passing record
and its starter was the inverted predicate.

Fourth, figures that taught another block, warnings without a running counterexample, and an exam bank with joke
distractors, every key at position 1 and explanations of a few English words.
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
SECTION = ROOT / "src" / "lib" / "course" / "sections" / "s47-opensource.ts"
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
const section = mod.section47 ?? mod.default?.section47;
if (!section) throw new Error('section47 not found in ' + Object.keys(mod).join(','));
console.log(JSON.stringify(section));
"""


@lru_cache(maxsize=None)
def s47() -> dict:
    script = DUMP.format(path=str(SECTION))
    done = subprocess.run(["node", "--import", "tsx", "--input-type=module", "-e", script],
                          cwd=ROOT, capture_output=True, text=True, timeout=300)
    if done.returncode != 0:
        raise RuntimeError("could not read S47 through tsx: " + done.stderr[-800:])
    return json.loads(done.stdout)


def block(subtopic: str) -> dict:
    hits = [b for b in s47()["theory"] if b.get("subtopicId") == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one theory block {subtopic!r}, found {len(hits)}")
    return hits[0]


def prose(subtopic: str) -> str:
    b = block(subtopic)
    return " ".join(b["paragraphs"]) + " " + b.get("callout", {}).get("content", "")


def demo(subtopic: str) -> dict:
    hits = [d for d in s47()["iDo"]["steps"] if d["subtopicId"] == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one demo for {subtopic!r}, found {len(hits)}")
    return hits[0]


def exercise(ex_id: str) -> dict:
    hits = [e for e in s47()["weDo"]["steps"] if e.get("id") == ex_id]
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
    out = [(b.get("subtopicId") or b["heading"], b["code"]["code"]) for b in s47()["theory"] if b.get("code")]
    out += [(d["demoId"], d["code"]["code"]) for d in s47()["iDo"]["steps"]]
    out += [(e["id"], e["solutionCode"]["code"]) for e in s47()["weDo"]["steps"]]
    out.append(("youDo", s47()["youDo"]["starterCode"]))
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


TECHNIQUES = ("S47-T1-A", "S47-T1-B", "S47-T2-A", "S47-T2-B", "S47-T3-A", "S47-T3-B", "S47-T4-A", "S47-T4-B")


class EveryPinRuns(unittest.TestCase):
    @needs_content_py
    def test_theory_and_demo_code_prints_its_pinned_output(self) -> None:
        snippets = [(b.get("subtopicId") or b["heading"], b["code"]) for b in s47()["theory"] if b.get("code")]
        snippets += [(d["demoId"], d["code"]) for d in s47()["iDo"]["steps"]]
        # A floor, not a ceiling: it catches a lost example without blocking an added one.
        self.assertGreaterEqual(len(snippets), 17, f"a theory or demo example was lost: {[n for n, _ in snippets]}")
        for name, code in snippets:
            with self.subTest(name):
                self.assertEqual(stdout_of(code["code"]), code["output"].rstrip("\n"),
                                 f"{name} no longer prints its pin; run the code and paste what it prints")

    @needs_content_py
    def test_every_solution_hits_its_pin_and_no_starter_does(self) -> None:
        for e in s47()["weDo"]["steps"]:
            with self.subTest(e["id"]):
                pin = e["solutionCode"]["output"].rstrip("\n")
                self.assertEqual(stdout_of(e["solutionCode"]["code"]), pin, f"{e['id']} solution misses its pin")
                done = run_py(e["starterCode"]["code"])
                self.assertEqual(done.returncode, 0, f"{e['id']} starter must run so the learner can compare: {done.stderr[-300:]}")
                self.assertNotEqual(done.stdout.rstrip("\n"), pin, f"{e['id']}: the starter already prints the expected output")


class WarningsRun(unittest.TestCase):
    """B8: each technique block shows the mistake and its fix, and both outputs are pinned."""

    def test_every_block_labels_and_prints_both_halves(self) -> None:
        for sub in TECHNIQUES:
            code = block(sub)["code"]
            with self.subTest(sub):
                self.assertIn("# Error", code["code"], f"{sub} warns without showing the mistake")
                self.assertIn("# Corrección", code["code"], f"{sub} shows no fix")
                self.assertRegex(code["output"], r"(?m)^error:", f"{sub}: the mistake must print its effect")
                self.assertRegex(code["output"], r"(?m)^correccion:", f"{sub}: the fix must print")

    @needs_content_py
    def test_the_seed_and_not_luck_repeats_the_run(self) -> None:
        """The example trains for real: the same seed gives the same hits, another seed gives others."""
        code = block("S47-T1-A")["code"]
        probe = code["code"] + "\nprint([entrenar(2, {'intentos': 3}) for _ in range(3)], entrenar(7, {'intentos': 3}))"
        self.assertTrue(stdout_of(probe).endswith("[40, 40, 40] 46"), "the text quotes 40 and 46 hits")
        self.assertIn("la semilla 2 da 40 aciertos y la 7 da 46", prose("S47-T1-A"), "the text must quote what the code prints")

    @needs_content_py
    def test_the_batch_limit_comes_from_a_measurement(self) -> None:
        self.assertIn("lote 64 p95 194 dentro\nlote 128 p95 380 fuera", demo("S47-T3-B")["code"]["output"], "64 is the largest size inside the SLO")
        self.assertIn("SLO_MS, MAX_LOTE = 200, 64", block("S47-T3-B")["code"]["code"], "the theory uses the limit the demo measures")


class TheRollbackNeedsSomewhereToGo(unittest.TestCase):
    """The lead: `retired=set()` and an incomplete audit got ROLLBACK_TO_LAST_GOOD against the text."""

    PROBE = "\n".join([
        "mala = {**lista, 'last_good': {**lista['last_good'], 'features': 'features-v2'}}",
        "nada = {**lista, 'retiradas': set(), 'auditoria': {}}",
        "print([decidir({**e, 'monitoreo': m}) for e in (lista, mala, nada, {**lista, 'auditoria': {}}) for m in ('falla', 'sano')])"])
    WANT = str(["ROLLBACK_TO_LAST_GOOD", "PASS", "ACTIVATE_SAFE_FALLBACK", "REHEARSE_ROLLBACK",
                "ROLLBACK_TO_LAST_GOOD", "PASS", "ROLLBACK_TO_LAST_GOOD", "REVIEW_RETIREMENT"])

    @needs_content_py
    def test_theory_separates_the_need_from_the_possibility(self) -> None:
        code = block("S47-T4-B")["code"]["code"]
        self.assertTrue(stdout_of(code + "\n" + self.PROBE).endswith(self.WANT), "the rule of T4-B changed")
        # Negative control: the old predicate gave one token to every failed clause.
        old = ("lista = {'last_good': {'features': 'features-v3'}, 'retiradas': {'1.0.0'}, 'auditoria': {'1.0.0': {}}}\n"
               "def decidir(e):\n    ok = e['last_good']['features'] == 'features-v3' and e['retiradas'] and e['auditoria']\n"
               "    return 'PASS' if ok else 'ROLLBACK_TO_LAST_GOOD'\n")
        self.assertNotIn(self.WANT, stdout_of(old + self.PROBE), "the probe no longer tells the two rules apart")

    def test_exercises_give_the_same_answers(self) -> None:
        e1 = exercise("S47-T4-B-E1")["solutionCode"]["output"]
        for line in ("sin_retiradas PASS", "sano_sin_auditoria REVIEW_RETIREMENT", "falla_sin_auditoria ROLLBACK_TO_LAST_GOOD",
                     "falla_otras_features ACTIVATE_SAFE_FALLBACK", "sano_otras_features REHEARSE_ROLLBACK"):
            self.assertIn(line, e1, "E1 follows the theory")
        self.assertIn("sin_motivo MISSING:audit_entry", exercise("S47-T4-B-E2")["solutionCode"]["output"], "an entry without a reason is a hole")
        self.assertIn("retiro_sin_explicar REVIEW_RETIREMENT", exercise("S47-T4-B-E3")["solutionCode"]["output"], "E3 routes the hole")

    def test_an_untested_fallback_is_never_activated(self) -> None:
        for ex_id, line in (("S47-T3-B-E1", "dos_lentos_sin_respaldo TUNE_BATCH_OR_CAPACITY"),
                            ("S47-T3-B-E2", "lento_sin_ensayo TUNE_BATCH_OR_CAPACITY"),
                            ("S47-T3-B-E3", "saturada_sin_ensayo TUNE_BATCH_OR_CAPACITY")):
            with self.subTest(ex_id):
                self.assertIn(line, exercise(ex_id)["solutionCode"]["output"], "a fallback nobody tested is not a way out")


class TheComparisonNeedsTwoRuns(unittest.TestCase):
    PROBE = "\n".join([
        "otro = {**vigente, 'split': 'holdout-v2'}",
        "print([comparar(candidato, b) for b in (vigente, otro)], comparar({**candidato, 'code': 'latest'}, vigente))"])

    @needs_content_py
    def test_the_baseline_is_checked_too(self) -> None:
        code = block("S47-T1-B")["code"]["code"]
        self.assertTrue(stdout_of(code + "\n" + self.PROBE).endswith("['PASS', 'INVALIDATE_COMPARISON'] INVALIDATE_COMPARISON"),
                        "a baseline measured on another holdout must not be compared")

    def test_the_outcome_asks_for_the_same_exam_and_not_the_same_model(self) -> None:
        outcome = s47()["learningOutcomes"][1]["text"]
        self.assertIn("el mismo holdout", outcome, "what must match is the measurement")
        self.assertNotRegex(outcome, r"(?i)code|commit|data,", "equal code and data leave nothing to compare")


class TheFiguresTeachTheirBlock(unittest.TestCase):
    def data(self, figure_id: str) -> str:
        text = (ROOT / "src/components/course/figures/data/misc.ts").read_text(encoding="utf-8")
        return text.split(f"'{figure_id}': {{", 1)[1].split("\n  },", 1)[0]

    def test_each_figure_sits_beside_what_it_draws(self) -> None:
        places = {b["figure"]["id"]: b.get("subtopicId", b["heading"]) for b in s47()["theory"] if b.get("figure")}
        for figure_id, place in (("S47-model-lineage", "S47-T1-B"), ("S47-registry-promotion", "S47-T2-A"),
                                 ("S47-shadow-vs-canary", "Shadow: medir sin que nadie vea la respuesta"),
                                 ("S47-canary-budget", "S47-T4-A")):
            self.assertEqual(places.get(figure_id), place, f"{figure_id} used to illustrate another topic")

    def test_figure_numbers_and_tokens_match_the_code(self) -> None:
        budget, code = self.data("S47-canary-budget"), block("S47-T4-A")["code"]["code"]
        self.assertIn("MAX_ERROR, MAX_CAIDA, MIN_MUESTRA = 0.01, 0.05, 200", code, "the limits the figure draws")
        for piece in ("errores > 1 %", "más de 5 puntos", "menos de 200 casos", "STOP_CANARY", "COLLECT_MORE_SHADOW_EVIDENCE"):
            self.assertIn(piece, budget, f"the canary figure no longer shows {piece}")
        lineage = self.data("S47-model-lineage")
        for piece in ("ds-v2", "3b8e0d1", "'39'", "ds-v3", "9f2c1ab", "'41'"):
            self.assertIn(piece, lineage, f"the lineage figure no longer shows the worked example: {piece}")
        self.assertIn("label: 'shadow', value: 0", self.data("S47-shadow-vs-canary"), "nobody sees a shadow answer")


class TheTextIsClean(unittest.TestCase):
    def test_instructions_carry_no_residue(self) -> None:
        for e in s47()["weDo"]["steps"]:
            with self.subTest(e["id"]):
                self.assertNotIn("debe devolver el PASS del contrato", e["instruction"], "E3 never prints PASS")
                self.assertNotIn("solutionCode", e["starterCode"]["code"], "authoring residue in a starter")

    def test_the_closing_ids_come_with_their_names(self) -> None:
        texts = [t for t in learner_strings(s47()) if t != s47()["youDo"]["title"]]
        for text in texts:
            if "CP-N4-B" in text:
                self.assertIn("«Plataforma de Datos y ML en Producción»", text, "a bare id")
            if "CF-4" in text:
                self.assertIn("CF-4, el control que revisa", text, "a bare id")

    def test_no_sentence_is_over_32_words(self) -> None:
        for text in learner_strings({k: v for k, v in s47().items() if k != "resources"}):
            for sentence in re.split(r"(?<=[.!?])[*»”)]*\s+|\n", text):
                with self.subTest(sentence[:40]):
                    self.assertLessEqual(len(sentence.split()), 32, f"split it (D1): {sentence!r}")

    def test_a_digest_is_computed_and_not_recognised_by_its_prefix(self) -> None:
        for sub in ("S47-T2-B-E1", "S47-T2-B-E2", "S47-T2-B-E3"):
            code = exercise(sub)["solutionCode"]["code"]
            self.assertIn("hashlib.sha256(", code, f"{sub}: the hash must be computed from the bytes")
            self.assertNotIn('startswith("sha256', code, f"{sub}: the prefix proves nothing")


#: (exercise, old, new): a plausible wrong answer planted in the solution; the pin must catch it.
MUTATIONS = [
    ("S47-T1-A-E1", 'record["seed"] is not None', 'bool(record["seed"])'),
    ("S47-T1-A-E1", ' and bool(record["params"])', ''),
    ("S47-T1-A-E1", 'abs(record["metric"] - record["rerun_metric"])', '(record["metric"] - record["rerun_metric"])'),
    ("S47-T1-A-E1", '<= record["tolerance"]', '< record["tolerance"]'),
    ("S47-T1-A-E1", 'record["seed"] is not None and ', ''),
    ("S47-T1-A-E2", 'record.get(campo) is None', 'not record.get(campo)'),
    ("S47-T1-A-E2", 'record.get(campo) is None', 'campo not in record'),
    ("S47-T1-A-E2", '    if record.get("seed") is None or not record.get("params"):\n        return "MARK_RUN_NONREPRODUCIBLE"\n', ''),
    ("S47-T1-A-E2", '("rerun_metric", "tolerance")', '("tolerance",)'),
    ("S47-T1-A-E3", 'all(abs(record["metric"] - r) <= record["tolerance"] for r in record["repeticiones"])', 'abs(record["metric"] - sum(record["repeticiones"]) / len(record["repeticiones"])) <= record["tolerance"]'),
    ("S47-T1-A-E3", ' < 2', ' < 1'),
    ("S47-T1-A-E3", ' or len(record["repeticiones"]) < 2', ''),
    ("S47-T1-A-E3", 'all(abs', 'any(abs'),
    ("S47-T1-B-E1", 'es_commit(run["code"])', 'run["code"] != "latest"'),
    ("S47-T1-B-E1", ' and bool(run["env"])', ''),
    ("S47-T1-B-E1", ' and run["split"] != "train"', ''),
    ("S47-T1-B-E1", '(run["split"], run["metric"]) == (base["split"], base["metric"])', 'run["split"] == base["split"]'),
    ("S47-T1-B-E1", '(run["split"], run["metric"]) == (base["split"], base["metric"])', 'run["metric"] == base["metric"]'),
    ("S47-T1-B-E1", 'run["aciertos"] > base["aciertos"]', 'run["aciertos"] >= base["aciertos"]'),
    ("S47-T1-B-E2", 'base is None or base.get("aciertos") is None', 'not base or not base.get("aciertos")'),
    ("S47-T1-B-E2", ' or base.get("aciertos") is None', ' or "aciertos" not in base'),
    ("S47-T1-B-E2", '(run["split"], run["metric"]) == (base["split"], base["metric"])', 'run["metric"] == base["metric"]'),
    ("S47-T1-B-E2", '    if not es_commit(run["code"]) or run["split"] == "train":\n        return "INVALIDATE_COMPARISON"\n    if base', '    if base'),
    ("S47-T1-B-E3", 'buscar(TABLA, vigente)', 'TABLA[0]'),
    ("S47-T1-B-E3", '(run["split"], run["metric"]) == (base["split"], base["metric"])', 'True'),
    ("S47-T1-B-E3", 'not es_commit(run["code"]) or ', ''),
    ("S47-T1-B-E3", 'return "CONTINUE" if run["aciertos"] > base["aciertos"] else "KEEP_BASELINE"', 'return "CONTINUE"'),
    ("S47-T2-A-E1", 'record["signature"] == SERVICE_SIG', 'record["signature"]["input"] == SERVICE_SIG["input"]'),
    ("S47-T2-A-E1", 'record["signature"] == SERVICE_SIG', 'record["signature"]["input"].keys() == SERVICE_SIG["input"].keys() and record["signature"]["output"] == SERVICE_SIG["output"]'),
    ("S47-T2-A-E1", 'record["stage"] == "staging"', 'record["stage"] != "production"'),
    ("S47-T2-A-E1", '    if aprobacion["digest"] != record["digest"]:\n        return "REQUEST_MODEL_APPROVAL"\n', ''),
    ("S47-T2-A-E1", 'return "PASS" if aprobacion["approved"] else "DENY_MODEL_PROMOTION"', 'return "PASS"'),
    ("S47-T2-A-E2", ' or aprobacion["digest"] != record["digest"]', ''),
    ("S47-T2-A-E2", 'aprobacion is None or', 'aprobacion is None or not aprobacion["approved"] or'),
    ("S47-T2-A-E2", '    if not meets_contract:\n        return "DENY_MODEL_PROMOTION"\n    aprobacion', '    aprobacion'),
    ("S47-T2-A-E3", 'propias[-1]', 'propias[0]'),
    ("S47-T2-A-E3", 'propias[-1]', 'record["historial"][-1]'),
    ("S47-T2-A-E3", '    if record["stage"] != "staging":\n        return "DENY_MODEL_PROMOTION"\n', ''),
    ("S47-T2-A-E3", ' if r["digest"] == record["digest"]', ''),
    ("S47-T2-B-E1", 'huella(record["archivo"]) == record["digest"]', 'record["digest"].startswith("sha256:")'),
    ("S47-T2-B-E1", ' and record["feature_version"] == record["serving_feature_version"]', ''),
    ("S47-T2-B-E1", '.strip()', ''),
    ("S47-T2-B-E1", 'all(record["card"].get(s, "").strip() for s in SECCIONES)', 'len(record["card"]) == 4 and all(v.strip() for v in record["card"].values())'),
    ("S47-T2-B-E2", '.strip()', ''),
    ("S47-T2-B-E2", '",".join(faltan)', 'faltan[0]'),
    ("S47-T2-B-E2", '    if not record.get("card"):\n        return "MISSING:card"\n    faltan = [s for s in SECCIONES if not record["card"]', '    faltan = [s for s in SECCIONES if not (record.get("card") or {})'),
    ("S47-T2-B-E2", 'not mismo or ', ''),
    ("S47-T2-B-E3", 'all(leidas.get(titulo) for titulo in EXIGIDAS)', 'all(t in carpeta.get("card.md", "") for t in EXIGIDAS)'),
    ("S47-T2-B-E3", 'all(leidas.get(titulo) for titulo in EXIGIDAS)', 'all(t in leidas for t in EXIGIDAS)'),
    ("S47-T2-B-E3", 'hashlib.sha256(carpeta["modelo.bin"]).hexdigest() != anotada', 'len(anotada) != 64'),
    ("S47-T3-A-E1", 'math.isclose(x, y, abs_tol=1e-9)', 'x == y'),
    ("S47-T3-A-E1", 'len(lotes) == len(linea) and ', ''),
    ("S47-T3-A-E1", ') < record["decision_time"]', ') <= record["decision_time"]'),
    ("S47-T3-A-E1", 'all(record["contract_tests"]', 'any(record["contract_tests"]'),
    ("S47-T3-A-E1", 'mismos_valores and sin_leakage', 'sin_leakage'),
    ("S47-T3-A-E2", 'PRUEBAS <= pruebas.keys()', 'True'),
    ("S47-T3-A-E2", 'PRUEBAS <= pruebas.keys()', 'bool(pruebas)'),
    ("S47-T3-A-E2", ' or not all(pruebas.values())', ''),
    ("S47-T3-A-E2", ' or not sin_leakage', ''),
    ("S47-T3-A-E3", 'a, b = dict(lotes), dict(linea)', 'a, b = dict(lotes), {c: v for (c, _), (_, v) in zip(lotes, linea)}'),
    ("S47-T3-A-E3", 'bool(a) and ', ''),
    ("S47-T3-A-E3", 'bool(a) and a.keys() == b.keys()', 'bool(a)'),
    ("S47-T3-A-E3", 'not math.isclose(a[c], b[c], abs_tol=1e-9)', 'a[c] != b[c]'),
    ("S47-T3-B-E1", 'ordenados[math.ceil(0.95 * len(ordenados)) - 1]', 'sum(ordenados) / len(ordenados)'),
    ("S47-T3-B-E1", 'ordenados[math.ceil(0.95 * len(ordenados)) - 1]', 'ordenados[-1]'),
    ("S47-T3-B-E1", 'p95 <= record["slo_ms"]', 'p95 < record["slo_ms"]'),
    ("S47-T3-B-E1", ' and ensayo <= record["slo_ms"]', ''),
    ("S47-T3-B-E1", '"ACTIVATE_SAFE_FALLBACK" if respaldo else "TUNE_BATCH_OR_CAPACITY"', '"ACTIVATE_SAFE_FALLBACK"'),
    ("S47-T3-B-E1", '1 <= record["batch_size"] <= MAX_LOTE', 'record["batch_size"] >= 1'),
    ("S47-T3-B-E2", 'respaldo = ensayo is not None and', 'respaldo = bool(ensayo) and'),
    ("S47-T3-B-E2", '"ACTIVATE_SAFE_FALLBACK" if respaldo else "TUNE_BATCH_OR_CAPACITY"', '"ACTIVATE_SAFE_FALLBACK" if respaldo else "MISSING:fallback_ms"'),
    ("S47-T3-B-E2", '    if not 1 <= record["batch_size"] <= 64:\n        return "TUNE_BATCH_OR_CAPACITY"\n', ''),
    ("S47-T3-B-E3", 'max(cumplen)', 'min(cumplen)'),
    ("S47-T3-B-E3", 'p95(tiempos) <= SLO_MS', 'min(tiempos) <= SLO_MS'),
    ("S47-T3-B-E3", '"ACTIVATE_SAFE_FALLBACK" if respaldo else "TUNE_BATCH_OR_CAPACITY"', '"ACTIVATE_SAFE_FALLBACK"'),
    ("S47-T3-B-E3", ' if respaldo else "REHEARSE_FALLBACK"', ''),
    ("S47-T4-A-E1", 'exposicion_ok = record["served_pct"] == 0', 'exposicion_ok = record["served_pct"] <= 10'),
    ("S47-T4-A-E1", 'record["served_pct"] <= 10', 'record["served_pct"] < 10'),
    ("S47-T4-A-E1", 'record["mode"] == "canary" and ', ''),
    ("S47-T4-A-E1", 'tasa(nuevo, "errores") <= MAX_ERROR', 'tasa(nuevo, "errores") < MAX_ERROR'),
    ("S47-T4-A-E1", 'tasa(nuevo, "errores") <= MAX_ERROR', 'True'),
    ("S47-T4-A-E1", ' and caida <= MAX_CAIDA', ''),
    ("S47-T4-A-E1", 'MONITORES <= record["hooks"]', 'record["hooks"]'),
    ("S47-T4-A-E2", '    if nuevo["n"] == 0:\n', '    if nuevo["n"] < MIN_MUESTRA:\n'),
    ("S47-T4-A-E2", '    if nuevo["n"] < MIN_MUESTRA:\n        return "MISSING:muestra"\n', ''),
    ("S47-T4-A-E2", ' or caida > MAX_CAIDA', ''),
    ("S47-T4-A-E2", 'MONITORES <= (record.get("hooks") or set())', 'bool(record.get("hooks"))'),
    ("S47-T4-A-E3", '/ len(revisadas)', '/ len(filas)'),
    ("S47-T4-A-E3", 'errores / len(filas)', 'errores / len(registro)'),
    ("S47-T4-A-E3", 'len(revisadas) < MIN_REVISADAS', 'len(filas) < MIN_REVISADAS'),
    ("S47-T4-A-E3", '<= MAX_CAIDA\n', '<= 1\n'),
    ("S47-T4-B-E1", 'previa["version"] != record["current"] and ', ''),
    ("S47-T4-B-E1", ' and previa["version"] not in record["retired"]', ''),
    ("S47-T4-B-E1", ' and previa["features"] == FEATURES_HOY', ''),
    ("S47-T4-B-E1", ' and previa["drill_s"] <= RTO_S', ''),
    ("S47-T4-B-E1", '"ROLLBACK_TO_LAST_GOOD" if vuelta else "ACTIVATE_SAFE_FALLBACK"', '"ROLLBACK_TO_LAST_GOOD"'),
    ("S47-T4-B-E1", 'record["retired"] <= record["audit"].keys()', 'bool(record["retired"] and record["audit"])'),
    ("S47-T4-B-E2", 'e.get("by") and e.get("reason")', 'e.get("by")'),
    ("S47-T4-B-E2", 'all(e.get("by")', 'any(e.get("by")'),
    ("S47-T4-B-E2", '"ACTIVATE_SAFE_FALLBACK" if sin_vuelta else "ROLLBACK_TO_LAST_GOOD"', '"ROLLBACK_TO_LAST_GOOD"'),
    ("S47-T4-B-E2", '    if sin_vuelta:\n        return "MISSING:rollback_drill"\n', ''),
    ("S47-T4-B-E3", ' if linea["accion"] == "retirar"', ''),
    ("S47-T4-B-E3", 'previa["estado"] == "lista" and ', ''),
    ("S47-T4-B-E3", '"ROLLBACK_TO_LAST_GOOD" if vuelta else "ACTIVATE_SAFE_FALLBACK"', '"ROLLBACK_TO_LAST_GOOD"'),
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
        for e in s47()["weDo"]["steps"]:
            with self.subTest(e["id"]):
                verdicts = {line.split()[-1] for line in e["solutionCode"]["output"].splitlines()}
                self.assertGreaterEqual(len(verdicts), 2, "an exercise with one verdict accepts a constant")

    @needs_content_py
    def test_the_old_fixtures_hid_the_mistakes(self) -> None:
        """Negative control: on the records before this round, these mistakes went unseen or the key was wrong."""
        old_cases = [
            # any text with the prefix was a digest
            ("print('sha256:model'.startswith('sha256:'), 'sha256:'.startswith('sha256:'))", "True True"),
            # the adverse T4-A record broke five rules, so checking the hooks alone was enough
            ("good, bad = (5, .01, .004, True), (100, -.2, .1, False)\n"
             "full = [t <= 10 and q >= -.02 and e <= .01 and h for t, q, e, h in (good, bad)]\n"
             "print(full == [h for *_, h in (good, bad)])", "True"),
            # a candidate of another holdout beat a bare number
            ("print(0.82 > 0.78)", "True"),
        ]
        for code, pin in old_cases:
            with self.subTest(code[:40]):
                self.assertEqual(stdout_of(code), pin, "the old fixture no longer hides the mistake; recheck the control")


#: A reference solution of the six functions of the You Do: (starter text, finished text).
REFERENCE = [
    ('    # Completa: PASS, MARK_RUN_NONREPRODUCIBLE o INVESTIGATE_RANDOMNESS (T1-A)\n    return "PENDIENTE"\n',
     '    if run["seed"] is None or not run["params"]:\n        return "MARK_RUN_NONREPRODUCIBLE"\n    if repeticion is None or tolerancia is None:\n        return "INVESTIGATE_RANDOMNESS"\n    return "PASS" if abs(run["aciertos"] - repeticion) <= tolerancia else "MARK_RUN_NONREPRODUCIBLE"\n'),
    ('    # Aquí basta con split y metric; el commit lo revisa quien aprueba\n    return "PENDIENTE"\n',
     '    if run["split"] == "train":\n        return "INVALIDATE_COMPARISON"\n    if base is None:\n        return "RESTORE_LINEAGE"\n    if (run["split"], run["metric"]) != (base["split"], base["metric"]):\n        return "INVALIDATE_COMPARISON"\n    return "PASS" if run["aciertos"] > base["aciertos"] else "KEEP_BASELINE"\n'),
    ('    #           REQUEST_MODEL_APPROVAL o PASS, en ese orden de revisión (T2)\n    return "PENDIENTE"\n',
     '    aprobacion = version["approval"]\n    if version["signature"] != SERVICE_SIG or version["stage"] != "staging":\n        return "DENY_MODEL_PROMOTION"\n    if huella(version["peso"]) != version["digest"] or version["feature_version"] != FEATURES_HOY:\n        return "REJECT_MODEL_ARTIFACT"\n    if not all(version["card"].get(s, "").strip() for s in SECCIONES):\n        return "COMPLETE_MODEL_CARD"\n    if aprobacion is None or aprobacion["digest"] != version["digest"]:\n        return "REQUEST_MODEL_APPROVAL"\n    return "PASS" if aprobacion["approved"] else "DENY_MODEL_PROMOTION"\n'),
    ('    # Completa: primero la paridad y después lote, p95 y respaldo (T3)\n    return "PENDIENTE"\n',
     '    iguales = len(lotes) == len(linea) and all(math.isclose(a, b, abs_tol=1e-9) for a, b in zip(lotes, linea))\n    if not iguales:\n        return "DISABLE_INCONSISTENT_SERVING"\n    respaldo = respaldo_ms is not None and respaldo_ms <= SLO_MS\n    p95 = sorted(tiempos)[math.ceil(0.95 * len(tiempos)) - 1]\n    if not 1 <= lote <= MAX_LOTE:\n        return "TUNE_BATCH_OR_CAPACITY"\n    if p95 > SLO_MS:\n        return "ACTIVATE_SAFE_FALLBACK" if respaldo else "TUNE_BATCH_OR_CAPACITY"\n    return "PASS" if respaldo else "REHEARSE_FALLBACK"\n'),
    ('    # Completa: STOP_CANARY, COLLECT_MORE_SHADOW_EVIDENCE o PASS (T4-A)\n    return "PENDIENTE"\n',
     '    n = nuevo["n"]\n    if n == 0:\n        return "COLLECT_MORE_SHADOW_EVIDENCE"\n    caida = round(vigente["aciertos"] / vigente["n"] - nuevo["aciertos"] / n, 4)\n    if nuevo["errores"] / n > MAX_ERROR or caida > MAX_CAIDA:\n        return "STOP_CANARY"\n    return "PASS" if n >= MIN_MUESTRA and MONITORES <= monitores else "COLLECT_MORE_SHADOW_EVIDENCE"\n'),
    ('    # Completa: sigue el alias last_good y revisa features, estado y ensayo (T4-B)\n    return False\n',
     '    previa = registro["versiones"][registro["alias"]["last_good"]]\n    ensayo = previa["ensayo_s"]\n    return (previa["features"] == FEATURES_HOY and previa["estado"] == "lista"\n            and ensayo is not None and ensayo <= RTO_S)\n'),
]


class TheYouDoCanFail(unittest.TestCase):
    def finished(self, skip: int | None = None) -> str:
        edits = [e for i, e in enumerate(REFERENCE) if i != skip]
        return mutated(s47()["youDo"]["starterCode"], *edits)

    def pending(self, code: str) -> str:
        return next(line for line in stdout_of(code).splitlines() if line.startswith("revisiones pendientes"))

    @needs_content_py
    def test_the_untouched_starter_fails_every_check(self) -> None:
        out = stdout_of(s47()["youDo"]["starterCode"])
        self.assertIn("revisiones pendientes 8", out, "a stub that already passes a check teaches nothing")
        self.assertNotIn("EN USO", out, "an unfinished project must not deploy")

    @needs_content_py
    def test_a_finished_project_deploys_only_with_a_written_card(self) -> None:
        out = stdout_of(self.finished())
        self.assertIn("revisiones pendientes 0 []", out, "the reference solution must satisfy the checks")
        self.assertIn("despliegue registrar: COMPLETE_MODEL_CARD", out, "the two empty sections of the card block the deployment")
        written = mutated(self.finished(), ('"limites": "",', '"limites": "solo Tacna",'), ('"riesgos": "",', '"riesgos": "pocos datos",'))
        self.assertIn("despliegue EN USO", stdout_of(written), "with the card written the version is served")

    @needs_content_py
    def test_each_missing_function_is_named(self) -> None:
        for i, want in enumerate(("repetible", "comparar", "registrar", "servible", "canary", "vuelta_lista")):
            with self.subTest(want):
                self.assertIn(f"'{want}'", self.pending(self.finished(skip=i)), "the check of this function must fail alone")

    @needs_content_py
    def test_wrong_projects_are_caught(self) -> None:
        breaks = [
            ('run["seed"] is None', 'not run["seed"]', "repetible"),
            ('(run["split"], run["metric"]) != (base["split"], base["metric"])', "False", "comparar"),
            ('huella(version["peso"]) != version["digest"]', 'not version["digest"].startswith("sha256:")', "registrar"),
            ('aprobacion is None or aprobacion["digest"] != version["digest"]', "aprobacion is None", "registrar"),
            ("len(lotes) == len(linea) and ", "", "servible"),
            ("math.ceil(0.95 * len(tiempos)) - 1", "len(tiempos) // 2", "servible"),
            ("respaldo_ms is not None and respaldo_ms <= SLO_MS", "respaldo_ms is not None", "servible"),
            (" or caida > MAX_CAIDA", "", "canary"),
            ('previa["estado"] == "lista"', "True", "vuelta_lista"),
            ('registro["alias"]["champion"] = registro["alias"]["last_good"]', 'registro["auditoria"].clear()', "auditoria"),
        ]
        for old, new, want in breaks:
            with self.subTest(want, old=old[:40]):
                self.assertIn(f"'{want}'", self.pending(mutated(self.finished(), (old, new))), "the check must notice this mistake")

    def test_requirements_rubric_and_starter_agree(self) -> None:
        yd = s47()["youDo"]
        self.assertEqual(sum(int(r["weight"].rstrip("%")) for r in yd["rubric"]), 100, "the weights add up to 100")
        reqs = " ".join(yd["requirements"])
        for name in ("repetible", "comparar", "registrar", "servible", "decidir_canary", "vuelta_lista", "CARD",
                     "ROLLBACK_TO_LAST_GOOD", "COMPLETE_MODEL_CARD", "ACTIVATE_SAFE_FALLBACK", "auditoria"):
            self.assertIn(name, reqs, f"the requirements name {name}")
            self.assertIn(name, yd["starterCode"], f"the starter carries {name}")


class TheExamTeachesWhatTheSectionDoes(unittest.TestCase):
    CONCEPTS = [c for c in ("tracking-reproducibility", "data-code-env-lineage-compare", "signatures-stages-approvals",
                            "artifacts-card-compat", "batch-online-feature-consistency", "latency-batching-fallback",
                            "shadow-canary-monitoring", "rollback-retire-audit") for _ in range(3)]
    ABSOLUTE = re.compile(r"\b(siempre|nunca|jam[aá]s|todos?|todas?|ning[uú]n[oa]?|nada|solo|[uú]nicamente)\b", re.I)
    STOP = set("el la los las un una lo al del a con contra de desde en entre hacia hasta para por segun sin sobre "
               "y e o u ni pero que no mas muy como cuando si su sus se es son ser esta este esa ese cual qué".split())

    def bank(self) -> list[dict]:
        return exam_bank.bank_for("opensource")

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
        for gone in ("Solo el nombre del café", "El wallpaper del IDE", "El sol sale", "El salario del reviewer",
                     "Mide parentesco", "Track runs for reproducibility", "Hay un commit de docs"):
            with self.subTest(gone):
                self.assertNotIn(gone, blob, f"{gone!r} came back")

    def test_the_numbers_in_the_items_add_up(self) -> None:
        """The key that rests on arithmetic, computed here with the section's rule."""
        times = sorted([100] * 90 + [900] * 10)
        self.assertEqual((times[95 - 1], sum(times) / 100), (900, 180.0), "item 18: position 95 and the mean")
        item = self.bank()[17]
        self.assertIn("p95 es 900 ms", item["options"][item["correctIndex"]], "item 18 keys the p95 and not the mean")

    def test_the_autocheck_asks_about_every_subtopic(self) -> None:
        """T1-B and T3-B had no question; two of the eight asked about the project and the synthetic data."""
        blob = [q["question"] + " ".join(q["options"]) for q in s47()["selfCheck"]["questions"]]
        for i, word in enumerate(("tolerancia", "holdout", "aprobación", "ficha", "vector", "p95", "canary", "ensayo de vuelta")):
            self.assertIn(word, blob[i], f"question {i + 1} covers its subtopic")


if __name__ == "__main__":
    unittest.main()
