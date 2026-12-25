'''Proposal 16, S37 (profiling, algorithms and performance): the P1, P2 and P3 findings of the review.

S37 teaches how to make the entity-resolution path faster without changing what it returns: wall
and CPU time with memory, benchmarks with warmup and a median, complexity and blocking, structures
and candidate reduction, narrow dtypes and chunks, caches with invalidation, performance budgets,
and a before/after report. The file name and the bank slug (`dbt-bigquery`) are historical. The
review found five shapes.

First, two P1s. The theory said tracemalloc misses the buffers of NumPy and pandas; NumPy reports
its arrays to tracemalloc, so a learner would hunt RSS for memory tracemalloc already shows. The
You Do's `before_path` and `after_path` both returned a score of the input values and ignored the
pairs they walked, so `same_result`, the project's central check, could not fail.

Second, code whose printed predicates could not be False: `wall_ms >= 0`, `peak >= 0`,
`print("warmup", True)`, a cache that reports a hit right after storing the key. The warmup and the
stale-cache warnings had no running counterexample (rule B8).

Third, exercises a plausible wrong answer passed: one input where `v + 10` equals `v * 2`, one chunk
fixture where `n // size + 1` is right, no boundary for `<` against `<=`, decisions that printed the
same with the comparison hardcoded.

Fourth, vocabulary: perf_counter called "el reloj de pared" after S14 said that of time.time; RSS,
OOM, JIT, lock and gate used without a gloss; English verbs conjugated in Spanish (scoras,
budgetees, scrute).

Fifth, the exam bank: the key was strictly the longest option in 20 of 24 items and many
distractors were jokes; 22 explanations were thin.

Timing: a pinned output must not read the clock (docs/agents/lessons.md, S14 timing demos).
`TimingIsHonest` runs every snippet that measures time under a random clock and expects its pin.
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
SECTION = ROOT / "src" / "lib" / "course" / "sections" / "s37-dbt-bigquery.ts"
sys.path.insert(0, str(ROOT / "scripts"))

import exam_bank  # noqa: E402

VENV_PY = ROOT / ".venv-content/bin/python"
if VENV_PY.exists():
    CONTENT_PY: Path | None = VENV_PY
elif os.environ.get("PYARCANA_PINNED_CONTENT_ENV") == "1":
    CONTENT_PY = Path(sys.executable)
else:
    CONTENT_PY = None
#: The pins are the 3.12 output the runtime audit checks, and one test imports NumPy, so the snippets
#: run under the pinned content interpreter and nowhere else.
needs_content_py = unittest.skipUnless(
    CONTENT_PY, "needs the pinned content interpreter (Python 3.12, the interpreter the pins were taken with)")

#: A dynamic import, read from the named export or from `default`: Node 20 (content-gates) exposes
#: a .ts module's exports in this CommonJS package only on `default`. See docs/agents/lessons.md.
DUMP = """
const mod = await import({path!r});
const section = mod.section37 ?? mod.default?.section37;
if (!section) throw new Error('section37 not found in ' + Object.keys(mod).join(','));
console.log(JSON.stringify(section));
"""


@lru_cache(maxsize=None)
def s37() -> dict:
    script = DUMP.format(path=str(SECTION))
    done = subprocess.run(["node", "--import", "tsx", "--input-type=module", "-e", script],
                          cwd=ROOT, capture_output=True, text=True, timeout=300)
    if done.returncode != 0:
        raise RuntimeError("could not read S37 through tsx: " + done.stderr[-800:])
    return json.loads(done.stdout)


def block(subtopic: str) -> dict:
    hits = [b for b in s37()["theory"] if b.get("subtopicId") == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one theory block {subtopic!r}, found {len(hits)}")
    return hits[0]


def prose(subtopic: str) -> str:
    b = block(subtopic)
    return " ".join(b["paragraphs"]) + " " + b.get("callout", {}).get("content", "")


def demo(subtopic: str) -> dict:
    hits = [d for d in s37()["iDo"]["steps"] if d["subtopicId"] == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one demo for {subtopic!r}, found {len(hits)}")
    return hits[0]


def exercise(ex_id: str) -> dict:
    hits = [e for e in s37()["weDo"]["steps"] if e.get("id") == ex_id]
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
    out = [(b.get("subtopicId") or b["heading"], b["code"]["code"]) for b in s37()["theory"] if b.get("code")]
    out += [(d["demoId"], d["code"]["code"]) for d in s37()["iDo"]["steps"]]
    out += [(e["id"], e["solutionCode"]["code"]) for e in s37()["weDo"]["steps"]]
    out.append(("youDo", s37()["youDo"]["starterCode"]))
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
#: A printed predicate that can never be False: a duration, a size or a count compared with `>= 0`.
NEVER_FALSE = re.compile(r"print\([^\n]*>= 0\b")


class EveryPinRuns(unittest.TestCase):
    @needs_content_py
    def test_theory_and_demo_code_prints_its_pinned_output(self) -> None:
        snippets = [(b.get("subtopicId") or b["heading"], b["code"]) for b in s37()["theory"]
                    if b.get("code") and b["code"]["language"] == "python"]
        snippets += [(d["demoId"], d["code"]) for d in s37()["iDo"]["steps"]]
        # A floor, not a ceiling: it catches a lost example without blocking an added one.
        self.assertGreaterEqual(len(snippets), 18, f"a theory or demo example was lost: {[n for n, _ in snippets]}")
        for name, code in snippets:
            with self.subTest(name):
                self.assertEqual(stdout_of(code["code"]), code["output"].rstrip("\n"),
                                 f"{name} no longer prints its pin; regenerate it with tools/fixer/sync_declared_output.py")

    @needs_content_py
    def test_every_solution_hits_its_pin_and_no_starter_does(self) -> None:
        for e in s37()["weDo"]["steps"]:
            with self.subTest(e["id"]):
                pin = e["solutionCode"]["output"].rstrip("\n")
                self.assertEqual(stdout_of(e["solutionCode"]["code"]), pin, f"{e['id']} solution misses its pin")
                done = run_py(e["starterCode"]["code"])
                self.assertNotEqual((done.returncode, done.stdout.rstrip("\n")), (0, pin),
                                    f"{e['id']}: the starter already prints the expected output")

    def test_no_shown_code_prints_a_literal_flag_or_a_never_false_predicate(self) -> None:
        """THEORY-03.2, 04.0, 08.0, 09.0, 11.0, IDO-01.0, 02.0, WEDO-02.0, 04.0, 05.0 and the same shape
        in WEDO-08, 10, 14, 22: a printed constant or a `>= 0` on a duration carried no information."""
        for name, code in shown_code():
            with self.subTest(name):
                self.assertNotRegex(code, LITERAL_FLAG, f"{name} prints a literal True/False as if it were a check")
                self.assertNotRegex(code, NEVER_FALSE, f"{name} prints a predicate that cannot be False")
        # Negative control: the old lines match the patterns.
        for old in ('print("warmup", True)', 'print("micro_only", False)', 'print("scan", False)'):
            self.assertRegex(old, LITERAL_FLAG, "the pattern no longer catches the shape it guards")
        for old in ('print("wall_ms_ok", wall_ms >= 0)', 'print(med_ms >= 0)  # predicado estable'):
            self.assertRegex(old, NEVER_FALSE, "the pattern no longer catches the shape it guards")


class TimingIsHonest(unittest.TestCase):
    """A pin is a promise that the same code prints the same text; a time reading is not (lessons.md, S14)."""

    SHAKY_CLOCK = ("import random, time\n_r = random.Random({seed})\n"
                   "time.perf_counter = lambda: _r.random()\ntime.process_time = lambda: _r.random()\n")

    def timed(self) -> list[tuple[str, dict]]:
        out = [(b.get("subtopicId") or b["heading"], b["code"]) for b in s37()["theory"] if b.get("code")]
        out += [(d["demoId"], d["code"]) for d in s37()["iDo"]["steps"]]
        out += [(e["id"], e["solutionCode"]) for e in s37()["weDo"]["steps"]]
        return [(n, c) for n, c in out if "perf_counter" in c["code"] or "process_time" in c["code"]]

    @needs_content_py
    def test_pinned_output_does_not_depend_on_the_clock(self) -> None:
        timed = self.timed()
        self.assertGreaterEqual(len(timed), 8, f"the timing snippets were lost: {[n for n, _ in timed]}")
        for name, code in timed:
            for seed in (0, 1, 2):
                with self.subTest(name, seed=seed):
                    self.assertEqual(stdout_of(self.SHAKY_CLOCK.format(seed=seed) + code["code"]),
                                     code["output"].rstrip("\n"),
                                     f"{name}: a pinned line moves with the clock; print it from a count or a recorded run")

    @needs_content_py
    def test_the_shaky_clock_moves_a_live_comparison(self) -> None:
        """Negative control: a comparison of live readings does move under that clock."""
        live = ("import time\nt0 = time.perf_counter(); t1 = time.perf_counter()\n"
                "t2 = time.perf_counter(); t3 = time.perf_counter()\nprint(t1 - t0 > t3 - t2)\n")
        outs = {stdout_of(self.SHAKY_CLOCK.format(seed=seed) + live) for seed in range(6)}
        self.assertEqual(outs, {"True", "False"}, "the shaky clock no longer moves a live comparison")


class TheTheoryIsTrue(unittest.TestCase):
    @needs_content_py
    def test_tracemalloc_sees_numpy_arrays(self) -> None:
        """THEORY-03.0 (P1): the text said NumPy's buffers are outside tracemalloc. They are not."""
        out = stdout_of("import tracemalloc, numpy as np\ntracemalloc.start()\na = np.ones(10_000_000)\n"
                        "print(tracemalloc.get_traced_memory()[1] >= 80_000_000)\n")
        self.assertEqual(out, "True", "NumPy reports its 80 MB buffer to tracemalloc on the pinned stack")
        text = prose("S37-T1-A")
        self.assertNotRegex(text, r"NumPy y pandas, entre otras", "the false example came back")
        self.assertIn("NumPy sí avisa", text, "say that NumPy's arrays are counted")

    def test_perf_counter_is_not_called_the_wall_clock(self) -> None:
        """THEORY-03.1: S14 called time.time the wall clock and perf_counter the alternative."""
        text = prose("S37-T1-A")
        self.assertNotIn("es el reloj de pared que percibe", text, "perf_counter was called the wall clock")
        self.assertIn("un reloj monótono", text, "say what kind of clock perf_counter is")
        self.assertNotIn("`perf_counter` es reloj de pared", demo("S37-T1-A")["why"], "the demo repeated it")

    def test_terms_are_glossed_where_they_first_appear(self) -> None:
        """HEADER-01.0, THEORY-01.0, 01.1, 03.3, 04.1, 06.0, 08.0."""
        s = s37()
        self.assertNotIn("el wall time se duplica", s["jobRelevance"], "an unsupported claim")
        self.assertIn("same_result", s["jobRelevance"], "the header still names the check it introduces")
        first = s["theory"][0]
        self.assertIn("El gate de escala es el criterio", first["callout"]["content"], "gloss gate at its first use")
        self.assertIn("candado (lock)", " ".join(first["paragraphs"]), "gloss lock")
        t1a = prose("S37-T1-A")
        self.assertIn("RSS, *resident set size*", t1a, "expand RSS")
        self.assertIn("OOM (*out of memory*", t1a, "expand OOM at its first use")
        self.assertIn("compilación JIT (*just in time*", prose("S37-T1-B"), "expand JIT")
        self.assertIn("O(1) en promedio", prose("S37-T2-B"), "set lookup is O(1) on average, not amortized")
        self.assertIn("Primero el índice", block("S37-T2-B")["callout"]["title"], "the callout title was English")
        t3a = prose("S37-T3-A")
        for gloss in ("blob (un campo grande", "cota (bound)"):
            self.assertIn(gloss, t3a, f"gloss {gloss!r}")


class TheCodeDoesWhatTheProseSays(unittest.TestCase):
    @needs_content_py
    def test_contract_and_measurement_blocks(self) -> None:
        """THEORY-02.0, 03.2: the contract checks a report; the wall/CPU block diagnoses a recorded run."""
        contract = s37()["theory"][1]["code"]
        self.assertIn("faltan_incompleto ['same_result']", contract["output"], "the contract must find the missing piece")
        t1a = block("S37-T1-A")["code"]
        lines = t1a["output"].splitlines()
        self.assertIn("calcula", lines[0], "a path where wall ≈ CPU is compute-bound")
        self.assertIn("espera", lines[1], "a path that sleeps waits: wall >> CPU")
        self.assertIn("peak_kb_mayor_que_la_lista True", lines, "tracemalloc must see the list the path builds")
        outside = mutated(t1a["code"], ("    fn(n)  # el path real, no una alocación aparte\n", "    cheap(n)\n"))
        self.assertIn("peak_kb_mayor_que_la_lista False", stdout_of(outside), "a peak taken outside the path must show it")

    @needs_content_py
    def test_warmup_has_a_running_counterexample(self) -> None:
        """THEORY-04.0, IDO-02.0 (B8): without a warmup a measured run pays the cold start."""
        th = block("S37-T1-B")["code"]
        self.assertEqual(th["output"].splitlines(),
                         ["error: corridas_con_arranque 1 de 5", "correccion: corridas_con_arranque 0 de 5"],
                         "the warning needs its error and its correction, pinned")
        no_warmup = mutated(th["code"], ("work()  # warmup (descartada)\n", ""))
        self.assertIn("correccion: corridas_con_arranque 1 de 5", stdout_of(no_warmup), "dropping the warmup must show")
        self.assertIn("suele mentir", prose("S37-T1-B"), "soften the categorical claim")
        dm = demo("S37-T1-B")["code"]
        self.assertIn("construcciones_medidas 0", dm["output"], "the demo must count what the warmup kept out")
        self.assertIn("construcciones_medidas 1", stdout_of(mutated(dm["code"], ("work()  # warmup (descartada): aquí se paga la construcción\n", ""))),
                      "without the warmup the construction lands in a measured run")

    @needs_content_py
    def test_structures_memory_and_cache_blocks_can_fail(self) -> None:
        """THEORY-06.0, 08.0, 09.0."""
        self.assertIn("lista_pasos_para_e9999 10000", block("S37-T2-B")["code"]["output"], "a list scan walks every id")
        t3a = block("S37-T3-A")["code"]["output"]
        self.assertIn("bytes_int64 80 cabe False", t3a, "the bound must reject int64 for this lot")
        self.assertIn("col_subset ['id', 'amount']", t3a, "the projection must be computed")
        t3b = block("S37-T3-B")["code"]["output"].splitlines()
        self.assertTrue(t3b[0].startswith("error: hit True valor scores-fs-v1"), "the stale hit must show: " + repr(t3b))
        self.assertEqual(t3b[1], "correccion: hit False valor recalcular", "the versioned key must miss")

    @needs_content_py
    def test_budget_and_report_blocks(self) -> None:
        """THEORY-10.0, 11.0, IDO-07.0."""
        self.assertIn("pass False budget_ms 50 measured_ms 80", block("S37-T4-A")["code"]["output"], "show the red case")
        self.assertIn("la mediana de varias corridas", prose("S37-T4-A"), "say how the test avoids flaking")
        t4b = block("S37-T4-B")["code"]
        self.assertNotIn("//", t4b["code"], "pair_factor truncated 3.33 to 3")
        self.assertIn("pair_factor 3.3", stdout_of(mutated(t4b["code"], ('"pairs": 50_000', '"pairs": 300_000'))),
                      "a factor of 3.33 must not print as 3")
        self.assertIn("micro_gain < 0.05", prose("S37-T4-B"), "state the lab's 0.05 rule where it is taught")
        dm = demo("S37-T4-A")
        self.assertIn("measured 80 budget 50 pasa False", dm["code"]["output"], "the demo must show red")
        self.assertIn("assert under_budget(", dm["code"]["code"], "the preamble's assert must be in the code")
        self.assertNotIn("pasan el assert", dm["preamble"], "the preamble named an assert the code did not have")
        broken = mutated(dm["code"]["code"], ("return measured_ms <= budget_ms", "return measured_ms > budget_ms"))
        self.assertNotEqual(run_py(broken).returncode, 0, "an inverted budget must stop the demo")


#: (exercise, edits): the usual wrong answer, planted in the solution; the pin must catch it.
MUTATIONS = [
    ("S37-T1-A-E1", [('print("n", n)', 'print("n", 0)')]),
    ("S37-T1-A-E2", [("    acc = list(range(n))  # la lista que tracemalloc debe ver en el path\n    return sum(acc)",
                      "    return sum(range(n))")]),
    ("S37-T1-A-E2", [('"cpu_ms": cpu_ms, ', "")]),
    ("S37-T1-A-E3", [("return v * 2  # misma", "return v + 10  # misma")]),
    ("S37-T1-B-E1", [("statistics.median(ref)", "statistics.mean(ref)")]),
    ("S37-T1-B-E1", [("work()  # warmup\n", "")]),
    ("S37-T1-B-E2", [("work()  # warmup descartada\n", "")]),
    ("S37-T1-B-E3", [("tail = max(xs)", "tail = min(xs)")]),
    ("S37-T2-A-E1", [("n * (n - 1) // 2", "n * n")]),
    ("S37-T2-A-E2", [("1 - blocked / all_p", "blocked / all_p")]),
    ("S37-T2-A-E3", [('return "blocking" if costo_blocking < costo_micro else "microopt"', 'return "blocking"')]),
    ("S37-T2-B-E1", [("index = set(ids)", "index = ids")]),
    ("S37-T2-B-E2", [('if c == "Lima"', "")]),
    ("S37-T2-B-E3", [("pairs_after = blocked", "pairs_after = all_pairs")]),
    ("S37-T3-A-E1", [("(n + size - 1) // size", "n // size + 1")]),
    ("S37-T3-A-E2", [("subset = {c: row[c] for c in keep}", "subset = dict(row)")]),
    ("S37-T3-A-E3", [('return "int32" if fits else "int64"', 'return "int32"')]),
    ("S37-T3-B-E1", [('key = ("fs-v1", cutoff)', 'key = ("fs-v1", "2026-01-01")')]),
    ("S37-T3-B-E2", [('    if key[0] != guardada[0]:\n        return "version_change"\n', "")]),
    ("S37-T3-B-E3", [("def chunks(xs, size):\n    for i in range(0, len(xs), size):\n        yield xs[i:i + size]",
                      "def chunks(xs, size):\n    return [xs[i:i + size] for i in range(0, len(xs), size)]")]),
    ("S37-T4-A-E1", [('"pasa", measured <= budget', '"pasa", measured < budget')]),
    ("S37-T4-A-E2", [('"pasa", measured <= budget', '"pasa", True')]),
    ("S37-T4-A-E3", [('"memory": 600', '"memory": 500')]),
    ("S37-T4-B-E1", [("speedup = before / after", "speedup = after / before")]),
    ("S37-T4-B-E2", [('    if micro_gain < 0.05 and algo_gain > micro_gain:\n        return "algoritmo"', '    if True:\n        return "algoritmo"')]),
    ("S37-T4-B-E3", [('    "dataset": "red-andina-synth",\n    "hardware": "laptop-lab",\n', "")]),
]


class ExercisesCatchTheUsualMistake(unittest.TestCase):
    """WEDO-02.0 to 24.0: a wrong answer passed on the old fixtures."""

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
            # v + 10 for v * 2, one input x = 10
            ("x = 10\nprint(x * 2 == x + 10)", "True"),
            # n // size + 1 for the ceiling, one fixture n = 10
            ("n, size = 10, 4\nprint(n // size + 1 == (n + size - 1) // size)", "True"),
            # < for <=, measured 9 under budget 10
            ("print((9 < 10) == (9 <= 10))", "True"),
            # a hardcoded all_pass, one fixture inside the budget
            ("b={'l':50,'m':512,'p':10000}\nm={'l':12,'m':400,'p':8000}\nprint(all(m[k] <= b[k] for k in b))", "True"),
            # i32 < i64 is true by definition
            ("import array\nprint(array.array('i').itemsize < array.array('q').itemsize)", "True"),
        ]
        for code, pin in old_cases:
            with self.subTest(pin=code[:30]):
                self.assertEqual(stdout_of(code), pin, "the old fixture no longer hides the mistake; recheck the control")

    def test_the_instructions_ask_for_what_the_solution_does(self) -> None:
        """WEDO-02.1, 07.0, 08.0, 12.0, 14.0, 21.1, 23.0."""
        self.assertIn("acc = list(range(n))", exercise("S37-T1-A-E2")["instruction"], "ask for the list the solution builds")
        self.assertIn("con `/` Python devuelve `45.0`", " ".join(exercise("S37-T2-A-E1")["hints"]), "explain //")
        self.assertIn("cuántas veces menos pares, que verás en T4-B", exercise("S37-T2-A-E2")["preamble"],
                      "define pair_factor where it is first named")
        self.assertIn("Usa el `blocked` ya calculado", exercise("S37-T2-B-E3")["instruction"], "step 2 sent the learner to done work")
        self.assertIn("`blob` nunca se lee del disco", exercise("S37-T3-A-E2")["feedback"], "say where the I/O saving happens")
        self.assertIn("gain = fracción de tiempo que ahorra el cambio", exercise("S37-T4-B-E2")["preamble"], "define gain")


class TheYouDoCanFail(unittest.TestCase):
    """YOUDO-01.0 (P1) to 01.4."""

    def starter(self) -> str:
        return s37()["youDo"]["starterCode"]

    @needs_content_py
    def test_same_result_depends_on_the_pairs_compared(self) -> None:
        code = self.starter()
        out = stdout_of(code)
        self.assertIn("'same_result': True", out, "blocking by the match key keeps every match")
        self.assertTrue(out.endswith("gate_ok False"), "the starter leaves dataset and hardware for the learner")
        # Blocking by position instead of by the key loses the matches across block edges.
        by_position = mutated(code, ("blocks.setdefault(r[1], []).append(r)", "blocks.setdefault(r[0][-2], []).append(r)"))
        done = run_py(by_position)
        self.assertNotEqual(done.returncode, 0, "a bad block key must break same_result")
        self.assertIn("same_result falló", done.stderr, "the failure must name the broken check")
        # Negative control: the old paths returned a function of the input, whatever pairs they walked.
        old = "def match_score(values):\n    return sum(v * v for v in values)\nprint(match_score([1, 2]) == match_score([1, 2]))\n"
        self.assertEqual(stdout_of(old), "True", "the old result ignored the pairs")

    def test_rubric_requirements_and_readme(self) -> None:
        yd = s37()["youDo"]
        weights = [r["weight"] for r in yd["rubric"]]
        self.assertNotIn("bonus", weights, "same_result is a requirement, not a bonus")
        self.assertEqual(sum(int(w.rstrip("%")) for w in weights if w.endswith("%")), 100, "weights add up to 100")
        self.assertIn("requisito eliminatorio", " ".join(r["criterion"] for r in yd["rubric"]), "say what the gate row means")
        reqs = " ".join(yd["requirements"])
        self.assertIn("clave (versión, cutoff)", reqs, "objective 3 needs a requirement")
        self.assertIn("TODO (objetivo 3)", yd["starterCode"], "and a place in the starter")
        self.assertIn("pares 19900→1900", yd["retrospective"], "10 blocks of 20 give 1900 pairs")


class LearnerFacingText(unittest.TestCase):
    GONE = ("scoras", "afterthought", "budgetees", "scrute", "Index first", "mean de enteros inventados",
            "qué mientes al matching", "de los datos) de datos", "pasan el assert", "amortizado",
            "el wall time se duplica", "Bloque de referencia. Contrato del gate", "T1 medición. T2",
            "La 1ª corrida miente")

    def test_removed_words_stay_out(self) -> None:
        """HEADER-01.0, THEORY-02.0, 06.0, 09.1, IDO-02.0, 04.0, 06.0, 07.0, WEDO-21.1, YOUDO-01.4."""
        blob = " ".join(learner_strings(s37())) + " ".join(c for _, c in shown_code())
        for word in self.GONE:
            with self.subTest(word):
                self.assertNotIn(word, blob, f"{word!r} came back")

    def test_no_sentence_is_over_32_words(self) -> None:
        """HEADER-01.0, THEORY-01.1, 03.3 and every sentence the edits touched (D1)."""
        s = s37()
        texts = {"jobRelevance": s["jobRelevance"]}
        texts.update({f"theory[{i}]": " ".join(b["paragraphs"]) for i, b in enumerate(s["theory"])})
        for name, text in texts.items():
            # A sentence ends at . ! or ?, also inside bold (`?**`).
            for sentence in re.split(r"(?<=[.!?])\s+|(?<=[.!?]\*\*)\s+", text):
                with self.subTest(name, sentence=sentence[:40]):
                    self.assertLessEqual(len(sentence.split()), 32, f"{name}: {sentence!r}")


class TheExamTeachesWhatTheSectionDoes(unittest.TestCase):
    CONCEPTS = (["wall-cpu-memory-profile"] * 3 + ["bench-warmup-variability"] * 3 + ["complexity-blocking"] * 3
                + ["structures-vectorize-reduce"] * 3 + ["dtypes-chunking-columnar"] * 3
                + ["cache-invalidate-ooc"] * 3 + ["perf-budget-tests"] * 3 + ["total-cost-clarity-no-micro"] * 3)
    ABSOLUTE = re.compile(r"\b(siempre|nunca|jam[aá]s|todos?|todas?|ning[uú]n[oa]?|nada|solo|[uú]nicamente)\b", re.I)

    def bank(self) -> list[dict]:
        return exam_bank.bank_for("dbt-bigquery")

    def test_the_key_is_not_found_by_length(self) -> None:
        """EXAM-01 to 24 (length cue): the key's length rank is spread 6/6/6/6."""
        ranks = Counter()
        for q in self.bank():
            lengths = [len(o) for o in q["options"]]
            key = lengths[q["correctIndex"]]
            ranks[1 + sum(1 for i, n in enumerate(lengths) if i != q["correctIndex"] and n >= key)] += 1
        self.assertEqual(dict(ranks), {1: 6, 2: 6, 3: 6, 4: 6}, "key length ranks, 1 = longest")
        # Negative control: the bank before this round had the key strictly longest in 20 of 24.
        old = [[47, 49, 22, 23], [28, 20, 16, 24]]
        self.assertEqual([max(o) == o[k] for o, k in zip(old, (1, 0))], [True, True], "the control lost its shape")

    def test_concepts_size_and_explanations(self) -> None:
        bank = self.bank()
        self.assertEqual([q["concept"] for q in bank], self.CONCEPTS, "each item keeps its concept slot")
        for q in bank:
            with self.subTest(q["question"][:40]):
                self.assertGreaterEqual(len(q["explanation"]), 120, "the explanation must say why the distractors fail")
                self.assertFalse(any(self.ABSOLUTE.search(o) for o in q["options"]), "an absolute in an option is a cue")

    def test_items_the_review_named(self) -> None:
        """EXAM-02.1, 04.1, 10.1, 11.1, 14.1, 16.1, 24.1."""
        blob = json.dumps(self.bank(), ensure_ascii=False)
        for gone in ("es empty", "JIT", "micro-tunnings", "micropremature", "GIL", "magicamente",
                     "materialize", "plaintext", "2% local gain", "Scores como prueba de fraude"):
            with self.subTest(gone):
                self.assertNotIn(gone, blob, f"{gone!r} came back")
        wall = [q for q in self.bank() if q["question"] == "¿Qué mide el wall time de una operación?"]
        self.assertEqual(len(wall), 1, "one wall-time item")
        self.assertIn("esperas incluidas", wall[0]["options"][wall[0]["correctIndex"]], "wall time counts the waits")


if __name__ == "__main__":
    unittest.main()
