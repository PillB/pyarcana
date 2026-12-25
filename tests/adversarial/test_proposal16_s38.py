'''Proposal 16, S38 (concurrency, observability and resilient workflows): the P1, P2 and P3 findings.

S38 teaches how to choose a concurrency model from a measurement, bound the load, make one case
traceable, and resume after a crash without repeating an effect. The file name and the bank slug
(`performance-extreme`) are historical. The review found five shapes.

First, false claims (P1). The error budget was said to be spent when the SLO is violated; it is the
margin of failures the SLO allows, and every failure spends it (Google SRE book). The demo said the
idempotency key identifies the attempt; an attempt-scoped key repeats the effect on retry. The demo
also called the key stable across logic deploys, while `ver` exists to change then. JSON was called
the real blob of a process pool, which uses pickle. The checkpoint was written before the effect.

Second, warnings with nothing that ran: threads, async, timeouts and cancellation were dictionaries,
and `closed = True; assert closed` tested itself (rule B8).

Third, printed constants posing as results: `print("runbook", True)`, `print("gil", "limited")`.

Fourth, exercises that a plausible wrong answer passed: one fixture for a map of three, a budget
rule with `== 0` that ships features when the budget is overspent, an incident rule never called
with the `timeout_s <= 0` it was about.

Fifth, the exam bank: the key was the longest option in most items, 18 of 24 keys were stored at
position 0, distractors were jokes and 18 explanations were thin.

No snippet reads the clock: concurrency is shown by the order of events and by a barrier.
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
SECTION = ROOT / "src" / "lib" / "course" / "sections" / "s38-performance-extreme.ts"
sys.path.insert(0, str(ROOT / "scripts"))

import exam_bank  # noqa: E402

VENV_PY = ROOT / ".venv-content/bin/python"
if VENV_PY.exists():
    CONTENT_PY: Path | None = VENV_PY
elif os.environ.get("PYARCANA_PINNED_CONTENT_ENV") == "1":
    CONTENT_PY = Path(sys.executable)
else:
    CONTENT_PY = None
#: The pins are the 3.12 output the runtime audit checks, and the lesson catches the builtin TimeoutError
#: that asyncio and concurrent.futures raise since 3.11, so the snippets run under that interpreter only.
needs_content_py = unittest.skipUnless(
    CONTENT_PY, "needs the pinned content interpreter (Python 3.12, the interpreter the pins were taken with)")

#: A dynamic import, read from the named export or from `default`: Node 20 (content-gates) exposes
#: a .ts module's exports in this CommonJS package only on `default`. See docs/agents/lessons.md.
DUMP = """
const mod = await import({path!r});
const section = mod.section38 ?? mod.default?.section38;
if (!section) throw new Error('section38 not found in ' + Object.keys(mod).join(','));
console.log(JSON.stringify(section));
"""


@lru_cache(maxsize=None)
def s38() -> dict:
    script = DUMP.format(path=str(SECTION))
    done = subprocess.run(["node", "--import", "tsx", "--input-type=module", "-e", script],
                          cwd=ROOT, capture_output=True, text=True, timeout=300)
    if done.returncode != 0:
        raise RuntimeError("could not read S38 through tsx: " + done.stderr[-800:])
    return json.loads(done.stdout)


def block(subtopic: str) -> dict:
    hits = [b for b in s38()["theory"] if b.get("subtopicId") == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one theory block {subtopic!r}, found {len(hits)}")
    return hits[0]


def prose(subtopic: str) -> str:
    b = block(subtopic)
    return " ".join(b["paragraphs"]) + " " + b.get("callout", {}).get("content", "")


def demo(subtopic: str) -> dict:
    hits = [d for d in s38()["iDo"]["steps"] if d["subtopicId"] == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one demo for {subtopic!r}, found {len(hits)}")
    return hits[0]


def exercise(ex_id: str) -> dict:
    hits = [e for e in s38()["weDo"]["steps"] if e.get("id") == ex_id]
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
    out = [(b.get("subtopicId") or b["heading"], b["code"]["code"]) for b in s38()["theory"] if b.get("code")]
    out += [(d["demoId"], d["code"]["code"]) for d in s38()["iDo"]["steps"]]
    out += [(e["id"], e["solutionCode"]["code"]) for e in s38()["weDo"]["steps"]]
    out.append(("youDo", s38()["youDo"]["starterCode"]))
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


#: A printed constant posing as a result: `print("flag", True)` or `print("gil", "limited")`.
LITERAL_RESULT = re.compile(r'print\(\s*"[a-z_ ]+",\s*(True|False|"[a-z_]+")\s*\)')
#: Any reading of a clock, or a pause that makes a pin depend on one.
CLOCK = re.compile(r"perf_counter|process_time|monotonic|time\.time|datetime\.now|time\.sleep")


class EveryPinRuns(unittest.TestCase):
    @needs_content_py
    def test_theory_and_demo_code_prints_its_pinned_output(self) -> None:
        snippets = [(b.get("subtopicId") or b["heading"], b["code"]) for b in s38()["theory"]
                    if b.get("code") and b["code"]["language"] == "python"]
        snippets += [(d["demoId"], d["code"]) for d in s38()["iDo"]["steps"]]
        # A floor, not a ceiling: it catches a lost example without blocking an added one.
        self.assertGreaterEqual(len(snippets), 18, f"a theory or demo example was lost: {[n for n, _ in snippets]}")
        for name, code in snippets:
            with self.subTest(name):
                self.assertEqual(stdout_of(code["code"]), code["output"].rstrip("\n"),
                                 f"{name} no longer prints its pin; run it and copy what it prints")

    @needs_content_py
    def test_every_solution_hits_its_pin_and_no_starter_does(self) -> None:
        for e in s38()["weDo"]["steps"]:
            with self.subTest(e["id"]):
                pin = e["solutionCode"]["output"].rstrip("\n")
                self.assertEqual(stdout_of(e["solutionCode"]["code"]), pin, f"{e['id']} solution misses its pin")
                done = run_py(e["starterCode"]["code"])
                self.assertNotEqual((done.returncode, done.stdout.rstrip("\n")), (0, pin),
                                    f"{e['id']}: the starter already prints the expected output")
                self.assertEqual(done.returncode, 0, f"{e['id']}: the starter must run and show the defect")

    def test_no_shown_code_prints_a_constant_as_a_result(self) -> None:
        for name, code in shown_code():
            with self.subTest(name):
                hits = [m.group(0) for m in LITERAL_RESULT.finditer(code)]
                self.assertEqual(hits, [], f"{name} prints a constant as if it were a result")
        for old in ('print("measure_first", True)', 'print("runbook", True)', 'print("gil", "limited")',
                    'print("status", "done")', 'print("replay", "controlled")', 'print("ban_risk", True)'):
            self.assertRegex(old, LITERAL_RESULT, "the pattern no longer catches the shape it guards")

    def test_no_shown_code_reads_the_clock(self) -> None:
        for name, code in shown_code():
            with self.subTest(name):
                self.assertNotRegex(code, CLOCK, f"{name}: a pin that depends on the clock (lessons.md, S14)")
        self.assertRegex("t0 = time.perf_counter()", CLOCK, "the pattern no longer catches a clock reading")


class TheTheoryIsTrue(unittest.TestCase):
    def test_the_error_budget_is_spent_by_every_failure(self) -> None:
        """P1: it said the budget is consumed when the SLO is violated."""
        text = " ".join(learner_strings(s38()))
        self.assertNotRegex(text, r"error budget\*{0,2} se consume cuando se viola", "the false claim came back")
        t3b = prose("S38-T3-B")
        self.assertIn("el margen de fallos que el SLO permite", t3b, "define the error budget")
        self.assertIn("Cada fallo gasta uno, también mientras el SLO se cumple", t3b, "say when it is spent")

    @needs_content_py
    def test_the_budget_code_agrees_with_the_prose(self) -> None:
        for name, code in (("theory", block("S38-T3-B")["code"]), ("demo", demo("S38-T3-B")["code"])):
            with self.subTest(name):
                self.assertRegex(code["output"], r"True.{1,12}10", "10 failures of 20: half is left while the SLO holds")
                self.assertRegex(code["output"], r"False.{1,12}-7", "27 failures: the budget is overspent by 7")
                late = mutated(code["code"], ("and quedan > 0 ", ""))
                late = late.replace("(120, 1000, 27)", "(120, 1000, 20)")
                self.assertNotEqual(stdout_of(late), stdout_of(code["code"].replace("(120, 1000, 27)", "(120, 1000, 20)")),
                                    "at 20 of 20 failures the SLO holds and the margin is gone: the action must differ")

    def test_the_idempotency_key_names_the_operation(self) -> None:
        """P1: the demo said the key identifies the attempt, and that it is stable across logic deploys."""
        d = demo("S38-T4-A")
        self.assertNotIn("identifica el intento", d["preamble"], "an attempt-scoped key repeats the effect")
        self.assertIn("identifica la operación", d["preamble"], "say what the key identifies")
        self.assertNotIn("estable entre deploys", d["why"], "`ver` exists so that the key changes with the logic")
        self.assertIn("cambia cuando subes la versión", d["why"], "say when the key changes")
        self.assertNotIn("colisionan y pueden reaplicar", exercise("S38-T4-A-E2")["feedback"],
                         "a key without version skips the new logic; it does not reapply the old effect")

    @needs_content_py
    def test_the_checkpoint_survives_and_the_operation_key_deduplicates(self) -> None:
        code = block("S38-T4-A")["code"]
        lines = code["output"].splitlines()
        self.assertEqual(lines[1], "segundo ['score', 'notify']", "the second process resumes at the pending step")
        self.assertEqual(lines[2].count("score"), 2, "the attempt key must duplicate the effect")
        self.assertEqual(lines[5].count("score"), 1, "the operation key must not")
        no_disk = mutated(code["code"], ("        guardar(ruta, cp)\n", ""))
        self.assertIn("segundo ['features', 'score', 'notify']", stdout_of(no_disk),
                      "without the file the second process must start over")
        # The effect comes before the checkpoint; the old code marked the step done first and could lose it.
        source = code["code"]
        self.assertLess(source.index("receptor.aplicar("), source.index("        guardar(ruta, cp)"),
                        "a step is saved as done only after its effect")

    @needs_content_py
    def test_concurrency_is_shown_by_order_not_by_time(self) -> None:
        hits = [b for b in s38()["theory"] if b.get("code", {}).get("title") == "esperas_sin_reloj.py"]
        self.assertEqual(len(hits), 1, "the block that proves the waits coincide was lost")
        lines = hits[0]["code"]["output"].splitlines()
        self.assertEqual([lines[0][-4:], lines[1][-5:]], ["True", "False"], "three threads meet, one cannot")
        self.assertIn("'calculo2', 'latido0'", lines[2], "a computation that never yields starves the loop")
        self.assertIn("'calculo0', 'latido0', 'calculo1'", lines[3], "yielding lets the other task run")

    @needs_content_py
    def test_a_future_timeout_leaves_the_thread_running(self) -> None:
        code = block("S38-T2-B")["code"]
        for _ in range(3):
            self.assertEqual(stdout_of(code["code"]), code["output"], "the timeout block must not depend on timing")
        self.assertIn("ocupado True cerrada False", code["output"], "the pool thread is still busy after the timeout")
        self.assertIn("async: timeout, cerrada True", code["output"], "wait_for cancels and finally closes")
        after_await = mutated(code["code"], (
            "        await asyncio.Event().wait()  # el mismo proveedor mudo\n    finally:\n        conn.close()",
            "        await asyncio.Event().wait()\n        conn.close()\n    finally:\n        pass"))
        self.assertIn("async: timeout, cerrada False", stdout_of(after_await), "a close after the await never runs")

    @needs_content_py
    def test_the_bucket_refills_and_the_queue_is_bounded(self) -> None:
        """P2: a static bucket was taught as a rate limit, with the refill promised for T4, which never gave it."""
        out = block("S38-T2-A")["code"]["output"].splitlines()
        self.assertEqual(out[0], "sin maxsize, fuera: []", "the unbounded queue accepts everything")
        self.assertEqual(out[1], "maxsize=2, fuera: ['c3']", "the bounded queue rejects the third case")
        self.assertEqual(out[2:], ["sin recarga [True, True, False, False]", "con recarga [True, True, False, True]"],
                         "only the refilled bucket admits a call one second later")
        self.assertNotIn("que verás en T4", prose("S38-T2-A"), "T4 does not teach the refill")

    def test_pickle_is_named_as_the_pool_format(self) -> None:
        """P1: the demo called the JSON size "el blob real de IPC"; ProcessPoolExecutor pickles its arguments."""
        self.assertIn("`ProcessPoolExecutor` serializa con `pickle`", prose("S38-T1-B"), "name the real format")
        text = " ".join(learner_strings(s38()))
        self.assertNotIn("blob real de IPC", text, "the JSON size is not what a process pool sends")

    @needs_content_py
    def test_process_pool_really_pickles(self) -> None:
        """The claim above, on the pinned interpreter: a payload JSON cannot hold crosses, an unpicklable one does not."""
        out = stdout_of(
            "from concurrent.futures import ProcessPoolExecutor\n"
            "if __name__ == '__main__':\n"
            "    with ProcessPoolExecutor(1) as pool:\n"
            "        print(pool.submit(len, {1, 2}).result())\n"
            "        try:\n            pool.submit(len, [lambda: 0]).result()\n"
            "        except Exception as e:\n            print('pickle' in str(e).lower())\n")
        self.assertEqual(out, "2\nTrue", "ProcessPoolExecutor no longer pickles its arguments")

    def test_each_figure_sits_with_the_prose_it_draws(self) -> None:
        """P2: the queue figure was in the GIL block, and the crash-window figure in the retry block."""
        self.assertEqual(block("S38-T2-A").get("figure", {}).get("id"), "S38-backpressure", "the queue figure")
        self.assertEqual(block("S38-T4-A").get("figure", {}).get("id"), "S38-retry-window", "the crash window")

    def test_the_attempt_cap_and_the_waits_agree(self) -> None:
        """P2: the theory printed four waits under a cap of three attempts."""
        self.assertIn("transitorio ([0.1, 0.2, 0.4], 'dlq')", block("S38-T4-B")["code"]["output"], "three waits, then the DLQ")
        self.assertIn("'retry', 'retry', 'retry', 'dlq'", demo("S38-T4-B")["code"]["output"], "the demo agrees")

    def test_terms_are_glossed(self) -> None:
        first = " ".join(s38()["theory"][0]["paragraphs"])
        self.assertIn("**GIL** (*global interpreter lock*)", first, "expand GIL at first use")
        for sub, gloss in (("S38-T1-A", "El **bound** es el recurso que limita"), ("S38-T1-A", "**bucle de eventos**"),
                           ("S38-T1-B", "*inter-process communication*"), ("S38-T2-A", "*time of check to time of use*"),
                           ("S38-T3-A", "Cada paso de la traza es un **span**"), ("S38-T3-B", "*service level indicator*"),
                           ("S38-T4-B", "**venenosos** (*poison*)"), ("S38-T4-B", "simulacro (*drill*)")):
            with self.subTest(gloss):
                self.assertIn(gloss, prose(sub), f"gloss missing in {sub}")


#: (exercise, edits): the usual wrong answer, planted in the solution; the pin must catch it.
MUTATIONS = [
    ("S38-T1-A-E1", [('"mixed": "batch_then_io"', '"mixed": "processes"')]),
    ("S38-T1-A-E2", [('.get(bound, "measure")', '.get(bound, "processes")')]),
    ("S38-T1-A-E3", [("wall_ms > cpu_ms * 2", "wall_ms >= cpu_ms * 2")]),
    ("S38-T1-A-E3", [("cpu_ms >= wall_ms * 0.8", "cpu_ms > wall_ms * 0.8")]),
    ("S38-T1-B-E1", [("return json.dumps(payload).encode", "return str(payload).replace(chr(39), chr(34)).encode")]),
    ("S38-T1-B-E2", [('    if bound == "io":\n        return "released_while_waiting"\n', "")]),
    ("S38-T1-B-E3", [("payload_bytes(compact) < payload_bytes(full)", "payload_bytes(compact) <= payload_bytes(full)")]),
    ("S38-T1-B-E3", [("if payload_bytes(compact) < payload_bytes(full):", "if True:")]),
    ("S38-T2-A-E1", [("if self.tokens >= 1:", "if self.tokens >= 0:")]),
    ("S38-T2-A-E1", [("TokenBucket(2)", "TokenBucket(3)")]),
    ("S38-T2-A-E2", [("Queue(maxsize=50)", "Queue(maxsize=51)")]),
    ("S38-T2-A-E2", [('        return "backpressure"', '        return "enqueued"')]),
    ("S38-T2-A-E3", [("        if bucket.allow():\n            proveedor.llamar()\n",
                      "        proveedor.llamar()\n        if bucket.allow():\n            pass\n")]),
    ("S38-T2-B-E1", [('"timeout" if vencio else "ok"', '"timeout"')]),
    ("S38-T2-B-E1", [("latency_ms > timeout_s * 1000", "latency_ms >= timeout_s * 1000")]),
    ("S38-T2-B-E2", [('        return "timeout"\n    finally:\n        conn.close()',
                      '        conn.close()\n        return "timeout"')]),
    ("S38-T2-B-E2", [('        return "ok"\n', '        conn.close()\n        return "ok"\n')]),
    ("S38-T2-B-E3", [("        return True  # nadie", "        return False  # nadie")]),
    ("S38-T2-B-E3", [('"open_runbook" if hit else "continue"', '"open_runbook"')]),
    ("S38-T3-A-E1", [('"corr": corr,', '"corr": "corr-1",')]),
    ("S38-T3-A-E2", [("[k for k in ORDER if signals.get(k)]", "list(ORDER)")]),
    ("S38-T3-A-E3", [('s[:2] + "***" if len(s) > 2 else "***"', 's[:2] + "***"')]),
    ("S38-T3-B-E1", [('    return phone[:2] + "****" + phone[-2:]', '    return "90****01"')]),
    ("S38-T3-B-E1", [('    if len(phone) <= 4:\n        return "****"\n', "")]),
    ("S38-T3-B-E2", [(' and sli["error_rate"] <= slo["error_rate"]', "")]),
    ("S38-T3-B-E2", [('sli["p95_ms"] <= slo["p95_ms"] and ', "")]),
    ("S38-T3-B-E2", [('sli["p95_ms"] <= slo["p95_ms"]', 'sli["p95_ms"] < slo["p95_ms"]')]),
    ("S38-T3-B-E3", [("remaining <= 0", "remaining == 0")]),
    ("S38-T3-B-E3", [(" - failures", "")]),
    ("S38-T4-A-E1", [('return status in ("done", "failed")', "return True")]),
    ("S38-T4-A-E2", [("{case}:{step}:{ver}", "{ver}")]),
    ("S38-T4-A-E3", [('return NEXT[state["last_done"]]', 'return state["last_done"]')]),
    ("S38-T4-A-E3", [('return NEXT[state["last_done"]]', 'return "score"')]),
    ("S38-T4-B-E1", [("(2 ** attempt)", "2 * attempt")]),
    ("S38-T4-B-E1", [("base * (2 ** attempt)", "0.1 * (2 ** attempt)")]),
    ("S38-T4-B-E2", [('if kind == "poison" or attempt >= max_attempts:', 'if kind == "poison":')]),
    ("S38-T4-B-E2", [('    if kind == "poison" or attempt >= max_attempts:\n        return "dlq"\n    return "retry"', '    return "dlq"')]),
    ("S38-T4-B-E3", [('"action": "restart_worker"', '"action": "replay_batch"')]),
    ("S38-T4-B-E3", [('"check": "keys ya aplicadas", ', "")]),
]


class ExercisesCatchTheUsualMistake(unittest.TestCase):
    @needs_content_py
    def test_each_planted_mistake_changes_the_output(self) -> None:
        self.assertEqual(len({ex for ex, _ in MUTATIONS}), 24, "every exercise plants its usual mistake")
        for ex_id, edits in MUTATIONS:
            e = exercise(ex_id)
            sol, pin = e["solutionCode"]["code"], e["solutionCode"]["output"]
            with self.subTest(ex_id, edit=edits[0][0][:40]):
                self.assertEqual(escaped(pin, mutated(sol, *edits)), "",
                    "the planted mistake still prints the pinned output, so the exercise does not detect it. "
                    "Next step: make the fixture reach the branch the mistake changes.")

    @needs_content_py
    def test_the_planted_mistakes_passed_the_old_fixtures(self) -> None:
        """Negative control: on the fixtures before this round, the same mistakes went unseen."""
        old_cases = [
            ("needs_incident never called with 0", "def f(ms, s):\n    if s <= 0:\n        return False\n    return ms > s * 1000\nprint(f(5000, 1.0))", "True"),
            ("slo_ok checks one SLI", "sli = {'p95': 100, 'err': 0.01}\nprint(sli['p95'] <= 200)", "True"),
            ("budget rule with == 0", "print('freeze' if 0 == 0 else 'ship')", "freeze"),
            ("a map answered with one constant", "def pick(b):\n    return 'processes'\nprint(pick('cpu'))", "processes"),
            ("every state is terminal", "def t(s):\n    return True\nprint(t('failed'))", "True"),
        ]
        for name, code, pin in old_cases:
            with self.subTest(name):
                self.assertEqual(stdout_of(code), pin, "the old fixture no longer hides the mistake; recheck the control")

    def test_the_defect_comment_does_not_give_the_answer(self) -> None:
        for e in s38()["weDo"]["steps"]:
            comments = " ".join(re.findall(r"# (.*DEFECTO.*)", e["starterCode"]["code"]))
            with self.subTest(e["id"]):
                self.assertTrue(comments, "the starter names its symptom")
                self.assertNotRegex(comments, r"processes|finally|\*\*|case:step:ver|rate del fixture|es 2\b",
                                    "the comment states the fix instead of the symptom")


#: What a learner writes to finish the You Do, one entry per TODO.
REFERENCE = [
    ('    raise NotImplementedError("TODO: io, cpu o mixed según las dos lecturas")',
     '    if wall_ms > cpu_ms * 2:\n        return "io"\n    return "cpu" if cpu_ms >= wall_ms * 0.8 else "mixed"'),
    ('    raise NotImplementedError("TODO: modelo de concurrencia para cada bound")',
     '    return {"io": "async_or_threads", "cpu": "processes", "mixed": "batch_then_io"}[bound]'),
    ('    raise NotImplementedError("TODO: enqueued o backpressure, con put_nowait")',
     '    try:\n        q.put_nowait(case_id)\n    except Full:\n        return "backpressure"\n    return "enqueued"'),
    ('    raise NotImplementedError("TODO: status, seconds y on_fail")',
     '    status = "timeout" if latency_ms > timeout_s * 1000 else "ok"\n    return {"status": status, "seconds": timeout_s, "on_fail": "retry_or_dlq"}'),
    ('    raise NotImplementedError("TODO: slo_ok y quedan (error budget)")',
     '    ok = p95_ms <= SLO["p95_ms"] and failures / requests <= SLO["error_rate"]\n    return {"slo_ok": ok, "quedan": round(requests * SLO["error_rate"]) - failures}'),
    ('    raise NotImplementedError("TODO: check y action para cada síntoma")',
     '    return {s: {"check": "mira el log", "action": "restart_worker"} for s in SINTOMAS}'),
    ('{ver}:{intento}"',
     '{ver}"'),
    ('    pass  # TODO: JSON a un temporal y os.replace, como en S08',
     '    tmp = ruta.with_suffix(".tmp")\n    tmp.write_text(json.dumps(cp), encoding="utf-8")\n    os.replace(tmp, ruta)'),
    ('    # TODO: si el archivo existe, devuelve lo que guardaste\n',
     '    if ruta.exists():\n        return json.loads(ruta.read_text(encoding="utf-8"))\n'),
]


class TheYouDoCanFail(unittest.TestCase):
    """The old starter already deduplicated and never resumed, so its central check could not fail."""

    @staticmethod
    def with_steps(*wanted: int) -> list[str]:
        code = s38()["youDo"]["starterCode"]
        return stdout_of(mutated(code, *(REFERENCE[i] for i in wanted))).splitlines()

    @needs_content_py
    def test_the_starter_shows_what_is_missing(self) -> None:
        out = self.with_steps()
        self.assertEqual(sum("PENDIENTE" in line for line in out), 5, f"five parts are left to the learner: {out}")
        self.assertEqual(out[-2:], ["mismos_efectos False", "retoma_en_score False"], "the central checks start red")

    @needs_content_py
    def test_the_reference_passes_and_each_gap_is_caught(self) -> None:
        everything = tuple(range(len(REFERENCE)))
        done = self.with_steps(*everything)
        self.assertFalse(any("PENDIENTE" in line or "False" in line for line in done), f"the reference must pass: {done}")
        for gap, line in ((6, "mismos_efectos False"), (7, "retoma_en_score False"), (8, "retoma_en_score False")):
            with self.subTest(REFERENCE[gap][0].strip()[:40]):
                self.assertIn(line, self.with_steps(*(i for i in everything if i != gap)),
                              "leaving this part undone must show in its check")
        # An answer that ignores its input, or names the symptoms and says nothing about them, passed the first checks.
        for step, stub, line in ((3, '    return {"status": "timeout"}', "timeout False"),
                                 (5, "    return {s: {} for s in SINTOMAS}", "runbook False")):
            with self.subTest(line):
                edits = [REFERENCE[i] if i != step else (REFERENCE[step][0], stub) for i in everything]
                self.assertIn(line, stdout_of(mutated(s38()["youDo"]["starterCode"], *edits)).splitlines(),
                              "an empty answer passed its check")

    def test_rubric_and_requirements_match_the_checks(self) -> None:
        yd = s38()["youDo"]
        self.assertEqual(sum(int(r["weight"].rstrip("%")) for r in yd["rubric"]), 100, "weights add up to 100")
        reqs = " ".join(yd["requirements"])
        for name in ("mismos_efectos", "retoma_en_score", "PENDIENTE"):
            self.assertIn(name, reqs, "the requirement quotes the line the program prints")
            self.assertIn(name, yd["starterCode"], "the program prints the line the requirement quotes")


class LearnerFacingText(unittest.TestCase):
    GONE = ("shippear", "shippea", "Think-aloud", "think-aloud", "Silence under hang", "anti-patrón", "dropeas",
            "gate CP-N3-C", "Gate de operación", "improvise bajo", "loggear", "Pedagogía progresiva",
            "Illinois pattern", "hang disfrazado", "side effects reales", "workbench")

    def test_removed_words_stay_out(self) -> None:
        s = {k: v for k, v in s38().items() if k != "selfCheck"}
        blob = " ".join(learner_strings(s)) + " ".join(c for _, c in shown_code())
        for word in self.GONE:
            with self.subTest(word):
                self.assertFalse(word in blob, f"{word!r} came back")

    def test_no_sentence_is_over_32_words(self) -> None:
        s = {k: v for k, v in s38().items() if k != "selfCheck"}
        for text in learner_strings(s):
            for sentence in re.split(r"(?<=[.!?])[*»”)]*\s+|\n", text):
                if "**Éxito:**" in sentence:
                    continue  # it lists the expected lines as code
                self.assertLessEqual(len(sentence.split()), 32, f"over 32 words: {sentence!r}")


class TheExamTeachesWhatTheSectionDoes(unittest.TestCase):
    CONCEPTS = (["threads-processes-async"] * 3 + ["io-vs-cpu-gil-serialize"] * 3 + ["pools-backpressure-rate"] * 3
                + ["cancel-timeout-resources"] * 3 + ["logs-metrics-traces"] * 3 + ["correlation-redact-sli-slo"] * 3
                + ["states-checkpoint-idempotency"] * 3 + ["retry-dlq-replay-runbook"] * 3)
    ABSOLUTE = re.compile(r"\b(siempre|nunca|jam[aá]s|todos?|todas?|ning[uú]n[oa]?|nada|solo|[uú]nicamente)\b", re.I)

    def bank(self) -> list[dict]:
        return exam_bank.bank_for("performance-extreme")

    def test_the_key_is_not_found_by_length_or_position(self) -> None:
        ranks, positions = Counter(), Counter()
        for q in self.bank():
            lengths, key = [len(o) for o in q["options"]], q["correctIndex"]
            ranks[1 + sum(1 for i, n in enumerate(lengths) if i != key and n >= lengths[key])] += 1
            positions[key] += 1
        self.assertEqual(dict(ranks), {1: 6, 2: 6, 3: 6, 4: 6}, "key length ranks, 1 = longest")
        self.assertEqual(dict(positions), {0: 6, 1: 6, 2: 6, 3: 6}, "stored key positions (18 of 24 were at 0)")

    def test_concepts_size_and_explanations(self) -> None:
        bank = self.bank()
        self.assertEqual([q["concept"] for q in bank], self.CONCEPTS, "each item keeps its concept slot")
        for q in bank:
            with self.subTest(q["question"][:40]):
                self.assertEqual(len(set(q["options"])), 4, "four different options")
                self.assertGreaterEqual(len(q["explanation"]), 200, "say why the key is right and each distractor is not")
                self.assertFalse(any(self.ABSOLUTE.search(o) for o in q["options"]), "an absolute in an option is a cue")

    def test_the_joke_distractors_are_gone_and_the_budget_item_is_true(self) -> None:
        blob = json.dumps(self.bank(), ensure_ascii=False)
        for gone in ("color del logo", "emojis", "k-means", "styling CSS", "pasante", "Brier", "random forest"):
            with self.subTest(gone):
                self.assertNotIn(gone, blob, f"{gone!r} came back")
        budget = [q for q in self.bank() if "error budget" in q["question"]]
        self.assertEqual(len(budget), 1, "one error-budget item")
        self.assertIn("20 fallos", budget[0]["options"][budget[0]["correctIndex"]], "0.02 of 1000 requests is 20 failures")


if __name__ == "__main__":
    unittest.main()
