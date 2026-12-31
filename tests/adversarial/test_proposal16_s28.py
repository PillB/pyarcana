'''Proposal 16 (batch 3, S28 to S52), S28: the P1, P2 and P3 findings of the item-by-item review.

S28 teaches data, property and integration tests for the entity-resolution engine: invariants and
generated cases, idempotence, symmetry and metamorphic relations, schema and quality contracts,
reference outputs (golden) and drift, test doubles, edge contracts without over-mocking, sqlite
integration, and flakes. The review found four shapes.

First, a P1 in the exam: the metamorphic-test item was keyed to "Borrar la base de datos en cada
assert", and the right answer was graded wrong.

Second, code that did not do what its prose said: a property block that told the learner to print
the seed and the failing input but printed literals and no input; a demo whose assert had no
message; a block that named FakeHTTP and FakeClock fakes while both were stubs, and described an
injected service with retries that the code never built; an over-mocking warning with no bug for the
mock to hide; a flake counterexample that was never called and could not flake; demos that printed
a literal True after the evidence.

Third, exercises a wrong answer passed: one fixture where strict bounds, a symmetric but wrong
denominator, raw ==, a check of the first pair only, 'id' not in r, an id-only validator, an
ignored approval flag or timeout, lower on both sides, or >= 0 printed the same thing.

Fourth, vocabulary: golden and drift beside "salida de referencia" with no link, QA, GOOS, C(n,2),
contenedor and flake_rate unexpanded, "desk", "under upper", "dirty rows" and authoring residue
("el learner") in starters.
'''
from __future__ import annotations

import json
import os
import re
import subprocess
import sys
import tempfile
import unittest
from functools import lru_cache
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SECTION = ROOT / "src" / "lib" / "course" / "sections" / "s28-llm-agents.ts"
sys.path.insert(0, str(ROOT / "scripts"))

import exam_bank  # noqa: E402

VENV_PY = ROOT / ".venv-content/bin/python"
if VENV_PY.exists():
    CONTENT_PY: Path | None = VENV_PY
elif os.environ.get("PYARCANA_PINNED_CONTENT_ENV") == "1":
    CONTENT_PY = Path(sys.executable)
else:
    CONTENT_PY = None
#: The snippets use only the standard library, but their pins are the 3.12 output the runtime audit
#: checks, so they run under the same interpreter and nowhere else.
needs_content_py = unittest.skipUnless(
    CONTENT_PY, "needs the pinned content interpreter (Python 3.12, the interpreter the pins were taken with)")

#: A dynamic import, read from the named export or from `default`: Node 20 (content-gates) exposes
#: a .ts module's exports in this CommonJS package only on `default`. See docs/agents/lessons.md.
DUMP = """
const mod = await import({path!r});
const section = mod.section28 ?? mod.default?.section28;
if (!section) throw new Error('section28 not found in ' + Object.keys(mod).join(','));
console.log(JSON.stringify(section));
"""


@lru_cache(maxsize=None)
def s28() -> dict:
    script = DUMP.format(path=str(SECTION))
    done = subprocess.run(["node", "--import", "tsx", "--input-type=module", "-e", script],
                          cwd=ROOT, capture_output=True, text=True, timeout=300)
    if done.returncode != 0:
        raise RuntimeError("could not read S28 through tsx: " + done.stderr[-800:])
    return json.loads(done.stdout)


