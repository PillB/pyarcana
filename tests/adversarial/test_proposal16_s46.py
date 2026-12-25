'''Proposal 16, S46 (data engineering and production orchestration): the findings of the review.

S46 teaches event time and watermarks, one effect per event, dependency graphs and backfills, data contracts,
lineage, incremental loads and data SLOs. The file name and the bank slug (`gpu-computing`) are historical.

First, the P1s. `allowed_lateness` was measured from the event to the watermark, so 105 was admitted and 100 was
dropped although both belong to the window [100, 110); in Beam and Flink it is measured from the end of the
window. The rule was in the theory, the figure, the demo, three exercises, the Autocheck and the You Do. Two We Do
routers used an adverse record with an empty owner as well as broken measures, so the routing the theory teaches
(no owner: page first) printed something else than the pin. And the You Do printed evidence and checked nothing.

Second, fixtures that let a wrong solution through: one adverse record broke every rule, E1 had a single passing
record, `checkpoint == 2` was a magic number, and 16 solutions printed a comparison of two equal strings as
`meets_contract True`.

Third, one rule with two forms: the demo sent an empty owner to PAGE_DATA_OWNER and the exercise to
QUARANTINE_DATASET; quality and lineage shared one verdict; the RTO was the target in the text and the measured
time in the code; the late policies were {drop, side-output, update} in one block and
{update, side-output, quarantine} in the next.

Fourth, warnings without a running counterexample, and an exam bank with joke distractors, every key at position
1 and 23 explanations of a few English words.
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
SECTION = ROOT / "src" / "lib" / "course" / "sections" / "s46-gpu-computing.ts"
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
const section = mod.section46 ?? mod.default?.section46;
if (!section) throw new Error('section46 not found in ' + Object.keys(mod).join(','));
console.log(JSON.stringify(section));
"""


@lru_cache(maxsize=None)
def s46() -> dict:
    script = DUMP.format(path=str(SECTION))
    done = subprocess.run(["node", "--import", "tsx", "--input-type=module", "-e", script],
                          cwd=ROOT, capture_output=True, text=True, timeout=300)
    if done.returncode != 0:
        raise RuntimeError("could not read S46 through tsx: " + done.stderr[-800:])
    return json.loads(done.stdout)


def block(subtopic: str) -> dict:
    hits = [b for b in s46()["theory"] if b.get("subtopicId") == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one theory block {subtopic!r}, found {len(hits)}")
    return hits[0]


def prose(subtopic: str) -> str:
    b = block(subtopic)
    return " ".join(b["paragraphs"]) + " " + b.get("callout", {}).get("content", "")


def demo(subtopic: str) -> dict:
    hits = [d for d in s46()["iDo"]["steps"] if d["subtopicId"] == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one demo for {subtopic!r}, found {len(hits)}")
    return hits[0]


def exercise(ex_id: str) -> dict:
    hits = [e for e in s46()["weDo"]["steps"] if e.get("id") == ex_id]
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
    out = [(b.get("subtopicId") or b["heading"], b["code"]["code"]) for b in s46()["theory"] if b.get("code")]
    out += [(d["demoId"], d["code"]["code"]) for d in s46()["iDo"]["steps"]]
    out += [(e["id"], e["solutionCode"]["code"]) for e in s46()["weDo"]["steps"]]
    out.append(("youDo", s46()["youDo"]["starterCode"]))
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
        snippets = [(b.get("subtopicId") or b["heading"], b["code"]) for b in s46()["theory"] if b.get("code")]
        snippets += [(d["demoId"], d["code"]) for d in s46()["iDo"]["steps"]]
        # A floor, not a ceiling: it catches a lost example without blocking an added one.
        self.assertGreaterEqual(len(snippets), 17, f"a theory or demo example was lost: {[n for n, _ in snippets]}")
        for name, code in snippets:
            with self.subTest(name):
                self.assertEqual(stdout_of(code["code"]), code["output"].rstrip("\n"),
                                 f"{name} no longer prints its pin; run the code and paste what it prints")

    @needs_content_py
    def test_every_solution_hits_its_pin_and_no_starter_does(self) -> None:
        for e in s46()["weDo"]["steps"]:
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
        # Negative control: the shapes this section used to print match the pattern.
        for old in ("meets_contract = ('1A-0' == '1A-0')", 'print("no_dup_rerun", True)'):
            self.assertRegex(old, LITERAL_FLAG, "the pattern no longer catches the shape it guards")


class WarningsRun(unittest.TestCase):
    """B8: each technique block shows the mistake and its fix with the same inputs, and both outputs are pinned."""

    TECHNIQUES = ("S46-T1-A", "S46-T1-B", "S46-T2-A", "S46-T2-B", "S46-T3-A", "S46-T3-B", "S46-T4-A", "S46-T4-B")

    def test_every_block_labels_and_prints_both_halves(self) -> None:
        for sub in self.TECHNIQUES:
            code = block(sub)["code"]
            with self.subTest(sub):
                self.assertIn("# Error", code["code"], f"{sub} warns without showing the mistake")
                self.assertIn("# Corrección", code["code"], f"{sub} shows no fix")
                self.assertRegex(code["output"], r"(?m)^error:", f"{sub}: the mistake must print its effect")
                self.assertRegex(code["output"], r"(?m)^correccion:", f"{sub}: the fix must print")

    @needs_content_py
    def test_a_restart_doubles_the_count_only_without_a_keyed_sink(self) -> None:
        code = block("S46-T1-B")["code"]
        self.assertIn("error: total 140", code["output"], "a set in memory forgets e1 at the restart")
        adding = mutated(code["code"], ("sink[event_id] = minutos  #", "sink[event_id] = sink.get(event_id, 0) + minutos  #"))
        self.assertNotIn("correccion: total 100", stdout_of(adding), "a sink that adds must not reach the right total")

    @needs_content_py
    def test_the_mean_hides_what_the_proportion_shows(self) -> None:
        code = block("S46-T4-B")["code"]
        self.assertIn("error: promedio 14.5 cumple True", code["output"], "nine fast windows hide a slow one")
        self.assertIn("correccion: sli 0.9 DECLARE_DATA_INCIDENT", code["output"], "one window in ten was late")


class LatenessIsMeasuredFromTheWindow(unittest.TestCase):
    """Beam, Basics: a window expires when the watermark passes its maximum timestamp plus allowed lateness."""

    PROBE = "\n".join([
        "print([classify(e, e // 10 * 10 + 10, 110, 5) for e in (112, 105, 100, 98)])",
        "print([classify(105, 110, w, 5) for w in (109, 110, 114, 115)])"])
    WANT = "['ON_TIME', 'ALLOWED_LATE', 'ALLOWED_LATE', 'LATE']\n['ON_TIME', 'ALLOWED_LATE', 'ALLOWED_LATE', 'LATE']"

    @needs_content_py
    def test_theory_and_demo_share_the_window_rule(self) -> None:
        for name, code in (("theory", block("S46-T1-A")["code"]["code"]), ("demo", demo("S46-T1-A")["code"]["code"])):
            with self.subTest(name):
                self.assertTrue(stdout_of(code + "\n" + self.PROBE).endswith(self.WANT), f"{name} breaks the window rule")
        # Negative control: the old rule gives two labels to two events of the same window.
        old = ("def classify(et, fin, wm, gracia):\n    if et > wm:\n        return 'ON_TIME'\n"
               "    return 'ALLOWED_LATE' if wm - et <= gracia else 'LATE'\n")
        self.assertNotIn(self.WANT, stdout_of(old + self.PROBE), "the probe no longer tells the two rules apart")

    @needs_content_py
    def test_the_watermark_does_not_go_back(self) -> None:
        code = block("S46-T1-A")["code"]
        self.assertIn("correccion: watermark acumulado [110, 110]", code["output"], "an old batch must not lower it")
        back = mutated(code["code"], ("max_visto = max(max_visto, *lote)", "max_visto = max(lote)"))
        self.assertIn("correccion: watermark acumulado [110, 100]", stdout_of(back), "the pin must notice a watermark that goes back")

    def test_figure_autocheck_and_text_use_the_same_numbers(self) -> None:
        figure = (ROOT / "src/components/course/figures/S46EventTime.tsx").read_text(encoding="utf-8")
        for piece in ("WATERMARK = 110", "GRACE = 5", "EVENTS = [98, 100, 105, 112]", "start: 100, end: 110, label: 'ALLOWED_LATE'"):
            self.assertIn(piece, figure, f"the figure no longer draws the worked example: {piece}")
        self.assertIn("comparten ventana, así que reciben la misma etiqueta", block("S46-T1-A")["figure"]["caption"], "say what it shows")
        q = next(q for q in s46()["selfCheck"]["questions"] if "allowed_lateness es 5" in q["question"])
        self.assertTrue(q["options"][q["correctIndex"]].startswith("ALLOWED_LATE"), "100 shares the window of 105")


class TheTextAgreesWithTheCode(unittest.TestCase):
    def test_an_empty_owner_and_a_missing_one_get_one_answer(self) -> None:
        """The P1: the exercise expected QUARANTINE_DATASET for a record whose owner was empty."""
        for ex_id, token in (("S46-T3-A-E2", "MISSING:owner"), ("S46-T3-B-E2", "MISSING:owner"), ("S46-T4-B-E2", "MISSING:owner")):
            with self.subTest(ex_id):
                out = exercise(ex_id)["solutionCode"]["output"]
                self.assertIn(f"owner_vacio {token}\nsin_clave {token}", out, "empty and absent are the same hole")
        for sub, token in (("S46-T3-A", "PAGE_DATA_OWNER"), ("S46-T4-B", "ACTIVATE_RECOVERY_RUNBOOK"), ("S46-T3-B", "TRACE_LINEAGE")):
            with self.subTest(sub):
                self.assertIn(f"sin_owner {token}", exercise(f"{sub}-E3")["solutionCode"]["output"], "E3 routes the hole")
                self.assertIn(token, block(sub)["code"]["output"] + demo(sub)["code"]["output"], "theory or demo uses the same token")

    def test_late_policies_are_one_catalogue(self) -> None:
        catalogue = re.compile(r'\{"update", "side-output", "(\w+)"\}')
        found = {m for _, code in shown_code() for m in catalogue.findall(code)}
        self.assertEqual(found, {"drop"}, "the opening names update, side-output and drop; every block uses those three")

    def test_the_rto_is_a_limit_and_not_a_measure(self) -> None:
        self.assertIn("No es una medición", prose("S46-T4-B"), "the text separates the promise from the measure")
        for name, code in shown_code():
            self.assertNotIn("target_rto", code, f"{name}: `rto` was the measured time and `target_rto` the limit")

    def test_instructions_carry_no_residue(self) -> None:
        for e in s46()["weDo"]["steps"]:
            with self.subTest(e["id"]):
                self.assertNotIn("debe devolver el PASS del contrato", e["instruction"], "E3 never prints PASS")
                self.assertNotIn("solutionCode", e["starterCode"]["code"], "authoring residue in a starter")

    def test_the_capstone_id_comes_with_its_name(self) -> None:
        for text in learner_strings(s46()):
            if "CP-N4-B" in text:
                self.assertIn("«Plataforma de Datos y ML en Producción» (`CP-N4-B`), que cierras en S47", text, "a bare id")

    def test_no_sentence_is_over_32_words(self) -> None:
        for text in learner_strings({k: v for k, v in s46().items() if k != "resources"}):
            for sentence in re.split(r"(?<=[.!?])[*»”)]*\s+|\n", text):
                with self.subTest(sentence[:40]):
                    self.assertLessEqual(len(sentence.split()), 32, f"split it (D1): {sentence!r}")


ACYCLIC = "return procesados == len(nodes)"
DECLARED = "    if any(a not in nodes or b not in nodes for a, b in edges):\n        return False\n"
KEYSET = 'sorted(record["sink_ids"]) == sorted(set(record["event_ids"]))'
UP_TO_DATE = 'record["checkpoint"] == len(record["event_ids"])'
RESUME = '        and record["resume_from"] == record["checkpoint"]\n'
EMPTY = 'record.get(c) in (None, "")'
CHANGED = "if target.get(row[key]) != row:"

#: (exercise, old, new): a plausible wrong answer planted in the solution; the pin must catch it.
MUTATIONS = [
    ("S46-T1-A-E1", "on_time = wm < fin", "on_time = et >= wm"),
    ("S46-T1-A-E1", "inicio <= et < fin", "inicio <= et <= fin"),
    ("S46-T1-A-E1", "fin <= wm < fin + gracia", "fin <= wm <= fin + gracia"),
    ("S46-T1-A-E1", "meets_contract = on_time or allowed_late", "meets_contract = on_time"),
    ("S46-T1-A-E2", "record.get(c) is None", "not record.get(c)"),
    ("S46-T1-A-E2", "record.get(c) is None", "c not in record"),
    ("S46-T1-A-E2", '< fin + record["allowed_lateness"]', '<= fin + record["allowed_lateness"]'),
    ("S46-T1-A-E3", ' - record["lag"]', ""),
    ("S46-T1-A-E3", "record.get(c) is None", "not record.get(c)"),
    ("S46-T1-A-E3", 'fin + record["allowed_lateness"]', "fin"),
    ("S46-T1-B-E1", KEYSET, 'set(record["sink_ids"]) == set(record["event_ids"])'),
    ("S46-T1-B-E1", KEYSET, 'len(record["sink_ids"]) == len(set(record["event_ids"]))'),
    ("S46-T1-B-E1", KEYSET, "True"),
    ("S46-T1-B-E1", " and al_dia", ""),
    ("S46-T1-B-E1", 'record["late_policy"] not in POLITICAS', 'not record["late_policy"]'),
    ("S46-T1-B-E2", KEYSET, 'set(record["sink_ids"]) == set(record["event_ids"])'),
    ("S46-T1-B-E2", UP_TO_DATE, 'record["checkpoint"] > 0'),
    ("S46-T1-B-E2", 'record.get("late_policy") not in POLITICAS', 'not record.get("late_policy")'),
    ("S46-T1-B-E3", 'record["filas_por_id"] == esperado', 'record["filas_por_id"].keys() == esperado.keys()'),
    ("S46-T1-B-E3", f"        and {UP_TO_DATE}\n", ""),
    ("S46-T2-A-E1", ACYCLIC, "return procesados > 0 or not nodes"),
    ("S46-T2-A-E1", DECLARED, "    nodes = nodes | {n for par in edges for n in par}\n"),
    ("S46-T2-A-E1", 'record["edges"] <= record["typed_io"].keys()', 'record["typed_io"]'),
    ("S46-T2-A-E1", ACYCLIC, "return procesados == len(nodes) and max((sum(b == n for _, b in edges) for n in nodes)) < 2"),
    ("S46-T2-A-E2", ACYCLIC, "return procesados > 0"),
    ("S46-T2-A-E2", 'record["edges"] <= tipos.keys()', "tipos"),
    ("S46-T2-A-E2", DECLARED, "    nodes = nodes | {n for par in edges for n in par}\n"),
    ("S46-T2-A-E3", ACYCLIC, "return procesados > 0"),
    ("S46-T2-A-E3", "if not all(tipos):", "if not tipos:"),
    ("S46-T2-A-E3", DECLARED, "    nodes = nodes | {n for par in edges for n in par}\n"),
    ("S46-T2-B-E1", "sorted(intervals)", "intervals"),
    ("S46-T2-B-E1", "[1] > ordenados", "[1] >= ordenados"),
    ("S46-T2-B-E1", 'all(inicio < fin for inicio, fin in record["intervals"])\n        and ', ""),
    ("S46-T2-B-E1", RESUME, ""),
    ("S46-T2-B-E2", "record.get(c) is None", "not record.get(c)"),
    ("S46-T2-B-E2", "inicio < fin", "inicio <= fin"),
    ("S46-T2-B-E2", RESUME, ""),
    ("S46-T2-B-E3", 'record["backfill"] + [JOB_VIVO]', 'record["backfill"]'),
    ("S46-T2-B-E3", '        and record["resume_from"] == checkpoint\n', ""),
    ("S46-T2-B-E3", "if checkpoint is None:", "if False:"),
    ("S46-T3-A-E1", 'record["observed_schema"] == record["schema"]', 'record["observed_schema"].keys() == record["schema"].keys()'),
    ("S46-T3-A-E1", 'record["observed_schema"] == record["schema"]', 'record["schema"].items() <= record["observed_schema"].items()'),
    ("S46-T3-A-E1", '<= record["slo_min"]', '< record["slo_min"]'),
    ("S46-T3-A-E1", '    if not record["owner"]:\n        return "PAGE_DATA_OWNER"\n', ""),
    ("S46-T3-A-E2", EMPTY, "not record.get(c)"),
    ("S46-T3-A-E2", EMPTY, "c not in record"),
    ("S46-T3-A-E2", '\n        and record["freshness_min"] <= record["slo_min"]', ""),
    ("S46-T3-A-E3", "observado == CONTRATO", "observado.keys() == CONTRATO.keys()"),
    ("S46-T3-A-E3", ' and atraso <= record["slo_min"]', ""),
    ("S46-T3-A-E3", '    if not record.get("owner"):\n        return "PAGE_DATA_OWNER"\n', ""),
    ("S46-T3-B-E1", '"inputs", ', ""),
    ("S46-T3-B-E1", '"code_version", ', ""),
    ("S46-T3-B-E1", '"outputs", ', ""),
    ("S46-T3-B-E1", '"run_id", ', ""),
    ("S46-T3-B-E1", "<= MAX_NULL", "< MAX_NULL"),
    ("S46-T3-B-E2", '(None, "", set())', '(None, "")'),
    ("S46-T3-B-E2", 'record.get(c) in (None, "", set())', "not record.get(c)"),
    ("S46-T3-B-E3", "bool(origen) and all(", "all("),
    ("S46-T3-B-E3", '"inputs", ', ""),
    ("S46-T3-B-E3", ', "owner")', ")"),
    ("S46-T4-A-E1", CHANGED, "if row[key] not in target:"),
    ("S46-T4-A-E1", CHANGED, "if True:"),
    ("S46-T4-A-E1", 'sink.keys() == {row["id"] for row in record["rows"]}\n        and ', ""),
    ("S46-T4-A-E1", '\n        and record["small_files"] <= record["max_small_files"]', ""),
    ("S46-T4-A-E1", "segunda == 0", "segunda <= primera"),
    ("S46-T4-A-E2", 'record["source_keys"] == record["target_keys"]', 'record["source_keys"] <= record["target_keys"]'),
    ("S46-T4-A-E2", '        and record["second_run_changes"] == 0\n', ""),
    ("S46-T4-A-E2", EMPTY, "not record.get(c)"),
    ("S46-T4-A-E3", "sorted(claves)", "sorted(set(claves))"),
    ("S46-T4-A-E3", '\n        and len(record["archivos"]) <= techo', ""),
    ("S46-T4-A-E3", '        and record["second_run_changes"] == 0\n', ""),
    ("S46-T4-B-E1", 'sli >= record["freshness_slo"]', 'sli > record["freshness_slo"]'),
    ("S46-T4-B-E1", '        and record["recovery_minutes"] <= record["rto_minutes"]\n', ""),
    ("S46-T4-B-E1", '\n        and record["postmortem_actions"] >= 1', ""),
    ("S46-T4-B-E1", '    if not record["owner"]:\n        return "ACTIVATE_RECOVERY_RUNBOOK"\n', ""),
    ("S46-T4-B-E2", EMPTY, "not record.get(c)"),
    ("S46-T4-B-E2", '        and record["recovery_minutes"] <= record["rto_minutes"]\n', ""),
    ("S46-T4-B-E3", "sli = len(frescas) / len(record[\"atrasos_min\"])", 'sli = float(sum(record["atrasos_min"]) / 4 <= 15)'),
    ("S46-T4-B-E3", " and recuperacion <= RTO_MIN", ""),
    ("S46-T4-B-E3", ' and len(record["acciones"]) >= 1', ""),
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
        for e in s46()["weDo"]["steps"]:
            with self.subTest(e["id"]):
                verdicts = {line.split()[-1] for line in e["solutionCode"]["output"].splitlines()}
                self.assertGreaterEqual(len(verdicts), 2, "an exercise with one verdict accepts a constant")

    @needs_content_py
    def test_the_old_fixtures_hid_the_mistakes(self) -> None:
        """Negative control: on the records before this round, these mistakes went unseen or the key was wrong."""
        old_cases = [
            # the adverse T3-A record: the rule of the theory (no owner: page) contradicts the expected QUARANTINE
            ("r = {'owner': '', 'lag': 80}\nprint('PAGE_DATA_OWNER' if not r['owner'] else 'QUARANTINE_DATASET')", "PAGE_DATA_OWNER"),
            # the adverse T4-B record broke four measures, so checking the SLI alone was enough
            ("good, bad = (0.995, 25, 3), (0.8, 90, 0)\nfull = [s >= .99 and r <= 30 and a >= 1 for s, r, a in (good, bad)]\n"
             "print(full == [s >= .99 for s, _, _ in (good, bad)])", "True"),
            # the only backfill intervals were in order and apart: > and >= agree
            ("print((3 > 4) == (3 >= 4), (4 > 3) == (4 >= 3))", "True True"),
            # event 110, watermark 100: the event rule and the window rule both accept it
            ("print(110 > 100, 100 < 120)", "True True"),
        ]
        for code, pin in old_cases:
            with self.subTest(code[:40]):
                self.assertEqual(stdout_of(code), pin, "the old fixture no longer hides the mistake; recheck the control")


#: A reference solution of the six functions of the You Do: (starter text, finished text).
REFERENCE = [
    ('    return "PENDIENTE"\n',
     '    fin = event_time // TAMANO * TAMANO + TAMANO\n    if watermark < fin:\n        return "ON_TIME"\n    return "ALLOWED_LATE" if watermark < fin + GRACIA else "LATE"\n'),
    ('    return -1\n',
     '    cambios = 0\n    for row in rows:\n        if target.get(row[key]) != row:\n            target[row[key]] = dict(row)\n            cambios += 1\n    return cambios\n'),
    ('rechaza ciclos y nodos no declarados\n    return True\n',
     'rechaza ciclos y nodos no declarados\n    if any(a not in nodes or b not in nodes for a, b in edges):\n        return False\n    pendientes = set(nodes)\n    while pendientes:\n        libres = {n for n in pendientes if not any(b == n and a in pendientes for a, b in edges)}\n        if not libres:\n            return False\n        pendientes -= libres\n    return True\n'),
    ('resume_from igual al checkpoint\n    return True\n',
     'resume_from igual al checkpoint\n    orden = sorted(intervals)\n    solape = any(a[1] > b[0] for a, b in zip(orden, orden[1:]))\n    return all(i < f for i, f in orden) and not solape and resume_from == checkpoint\n'),
    ('    return {}\n',
     '    return {"run_id": run_id, "inputs": sorted(inputs), "outputs": sorted(outputs),\n            "code_version": code_version, "owner": owner}\n'),
    ('en ese orden de revisión\n    return "PASS"\n',
     'en ese orden de revisión\n    e = evidencia\n    if not e["owner"]:\n        return "PAGE_DATA_OWNER"\n    if e["observed_schema"] != e["schema"] or e["atraso_min"] > e["slo_min"]:\n        return "QUARANTINE_DATASET"\n    if e["null_rate"] > e["max_null"]:\n        return "OPEN_QUALITY_INCIDENT"\n    if e["recuperado_min"] - e["caida_min"] > e["rto_min"] or not e["acciones"]:\n        return "DECLARE_DATA_INCIDENT"\n    return "PASS"\n'),
]


class TheYouDoCanFail(unittest.TestCase):
    def finished(self, skip: int | None = None) -> str:
        edits = [e for i, e in enumerate(REFERENCE) if i != skip]
        return mutated(s46()["youDo"]["starterCode"], *edits)

    def pending(self, code: str) -> str:
        return next(line for line in stdout_of(code).splitlines() if line.startswith("revisiones pendientes"))

    @needs_content_py
    def test_the_untouched_starter_fails_every_check(self) -> None:
        out = stdout_of(s46()["youDo"]["starterCode"])
        self.assertIn("revisiones pendientes 8", out, "a stub that already passes a check teaches nothing")
        self.assertTrue(out.endswith("decision NO PROMOVER"), "pending checks block the promotion")

    @needs_content_py
    def test_a_finished_pipeline_passes_and_still_needs_an_action(self) -> None:
        out = stdout_of(self.finished())
        self.assertIn("revisiones pendientes 0 []", out, "the reference solution must satisfy the checks")
        self.assertTrue(out.endswith("decision DECLARE_DATA_INCIDENT"), "a drill without actions is not healthy")
        with_action = mutated(self.finished(), ('"acciones": [], ', '"acciones": ["alerta"], '))
        self.assertTrue(stdout_of(with_action).endswith("decision PASS"), "one written action closes it")

    @needs_content_py
    def test_each_missing_function_is_named(self) -> None:
        wants = ("ventanas", "merge", "grafo", "backfill", "linaje", "decisiones")
        for i, want in enumerate(wants):
            with self.subTest(want):
                self.assertIn(want, self.pending(self.finished(skip=i)), "the check of this function must fail alone")

    @needs_content_py
    def test_wrong_pipelines_are_caught(self) -> None:
        breaks = [
            ('return json.loads(json.dumps(estado))', 'return {**json.loads(json.dumps(estado)), "max_visto": 0}', "reinicio"),
            ("if watermark < fin:", "if watermark <= event_time:", "ventanas"),
            ("if target.get(row[key]) != row:", "if row[key] not in target:", "merge"),
            ("a[1] > b[0]", "a[1] >= b[0]", "backfill"),
            ('    if not e["owner"]:\n        return "PAGE_DATA_OWNER"\n', "", "decisiones"),
            ('    e = evidencia\n', '    e = evidencia\n    if e["null_rate"] > e["max_null"]:\n        return "OPEN_QUALITY_INCIDENT"\n', "decisiones"),
            ('{"run_id": run_id, "inputs"', '{"corrida": run_id, "inputs"', "linaje"),
        ]
        for old, new, want in breaks:
            with self.subTest(want):
                self.assertIn(want, self.pending(mutated(self.finished(), (old, new))), "the check must notice this mistake")

    def test_requirements_rubric_and_starter_agree(self) -> None:
        yd = s46()["youDo"]
        self.assertEqual(sum(int(r["weight"].rstrip("%")) for r in yd["rubric"]), 100, "the weights add up to 100")
        reqs = " ".join(yd["requirements"])
        for name in ("classify_event", "merge_incremental", "is_acyclic", "backfill_ok", "lineage_record", "ops_status",
                     "QUARANTINE_DATASET", "OPEN_QUALITY_INCIDENT", "DECLARE_DATA_INCIDENT", "PAGE_DATA_OWNER"):
            self.assertIn(name, reqs, f"the requirements name {name}")
            self.assertIn(name, yd["starterCode"], f"the starter carries {name}")


class TheExamTeachesWhatTheSectionDoes(unittest.TestCase):
    CONCEPTS = [c for c in ("windows-event-time-watermarks", "late-data-exactly-once", "dag-assets-dependency",
                            "schedules-backfills-state", "contracts-freshness", "lineage-obs-ownership",
                            "partitions-incremental", "slo-incidents-data-recovery") for _ in range(3)]
    ABSOLUTE = re.compile(r"\b(siempre|nunca|jam[aá]s|todos?|todas?|ning[uú]n[oa]?|nada|solo|[uú]nicamente)\b", re.I)
    STOP = set("el la los las un una lo al del a con contra de desde en entre hacia hasta para por segun sin sobre "
               "y e o u ni pero que no mas muy como cuando si su sus se es son ser esta este esa ese cual qué".split())

    def bank(self) -> list[dict]:
        return exam_bank.bank_for("gpu-computing")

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
        for gone in ("salario del oncall", "batch de GPU", "playlist del equipo", "ganó el mundial", "Silencio y hope",
                     "Solo un meme", "Probar fraude", "EOS is end-to-end design"):
            with self.subTest(gone):
                self.assertNotIn(gone, blob, f"{gone!r} came back")

    def test_the_numbers_in_the_items_add_up(self) -> None:
        """The keys that rest on arithmetic, computed here with the section's rule."""
        late = [w for w in (107, 110, 116) if w >= 110 + 5]
        self.assertEqual(late, [116], "window [100, 110) with a grace of 5")
        self.assertEqual(round(1000 * (1 - 0.99)) - 9, 1, "one late window left in the error budget")
        bank = self.bank()
        self.assertIn("116", bank[3]["options"][bank[3]["correctIndex"]], "item 4 keys the only watermark past the grace")
        self.assertIn("una ventana tardía", bank[23]["options"][bank[23]["correctIndex"]], "item 24 keys the remaining budget")


if __name__ == "__main__":
    unittest.main()