def block(subtopic: str) -> dict:
    hits = [b for b in s28()["theory"] if b.get("subtopicId") == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one theory block {subtopic!r}, found {len(hits)}")
    return hits[0]


def prose(subtopic: str) -> str:
    b = block(subtopic)
    return " ".join(b["paragraphs"]) + " " + b.get("callout", {}).get("content", "")


def demo(subtopic: str) -> dict:
    hits = [d for d in s28()["iDo"]["steps"] if d["subtopicId"] == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one demo for {subtopic!r}, found {len(hits)}")
    return hits[0]


def exercise(ex_id: str) -> dict:
    hits = [e for e in s28()["weDo"]["steps"] if e.get("id") == ex_id]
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


def run_py(source: str) -> subprocess.CompletedProcess:
    if CONTENT_PY is None:
        raise unittest.SkipTest("needs the pinned content interpreter")
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp) / "snippet.py"
        path.write_text(source, encoding="utf-8")
        return subprocess.run([str(CONTENT_PY), "-I", str(path)], capture_output=True,
                              text=True, timeout=120, encoding="utf-8", cwd=tmp)


def stdout_of(source: str) -> str:
    done = run_py(source)
    if done.returncode != 0:
        raise AssertionError("snippet raised: " + done.stderr[-600:])
    return done.stdout.rstrip("\n")


def escaped(solution: str, pinned: str, mutated_code: str) -> str:
    """Empty when the planted mistake shows (the run fails or the output differs from the pin).

    Otherwise it is what the mutant printed, so a failure says which behaviour survived."""
    if mutated_code == solution:
        raise AssertionError("the mutation did not change the code")
    done = run_py(mutated_code)
    if done.returncode != 0 or done.stdout.rstrip("\n") != pinned.rstrip("\n"):
        return ""
    return "exit 0 and the pinned output:\n" + done.stdout[-400:]


def mutated(code: str, old: str, new: str) -> str:
    if code.count(old) != 1:
        raise AssertionError(f"mutation anchor found {code.count(old)} times: {old!r}")
    return code.replace(old, new)


def lines(text: str) -> list[str]:
    return text.rstrip("\n").splitlines()


def all_code() -> list[tuple[str, str]]:
    out = [(b.get("subtopicId", b["heading"]), b["code"]["code"]) for b in s28()["theory"] if b.get("code")]
    out += [(d["demoId"], d["code"]["code"]) for d in s28()["iDo"]["steps"]]
    for e in s28()["weDo"]["steps"]:
        out += [(e["id"] + " starter", e["starterCode"]["code"]), (e["id"], e["solutionCode"]["code"])]
    out.append(("youDo", s28()["youDo"]["starterCode"]))
    return out


#: Exercises whose single printed result already separates the usual mistake, which MUTATIONS plants.
ONE_FIXTURE_SEPARATES = {
    "S28-T1-A-E1", "S28-T2-B-E1", "S28-T3-A-E1", "S28-T3-A-E2", "S28-T3-B-E2", "S28-T4-A-E1",
    "S28-T4-A-E2", "S28-T4-B-E1", "S28-T2-A-E3",
}

#: Words the review removed from learner-facing text and code.
GONE = ("el learner", "defecto intencional", "Este codigo", "desk", "under upper", "dirty rows",
        "entorno local-python", "We Do:", "no determinista entre corridas", "te devuelve la semilla exacta")


class EveryPinRuns(unittest.TestCase):
    @needs_content_py
    def test_theory_and_demo_code_prints_its_pinned_output(self) -> None:
        # The count is a floor, not a ceiling: it catches a lost example without blocking an added one.
        snippets = [(b.get("subtopicId") or b["heading"], b["code"]) for b in s28()["theory"]
                    if b.get("code") and b["code"]["language"] == "python"]
        snippets += [(d["demoId"], d["code"]) for d in s28()["iDo"]["steps"]]
        self.assertGreaterEqual(len(snippets), 16, f"a theory or demo example was lost: {[n for n, _ in snippets]}")
        for name, code in snippets:
            with self.subTest(name):
                self.assertEqual(stdout_of(code["code"]), code["output"].rstrip("\n"),
                                 f"{name}: the code no longer prints its pinned output")

    @needs_content_py
    def test_every_solution_hits_its_pin_and_no_starter_does(self) -> None:
        for e in s28()["weDo"]["steps"]:
            with self.subTest(e["id"]):
                pin = e["solutionCode"]["output"].rstrip("\n")
                self.assertEqual(stdout_of(e["solutionCode"]["code"]), pin,
                                 f"{e['id']}: the solution no longer prints its pin")
                done = run_py(e["starterCode"]["code"])
                self.assertTrue(done.returncode != 0 or done.stdout.rstrip("\n") != pin,
                                f"{e['id']}: the starter already prints the expected output {pin!r}")

    def test_every_pin_holds_more_than_one_result(self) -> None:
        planted = {ex_id for ex_id, _, _ in MUTATIONS}
        for e in s28()["weDo"]["steps"]:
            with self.subTest(e["id"]):
                if e["id"] in ONE_FIXTURE_SEPARATES:
                    self.assertIn(e["id"], planted, f"{e['id']} keeps one result, so a mistake must be planted for it")
                    continue
                self.assertGreater(len(lines(e["solutionCode"]["output"])), 1,
                                   f"{e['id']}: one printed result cannot tell the right logic from the usual mistake")

    def test_no_code_prints_a_literal_true(self) -> None:
        """THEORY-03, IDO-01, IDO-04, IDO-06, IDO-07: a printed constant carried no information."""
        for name, code in all_code():
            with self.subTest(name):
                self.assertNotRegex(code, r'print\(\s*"[a-z_]+",\s*True\s*\)',
                                    f"{name} prints a literal True as if it were evidence")


class TheCodeDoesWhatTheProseSays(unittest.TestCase):
    @needs_content_py
    def test_the_property_block_prints_the_failing_input(self) -> None:
        """THEORY-03: the seed and N are the values used, and the first failure is printed."""
        code = block("S28-T1-A")["code"]
        out = lines(code["output"])
        self.assertEqual(out[0], "seed 42 n_cases 20", "the first line must print the seed and N in use")
        self.assertTrue(out[-1].startswith("primer_fallo ('"),
                        f"the last line must show (input, once, twice) of a failure, got {out[-1]!r}")
        reseeded = mutated(code["code"], "SEED, N = 42, 20", "SEED, N = 7, 20")
        self.assertEqual(lines(stdout_of(reseeded))[0], "seed 7 n_cases 20",
                         "a changed seed must show in the output")
        fixed = mutated(code["code"], 'return s.casefold().replace("  ", " ")', 'return " ".join(s.casefold().split())')
        self.assertEqual(lines(stdout_of(fixed))[-1], "primer_fallo None",
                         "with the bug removed there is no failure to show")
        # Negative control: the old block printed the seed as a literal, so a new seed did not show.
        old = ('import random\nrandom.seed(7)\nprint("idempotent_ok", True)\nprint("n_cases", 20)\nprint("seed", 42)\n')
        self.assertEqual(lines(stdout_of(old))[-1], "seed 42")

    @needs_content_py
    def test_the_demo_assert_names_seed_and_input(self) -> None:
        """IDO-01: the assert message carries seed and input; a bare assert says nothing."""
        out = lines(demo("S28-T1-A")["code"]["output"])
        self.assertTrue(out[-1].startswith("fallo seed=1 s="), f"the failing assert must name seed and input, got {out[-1]!r}")
        # Negative control: a bare assert fails with an empty message.
        done = run_py("try:\n    assert 'a  b' == 'a b'\nexcept AssertionError as e:\n    print(repr(str(e)))\n")
        self.assertEqual(done.stdout.strip(), "''", "a bare assert carries no message")

    def test_symmetry_and_casefold_have_running_counterexamples(self) -> None:
        """THEORY-04.1, 04.2."""
        p = prose("S28-T1-B")
        self.assertNotIn("no determinista", p, "a non-idempotent function is still deterministic")
        self.assertIn("depende de cuántas etapas", p)
        out = lines(block("S28-T1-B")["code"]["output"])
        for expected in ("dirigida 0.5 1.0", "casefold_une_nfd False", "nfc_y_casefold True"):
            self.assertIn(expected, out, f"missing the counterexample line {expected!r}")

    def test_the_schema_prose_counts_three_errors(self) -> None:
        """THEORY-05."""
        self.assertIn("los tres errores", prose("S28-T2-A"))
        self.assertIn("dirty_n 3", block("S28-T2-A")["code"]["output"])
        self.assertNotIn("listar ambos errores", prose("S28-T2-A"))

    def test_the_drift_block_shows_the_diff_and_the_approved_path(self) -> None:
        """THEORY-06.1, 06.2, IDO-04."""
        th = block("S28-T2-B")["code"]
        self.assertIn("diff label 1 -> 0", th["output"])
        self.assertIn("reconcile_aprobado updated", th["output"])
        self.assertIn("copy.deepcopy(current)", th["code"])
        self.assertNotIn("json.loads(json.dumps", th["code"])
        self.assertNotIn("+ mensaje", prose("S28-T2-B"))
        self.assertEqual(lines(demo("S28-T2-B")["code"]["output"]),
                         ["drift True", "action blocked", "action_aprobado updated"])

    @needs_content_py
    def test_the_doubles_are_fakes_and_are_injected(self) -> None:
        """THEORY-07.1, 07.2, 07.3, IDO-05."""
        code = block("S28-T3-A")["code"]
        self.assertIn("class MatchService", code["code"])
        out = lines(code["output"])
        self.assertEqual(out[:3], ["fetch (200, {'entities': 2}, '2026-07-20T00:00:01+00:00')",
                                   "llamadas 2", "sin_ruta 404"],
                         "the service must retry the 503, advance the fake clock and get 404 for an unknown URL")
        self.assertIn("str 2026-07-20 00:00:01+00:00", out)
        # The fake keeps state: without the 503 in its queue, one call is enough.
        one = mutated(code["code"], "[(503, None), (200, {\"entities\": 2})]", "[(200, {\"entities\": 2})]")
        self.assertEqual(lines(stdout_of(one))[1], "llamadas 1", "the call count must come from the fake's state")
        dm = demo("S28-T3-A")["code"]
        self.assertNotRegex(dm["code"], r"class [HC]:", "single-letter doubles hide which is which")
        self.assertIn("str 2026-01-01 00:00:00+00:00", dm["output"])

    def test_the_overmock_hides_a_planted_bug(self) -> None:
        """THEORY-08.1, 08.2, IDO-06."""
        out = lines(block("S28-T3-B")["code"]["output"])
        self.assertIn("overmock_hides_bug True", out)
        self.assertIn("contract_bug False", out)
        self.assertIn("Growing Object-Oriented Software", prose("S28-T3-B"))
        self.assertIn("después de normalizar a NFC", prose("S28-T3-B"))
        self.assertEqual(lines(demo("S28-T3-B")["code"]["output"]),
                         ["real True", "buggy False", "overmock_con_buggy True", "overmock_false_pos True"])

    @needs_content_py
    def test_the_integration_needs_nfc_to_pair(self) -> None:
        """THEORY-09.1, 09.2."""
        code = block("S28-T4-A")["code"]
        self.assertEqual(lines(code["output"]), ["entities 2", "pairs [('e1', 'e2')]", "pairs_sin_nfc []"])
        no_nfc = mutated(code["code"], "def run_integration(nfc=True):", "def run_integration(nfc=False):")
        self.assertEqual(lines(stdout_of(no_nfc))[1], "pairs []", "without NFC the NFD name must not pair")
        # Negative control: the old block inserted the same string twice, so NFC changed nothing.
        old = ('import sqlite3\ncon = sqlite3.connect(":memory:")\ncon.execute("CREATE TABLE e(id TEXT, name TEXT)")\n'
               'name = "Mari\\u0301a"\ncon.executemany("INSERT INTO e VALUES (?,?)", [("e1", name), ("e2", name)])\n'
               'print(con.execute("SELECT a.id, b.id FROM e a JOIN e b ON a.id < b.id AND a.name = b.name").fetchall())\n')
        self.assertEqual(stdout_of(old), "[('e1', 'e2')]")
        p = prose("S28-T4-A")
        self.assertIn("n·(n−1)/2", p)
        self.assertIn("entorno aislado y desechable", p)

    def test_the_flake_counterexample_runs(self) -> None:
        """THEORY-10.1, 10.2."""
        code = block("S28-T4-B")["code"]
        out = lines(code["output"])
        self.assertEqual(out[:3], ["corrida_20_jul True", "corrida_22_jul False", "flaky_bad_hoy False"])
        self.assertIn("flaky_bad()", code["code"].split("def flaky_bad")[1].split("\n", 2)[2],
                      "flaky_bad must be called, not only defined")
        p = prose("S28-T4-B")
        self.assertIn("fracción de corridas", p)
        self.assertNotIn("Política de desk", p)

    def test_the_ci_demo_sorts_a_set_and_calls_two_runs_calls(self) -> None:
        """IDO-08."""
        dm = demo("S28-T4-B")
        self.assertIn('list({"c", "a", "b"})', dm["code"]["code"])
        self.assertNotIn("dos corridas CI producen", dm["preamble"] + dm["description"])

    def test_the_integration_demo_quotes_its_output(self) -> None:
        """IDO-07.2."""
        dm = demo("S28-T4-A")
        self.assertIn("`pairs [('1', '2')]`", dm["preamble"])
        self.assertIn(dm["preamble"].split("`")[-2], dm["code"]["output"])


#: (exercise, old, new): the usual wrong answer, planted in the solution; the pin must catch it.
MUTATIONS = [
    ("S28-T1-A-E1", "random.seed(0)\nb = random.random()", "b = random.random()"),
    ("S28-T1-A-E2", "print(all(0 <= s <= 1 for s in bordes))", "print(all(0 < s < 1 for s in bordes))"),
    ("S28-T1-A-E3", "for _ in range(n_cases):", "for _ in range(1):"),
    ("S28-T1-B-E1", "len(ta & tb) / len(ta | tb)", "len(ta & tb) / max(len(ta), len(tb))"),
    ("S28-T1-B-E1", "len(ta & tb) / len(ta | tb)", "len(ta & tb) / (len(ta) + len(tb))"),
    ("S28-T1-B-E2", "return u.casefold() == v.casefold()", "return u == v"),
    ("S28-T1-B-E3", 'pairs = [("x", "Y"), ("Ana", "ana"), ("", "")]', 'pairs = [("x", "Y"), ("Ana", "ana"), ("", "")][:1]'),
    ("S28-T2-A-E1", 'not r.get("id")', '"id" not in r'),
    ("S28-T2-A-E2", "not (0 <= score <= 1)", "not (0 < score < 1)"),
    ("S28-T2-A-E3", '    if s is not None and not (0 <= s <= 1):\n        err.append("score")\n', ""),
    ("S28-T2-B-E1", "golden != current", "golden == current"),
    ("S28-T2-B-E2", '"blocked" if diff and not approved else "ok"', '"blocked" if diff else "ok"'),
    ("S28-T2-B-E3", '"blocked" if diff and not approved else "ok"', '"blocked" if diff else "ok"'),
    ("S28-T3-A-E1", 'get_name(db, "e1")', 'get_name(db, "e2")'),
    ("S28-T3-A-E2", "d.date().isoformat()", "str(d)"),
    ("S28-T3-A-E3", " or timeout_ms > 2000", ""),
    ("S28-T3-B-E1", 'print("Straße".casefold() == "STRASSE".casefold())', 'print("Straße".lower() == "STRASSE".lower())'),
    ("S28-T3-B-E2", 'f("x", "y") and f("1", "2")', 'not f("x", "y")'),
    ("S28-T3-B-E3", 'print(result["rows_written"])', "print(len(result))"),
    ("S28-T4-A-E1", "fetchone()[0]", "fetchone()"),
    ("S28-T4-A-E2", "n * (n - 1) // 2", "n * n"),
    ("S28-T4-A-E3", "[i for i in items if i not in done]", "list(items)"),
    ("S28-T4-A-E3", 'unicodedata.normalize("NFC", nfd)', "nfd"),
    ("S28-T4-B-E1", "print(sorted(ids))", "print(ids)"),
    ("S28-T4-B-E2", "flake_rate > 0 else", "flake_rate >= 0 else"),
    ("S28-T4-B-E3", "def run(seed):\n    random.seed(seed)\n", "random.seed(7)\ndef run(seed):\n"),
]


class ExercisesCatchTheUsualMistake(unittest.TestCase):
    """WEDO-02 to 24: a wrong answer passed on the old fixtures."""

    @needs_content_py
    def test_each_planted_mistake_changes_the_output(self) -> None:
        for ex_id, old, new in MUTATIONS:
            e = exercise(ex_id)
            sol, pin = e["solutionCode"]["code"], e["solutionCode"]["output"]
            with self.subTest(ex_id, old=old[:40]):
                self.assertEqual(escaped(sol, pin, mutated(sol, old, new)), "",
                    f"{ex_id}: the planted mistake still prints the pinned output, so the exercise does not detect it. "
                    "Next step: make the fixture reach the branch the mistake changes.")

    @needs_content_py
    def test_the_planted_mistakes_pass_the_old_fixtures(self) -> None:
        """Negative control: on the fixtures before this round, the same mistakes went unseen."""
        old_cases = [
            # strict bounds, old batch
            ("scores = [0, 0.5, 1.2]\nprint(all(0 < s < 1 for s in scores))", "False"),
            # the minimal edit the old DEFECT comment suggested
            ("n_cases = 10\nprint('idempotent_ok', True)\nprint('n_cases', n_cases)", "idempotent_ok True\nn_cases 10"),
            # max denominator, old pair
            ("ta, tb = {'ana','pe','xx'}, {'pe','ana'}\nj = lambda x, y: len(x & y) / max(len(x), len(y))\nprint(j(ta, tb) == j(tb, ta))", "True"),
            # raw ==, old relation
            ("x, y = 'Ana', 'ana'\nprint((x == y) == (x.upper() == y))", "True"),
            # first pair only, old pairs
            ("eq = lambda u, v: u.casefold() == v.casefold()\na, b = ('Ana', 'ana')\nprint(eq(a, b) == eq(b, a))", "True"),
            # 'id' not in r, old record
            ("r = {}\nprint('id requerido' if 'id' not in r else 'ok')", "id requerido"),
            # id-only validator, old rows
            ("rows = [{'id': '1', 'score': 0.2}, {'id': '', 'score': 1.5}]\nprint(sum(1 for r in rows if not r.get('id')))", "1"),
            # approval ignored, old case
            ("diff, approved = True, False\nprint('blocked' if diff else 'ok')", "blocked"),
            # timeout ignored, old case
            ("status, timeout_ms = 503, 3000\nprint('retry' if status >= 500 else 'ok')", "retry"),
            # lower on both sides, old names
            ("print('Ana'.lower() == 'ANA'.lower())", "True"),
            # >= 0, old rate
            ("flake_rate = 0.01\nprint('fail_job' if flake_rate >= 0 else 'ok')", "fail_job"),
        ]
        for code, pin in old_cases:
            with self.subTest(code[:40]):
                self.assertEqual(stdout_of(code), pin, "the old fixture must have let this mistake through")


class TheYouDoSaysWhatIsLeft(unittest.TestCase):
    """YOUDO-01."""

    @needs_content_py
    def test_the_starter_runs(self) -> None:
        self.assertEqual(stdout_of(s28()["youDo"]["starterCode"]), "qa_starter_ok")

    def test_the_todo_list_does_not_ask_for_what_the_starter_has(self) -> None:
        yd = s28()["youDo"]
        self.assertNotIn("assert de encoding NFC en un nombre NFD", yd["starterCode"])
        self.assertIn("Qué trae ya el esqueleto", yd["context"])
        self.assertIn("Qué te falta", yd["context"])
        self.assertNotIn("local-python", " ".join(r["criterion"] for r in yd["rubric"]))


class LearnerFacingText(unittest.TestCase):
    def test_removed_words_stay_out(self) -> None:
        blob = " ".join(learner_strings(s28())) + " ".join(c for _, c in all_code())
        for word in GONE:
            with self.subTest(word):
                self.assertNotIn(word, blob, f"{word!r} is back in S28's learner-facing text or code")

    def test_terms_are_glossed_where_they_first_appear(self) -> None:
        """HEADER-01.1 to 01.3, THEORY-01.2, 09.2, 10.2."""
        s = s28()
        self.assertIn("control de calidad (QA)", s["jobRelevance"])
        self.assertIn("camino feliz", s["jobRelevance"])
        outcomes = " ".join(o["text"] for o in s["learningOutcomes"])
        for term in ("desviación (drift)", "salida de referencia (golden)", "dobles de prueba",
                     "pruebas de contrato en el borde", "bases de datos desechables en contenedor"):
            self.assertIn(term, outcomes, f"the outcomes must gloss {term!r}")
        first = " ".join(s["theory"][0]["paragraphs"])
        self.assertIn("(en inglés, *golden*)", first)
        self.assertIn("la forma de saber la respuesta correcta", first)
        self.assertIn("la reduce a la mínima", first)

    def test_no_new_sentence_runs_past_32_words(self) -> None:
        """D1, on the paragraphs this round rewrote."""
        touched = [s28()["jobRelevance"], " ".join(s28()["theory"][0]["paragraphs"]), s28()["youDo"]["context"]]
        touched += [prose(t) for t in ("S28-T1-A", "S28-T1-B", "S28-T2-A", "S28-T2-B", "S28-T3-A", "S28-T3-B", "S28-T4-A", "S28-T4-B")]
        for text in touched:
            for sentence in re.split(r"(?<=[.!?])[*»”)]*\s+", re.sub(r"\s+", " ", text)):
                with self.subTest(sentence[:50]):
                    self.assertLessEqual(len(sentence.split()), 32, f"sentence over 32 words (D1): {sentence!r}")

    def test_the_hint_matches_the_helper_the_solution_keeps(self) -> None:
        """WEDO-13."""
        e = exercise("S28-T3-A-E1")
        helper = 'return store.get(entity_id, {}).get("name")'
        self.assertIn(helper, e["starterCode"]["code"])
        self.assertIn(helper, e["solutionCode"]["code"], "the solution must keep the helper the instruction says to keep")


class TheExamTeachesWhatTheSectionDoes(unittest.TestCase):
    BANK = "llm-agents"

    def items(self) -> list[dict]:
        return exam_bank.bank_for(self.BANK)

    def test_the_metamorphic_item_is_keyed_to_a_transformation(self) -> None:
        """EXAM-06 (P1): the key was 'Borrar la base de datos en cada assert'."""
        hits = [q for q in self.items() if "metamórfica" in q["question"]]
        self.assertEqual(len(hits), 1, "expected one metamorphic item")
        q = hits[0]
        key = q["options"][q["correctIndex"]]
        self.assertIn("espacios", key, f"the key must be a transformation whose effect is predicted, got {key!r}")
        for q2 in self.items():
            k2 = q2["options"][q2["correctIndex"]]
            self.assertNotIn("Borrar la base de datos", k2, f"a keyed option deletes the database: {q2['question']!r}")

    def test_the_bank_keeps_24_items_and_its_concepts(self) -> None:
        items = self.items()
        self.assertEqual(len(items), 24)
        counts: dict[str, int] = {}
        for q in items:
            counts[q["concept"]] = counts.get(q["concept"], 0) + 1
        self.assertEqual(counts, {c: 3 for c in (
            "invariants-case-generation", "idempotency-symmetry-metamorphic", "schema-quality-contracts",
            "golden-drift-reconcile", "mocks-fakes-http-db-clock", "contract-tests-no-overmock",
            "integration-e2e-testcontainers", "flakes-determinism-ci")}, "each concept keeps three variants")

    def test_no_length_rank_gives_the_key_away(self) -> None:
        """EXAM-01 to 24 (P2): the key was the strictly longest option in 20 of 24."""
        ranks = [0, 0, 0, 0]
        for q in self.items():
            lengths = [len(o) for o in q["options"]]
            order = sorted(range(4), key=lambda j: (lengths[j], j))
            ranks[order.index(q["correctIndex"])] += 1
        self.assertLessEqual(max(ranks), 7, f"keys by length rank (shortest..longest): {ranks}")

    def test_vocabulary_the_section_does_not_teach_is_gone(self) -> None:
        """EXAM-03.1, 08.1, 12.1, 16.1."""
        blob = json.dumps(self.items(), ensure_ascii=False)
        for word in ("counterexample", "missingness", "slices", "al implementación"):
            with self.subTest(word):
                self.assertNotIn(word, blob, f"{word!r} is back in the S28 bank")

    def test_no_item_repeats_a_self_check_stem(self) -> None:
        stems = {q["question"] for q in s28()["selfCheck"]["questions"]}
        for q in self.items():
            with self.subTest(q["question"][:40]):
                self.assertNotIn(q["question"], stems, "an exam item repeats a self-check stem")


if __name__ == "__main__":
    unittest.main()
