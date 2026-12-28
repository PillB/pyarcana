'''Proposal 16, S29 (advanced SQL and relational modelling): the P2 and P3 findings of the review.

S29 builds the entity-resolution store in SQLite: keys and constraints, append-only decisions,
CTEs, windows and anti-joins, NULL and plans, ACID, upserts, migrations and a repository. The
review found five shapes.

First, code that printed constants as results: `antijoin True`, `upsert True`, `overwrite False`,
`pattern repository`, `append_only True`, `cte True`, `repo True`. The section's own callout says
every claim is checked by code that prints the real result.

Second, warnings with no running counterexample (writing rule B8): the ghost FK row, the UPDATE that
erases history, NOT IN with a NULL, NULL = NULL in a join (the old data could not tell = from IS),
and SCAN versus SEARCH (the lab printed a row count, 1 either way).

Third, a promise that S38 covers SQLite isolation, SQLITE_BUSY and BEGIN IMMEDIATE. S38 does not.
The section now teaches the minimum itself, in a supporting block with a two-connection lab, and
the exam items on isolation levels, dirty reads and contention ask what that block teaches. It also
stopped implying that SQLite has READ COMMITTED (https://www.sqlite.org/isolation.html).

Fourth, exercises a wrong answer passed: deleting the duplicate insert instead of declaring the PK,
NOT IN over a fixture with no NULL, `is not null` over one open and one closed row, INSERT OR
REPLACE where nothing showed the lost column, a flipped flag in a one-branch policy, and a counter
that a single unclosed connection still reached.

Fifth, the exam bank: the key was the longest option in 22 of 24 items, three items tested what
the section deferred, one key showed `ON CONFLICT UPDATE` without DO, and 13 explanations were thin.
'''
from __future__ import annotations

import ast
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
SECTION = ROOT / "src" / "lib" / "course" / "sections" / "s29-mlops.ts"
S38 = ROOT / "src" / "lib" / "course" / "sections" / "s38-performance-extreme.ts"
sys.path.insert(0, str(ROOT / "scripts"))

import exam_bank  # noqa: E402

VENV_PY = ROOT / ".venv-content/bin/python"
if VENV_PY.exists():
    CONTENT_PY: Path | None = VENV_PY
elif os.environ.get("PYARCANA_PINNED_CONTENT_ENV") == "1":
    CONTENT_PY = Path(sys.executable)
else:
    CONTENT_PY = None
#: The snippets use only the standard library, but their pins are the 3.12 output (SQLite 3.45) the
#: runtime audit checks, so they run under the same interpreter and nowhere else.
needs_content_py = unittest.skipUnless(
    CONTENT_PY, "needs the pinned content interpreter (Python 3.12, the interpreter the pins were taken with)")

#: A dynamic import, read from the named export or from `default`: Node 20 (content-gates) exposes
#: a .ts module's exports in this CommonJS package only on `default`. See docs/agents/lessons.md.
DUMP = """
const mod = await import({path!r});
const section = mod.section29 ?? mod.default?.section29;
if (!section) throw new Error('section29 not found in ' + Object.keys(mod).join(','));
console.log(JSON.stringify(section));
"""


@lru_cache(maxsize=None)
def s29() -> dict:
    script = DUMP.format(path=str(SECTION))
    done = subprocess.run(["node", "--import", "tsx", "--input-type=module", "-e", script],
                          cwd=ROOT, capture_output=True, text=True, timeout=300)
    if done.returncode != 0:
        raise RuntimeError("could not read S29 through tsx: " + done.stderr[-800:])
    return json.loads(done.stdout)


def block(subtopic: str) -> dict:
    hits = [b for b in s29()["theory"] if b.get("subtopicId") == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one theory block {subtopic!r}, found {len(hits)}")
    return hits[0]


def block_by_heading(heading: str) -> dict:
    hits = [b for b in s29()["theory"] if b["heading"] == heading]
    if len(hits) != 1:
        raise AssertionError(f"expected one theory block headed {heading!r}, found {len(hits)}")
    return hits[0]


def prose(b: dict) -> str:
    return " ".join(b["paragraphs"]) + " " + b.get("callout", {}).get("content", "")


def demo(subtopic: str) -> dict:
    hits = [d for d in s29()["iDo"]["steps"] if d["subtopicId"] == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one demo for {subtopic!r}, found {len(hits)}")
    return hits[0]


def exercise(ex_id: str) -> dict:
    hits = [e for e in s29()["weDo"]["steps"] if e.get("id") == ex_id]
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


def all_code() -> list[tuple[str, str]]:
    out = [(b.get("subtopicId") or b["heading"], b["code"]["code"]) for b in s29()["theory"] if b.get("code")]
    out += [(d["demoId"], d["code"]["code"]) for d in s29()["iDo"]["steps"]]
    for e in s29()["weDo"]["steps"]:
        out += [(e["id"] + " starter", e["starterCode"]["code"]), (e["id"], e["solutionCode"]["code"])]
    out.append(("youDo", s29()["youDo"]["starterCode"]))
    return out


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


def mutated(code: str, old: str, new: str) -> str:
    if code.count(old) != 1:
        raise AssertionError(f"mutation anchor found {code.count(old)} times: {old!r}")
    return code.replace(old, new)


def escaped(solution: str, pinned: str, mutated_code: str) -> str:
    """Empty when the planted mistake shows (the run fails or the output differs from the pin).

    Otherwise it is what the mutant printed, so a failure says which behaviour survived."""
    if mutated_code == solution:
        raise AssertionError("the mutation did not change the code")
    done = run_py(mutated_code)
    if done.returncode != 0 or done.stdout.rstrip("\n") != pinned.rstrip("\n"):
        return ""
    return "exit 0 and the pinned output:\n" + done.stdout[-400:]


#: A constant printed next to a label, as if it were a result: print("x", True), print("x", "y").
LITERAL_FLAG = re.compile(r"""print\(\s*["'][a-z_]+["']\s*,\s*(True|False|["'][^"']*["'])\s*\)""")


def statements_after_raise(code: str) -> list[int]:
    """Line numbers of statements that follow a bare `raise` in the same block: dead code."""
    dead = []
    for node in ast.walk(ast.parse(code)):
        for field in ("body", "orelse", "finalbody", "handlers"):
            body = getattr(node, field, None)
            if not isinstance(body, list):
                continue
            for i, stmt in enumerate(body[:-1]):
                if isinstance(stmt, ast.Raise):
                    dead.append(body[i + 1].lineno)
    return dead


class EveryPinRuns(unittest.TestCase):
    @needs_content_py
    def test_theory_and_demo_code_prints_its_pinned_output(self) -> None:
        # A floor, not a ceiling: it catches a lost example without blocking an added one.
        snippets = [(b.get("subtopicId") or b["heading"], b["code"]) for b in s29()["theory"]
                    if b.get("code") and b["code"]["language"] == "python"]
        snippets += [(d["demoId"], d["code"]) for d in s29()["iDo"]["steps"]]
        self.assertGreaterEqual(len(snippets), 17, f"a theory or demo example was lost: {[n for n, _ in snippets]}")
        for name, code in snippets:
            with self.subTest(name):
                self.assertEqual(stdout_of(code["code"]), code["output"].rstrip("\n"),
                                 f"{name}: the pinned output is not what the code prints")

    @needs_content_py
    def test_every_solution_hits_its_pin_and_no_starter_does(self) -> None:
        for e in s29()["weDo"]["steps"]:
            with self.subTest(e["id"]):
                pin = e["solutionCode"]["output"].rstrip("\n")
                self.assertEqual(stdout_of(e["solutionCode"]["code"]), pin, f"{e['id']}: solution misses its pin")
                done = run_py(e["starterCode"]["code"])
                self.assertTrue(done.returncode != 0 or done.stdout.rstrip("\n") != pin,
                                f"{e['id']}: the starter already prints the expected output {pin!r}")

    @needs_content_py
    def test_the_you_do_starter_runs(self) -> None:
        self.assertEqual(stdout_of(s29()["youDo"]["starterCode"]).splitlines(),
                         ["er_store_starter True", "fk_pragma 1"], "the You Do starter must run as shipped")


class NoConstantIsPrintedAsAResult(unittest.TestCase):
    """THEORY-01.1, 04.1, 05.2, 08.3, 10.1, IDO-02.1, 03.1, 06.1, 08.1."""

    def test_no_code_prints_a_literal_flag(self) -> None:
        for name, code in all_code():
            with self.subTest(name):
                hits = LITERAL_FLAG.findall(code)
                self.assertEqual(hits, [], f"{name} prints a constant next to a label: {hits}")

    def test_the_detector_catches_the_old_lines(self) -> None:
        """Negative control: each line the review quoted matches the pattern."""
        for old in ('print("antijoin", True)', 'print("overwrite", False)', 'print("pattern", "repository")',
                    'print("test_db", ":memory:")', 'print("upsert", True)', 'print("repo", True)'):
            with self.subTest(old):
                self.assertRegex(old, LITERAL_FLAG, "the detector no longer sees a literal flag")
        self.assertNotRegex('print("atomic", n_d == 0 and n_e == 0)', LITERAL_FLAG,
                            "a computed boolean is evidence, not a literal")

    def test_no_statement_follows_a_raise(self) -> None:
        """THEORY-07.4, WEDO-14.1, and the T3-A demo: the evidence insert after `raise` never ran."""
        for name, code in all_code():
            with self.subTest(name):
                self.assertEqual(statements_after_raise(code), [], f"{name}: unreachable code after raise")
        old = "try:\n    x = 1\n    raise RuntimeError('boom')\n    y = 2\nexcept RuntimeError:\n    pass\n"
        self.assertEqual(statements_after_raise(old), [4], "negative control: the old shape is dead code")


class EachWarningRunsItsCounterexample(unittest.TestCase):
    """Writing rule B8: the wrong way runs and prints its effect, next to the fix."""

    @needs_content_py
    def test_keys_lab_shows_the_ghost_row_and_every_rejection(self) -> None:
        """THEORY-03.2, 03.3, IDO-01.1."""
        code = block("S29-T1-A")["code"]
        self.assertEqual(code["output"].splitlines(), [
            "sin_pragma_pares_fantasma 1", "fk_rechazada True", "score_rechazado True",
            "espejo_rechazado True", "duplicado_rechazado True", "pairs 1"], "keys lab pin")
        self.assertIn("# Error", code["code"], "the error half is labelled")
        self.assertIn("# Corrección", code["code"], "the fix half is labelled")
        no_unique = mutated(code["code"], "      CHECK(entity_a < entity_b),\n      UNIQUE(entity_a, entity_b)\n",
                            "      CHECK(entity_a < entity_b)\n")
        self.assertIn("duplicado_rechazado False", stdout_of(no_unique), "UNIQUE is what rejects the duplicate")
        dm = demo("S29-T1-A")["code"]["output"].splitlines()
        self.assertEqual(dm[:2], ["sin_pragma_pares 2", "fantasma rechazado: FOREIGN KEY constraint failed"],
                         "the demo shows the ghost pair accepted without PRAGMA and rejected with it")

    @needs_content_py
    def test_history_lab_shows_what_update_erases(self) -> None:
        """THEORY-04.1, 04.2."""
        code = block("S29-T1-B")["code"]
        self.assertEqual(code["output"].splitlines(), [
            "con_update ['match']", "append_only ['review', 'match']", "provenance ev_02 rev_sintetica"],
            "history lab pin")
        # The provenance line is read from the table: a different last row changes it.
        changed = mutated(code["code"], '("p1", "match", now, "rev_sintetica", "ev_02")',
                          '("p1", "match", now, "rev_sintetica", "ev_03")')
        self.assertIn("provenance ev_03 rev_sintetica", stdout_of(changed), "provenance must be read, not typed")

    @needs_content_py
    def test_not_in_with_a_null_empties_the_queue(self) -> None:
        """THEORY-05.1."""
        code = block("S29-T2-A")["code"]
        self.assertEqual(code["output"].splitlines()[:2], ["con_not_in []", "pending_review ['p2', 'p3']"],
                         "NOT IN and NOT EXISTS must disagree on the lab data")
        # Negative control: on the old data (no NULL pair_id) NOT IN looked as safe as NOT EXISTS.
        old = ("import sqlite3\nc = sqlite3.connect(':memory:')\nc.executescript(\"\"\"CREATE TABLE pairs(id TEXT);"
               "CREATE TABLE decisions(pair_id TEXT);INSERT INTO pairs VALUES ('p1'),('p2'),('p3');"
               "INSERT INTO decisions VALUES ('p1');\"\"\")\n"
               "print([r[0] for r in c.execute('SELECT id FROM pairs WHERE id NOT IN (SELECT pair_id FROM decisions) ORDER BY id')])\n")
        self.assertEqual(stdout_of(old), "['p2', 'p3']")

    @needs_content_py
    def test_null_join_data_separates_equals_from_is(self) -> None:
        """THEORY-06.1, 06.2, IDO-04.1."""
        out = block("S29-T2-B")["code"]["output"].splitlines()
        self.assertIn("pares_con_igual 1", out, "= must not pair the two NULL rows")
        self.assertIn("pares_con_is 2", out, "IS must pair the two NULL rows")
        self.assertIn("plan SCAN e", out, "the lab must print the plan detail, not a row count")
        self.assertEqual(demo("S29-T2-B")["code"]["output"].splitlines()[2:], ["pairs 1", "pairs_is 2"],
                         "the demo shows = and IS side by side")
        # Negative control: with one NULL row (the old data), = and IS give the same count.
        old = ("import sqlite3\nc = sqlite3.connect(':memory:')\nc.execute('create table e(id int, grp text)')\n"
               "c.executemany('insert into e values (?,?)', [(1,'a'),(2,'a'),(3,None)])\n"
               "q = 'select count(*) from e a join e b on a.grp {} b.grp and a.id < b.id'\n"
               "print(c.execute(q.format('=')).fetchone()[0], c.execute(q.format('is')).fetchone()[0])\n")
        self.assertEqual(stdout_of(old), "1 1")

    def test_the_index_lab_shows_the_plan_before_and_after(self) -> None:
        """THEORY-09.2."""
        out = block("S29-T4-A")["code"]["output"].splitlines()
        self.assertEqual(out[0], "plan_antes SCAN pairs", "the plan before the index")
        self.assertTrue(out[1].startswith("plan_despues SEARCH pairs USING INDEX idx_pairs_block"),
                        f"the plan after the index, got {out[1]!r}")

    def test_the_repository_lab_asserts_and_enables_foreign_keys(self) -> None:
        """THEORY-10.1, 10.2."""
        code = block("S29-T4-B")["code"]
        self.assertIn('con.execute("PRAGMA foreign_keys = ON")', code["code"], "the repo's connection runs the PRAGMA")
        self.assertIn('assert antes == ["p1"]', code["code"], "the lab asserts on pending()")
        self.assertEqual(code["output"].splitlines(),
                         ["pending_antes ['p1']", "pending_despues []", "decision_sin_par rechazada"], "repo pin")


class IsolationIsTaughtHereNotPromised(unittest.TestCase):
    """THEORY-07.1, 07.2, 08.2, IDO-05.1; EXAM-14, 15, 17."""

    def test_no_forward_reference_to_a_section_that_does_not_keep_it(self) -> None:
        text = " ".join(learner_strings(s29()))
        s38 = S38.read_text(encoding="utf-8")
        # The promise is allowed only if S38 really teaches it; it does not today.
        if "S38" in text:
            self.assertIn("BEGIN IMMEDIATE", s38, "S29 sends the learner to S38 for isolation, which S38 does not teach")
        self.assertNotIn("S38", text, "S29 promises S38 coverage")
        self.assertNotIn("BEGIN IMMEDIATE", s38,
                         "S38 now teaches BEGIN IMMEDIATE: revisit whether S29's isolation block should point there")

    @needs_content_py
    def test_the_isolation_block_runs_two_connections(self) -> None:
        b = block_by_heading("Aislamiento entre conexiones en SQLite")
        self.assertNotIn("subtopicId", b, "a supporting block carries no subtopicId")
        self.assertEqual(b["code"]["output"].splitlines(), [
            "escritor_ve 1", "lector_ve_antes_del_commit 0", "lector_ve_despues_del_commit 1"], "isolation pin")
        # Negative control: two :memory: connections do not share a database at all.
        two_memories = ("import sqlite3\na = sqlite3.connect(':memory:')\nb = sqlite3.connect(':memory:')\n"
                        "a.execute('create table t(x)')\n"
                        "print(b.execute(\"select count(*) from sqlite_master where name='t'\").fetchone()[0])\n")
        self.assertEqual(stdout_of(two_memories), "0")

    def test_sqlite_is_not_said_to_have_read_committed(self) -> None:
        b = block_by_heading("Aislamiento entre conexiones en SQLite")
        p = " ".join(b["paragraphs"])
        for fact in ("lectura sucia", "PostgreSQL, por ejemplo, usa `READ COMMITTED`", "siempre serializables",
                     "`BEGIN IMMEDIATE`", "database is locked", "`SQLITE_BUSY`", "`timeout`"):
            with self.subTest(fact):
                self.assertIn(fact, p, "the isolation block must teach this")
        acid = " ".join(block("S29-T3-A")["paragraphs"])
        self.assertNotIn("READ COMMITTED", acid, "the SQLite lab must not list READ COMMITTED as an option")
        for sentence in re.split(r"(?<=\.)\s", " ".join(learner_strings(s29()))):
            if "READ COMMITTED" in sentence:
                with self.subTest(sentence[:60]):
                    self.assertIn("PostgreSQL", sentence, "READ COMMITTED is named only as another engine's level")


#: (exercise, old, new): the usual wrong answer, planted in the solution; the pin must catch it.
MUTATIONS = [
    ("S29-T1-A-E1", "try:\n    c.execute(\"insert into entities values ('e1')\")\nexcept sqlite3.IntegrityError:\n    print('dup_rejected')\n", ""),
    ("S29-T1-B-E3", "where valid_to is null", "where valid_to is not null"),
    ("S29-T2-A-E1", "where not exists (\n              select 1 from dec d where d.pair_id = p.id\n            )",
     "where p.id not in (select pair_id from dec)"),
    ("S29-T3-A-E2", "    c.execute('insert into evidence values (?)', (evidence_pair,))\n", ""),
    ("S29-T3-A-E3", "cerrar_par(False)\ncerrar_par(True)", "cerrar_par(True)\ncerrar_par(False)"),
    ("S29-T3-A-E3", "if not evidence_ok:", "if evidence_ok:"),
    ("S29-T3-B-E1", "\"insert into e(id,name) values ('1','B') on conflict(id) do update set name=excluded.name\"",
     "\"insert or replace into e(id,name) values ('1','B')\""),
    ("S29-T4-B-E2", "    c.close()\n", ""),
    ("S29-T4-B-E2", "    c.execute('PRAGMA foreign_keys = ON')\n", ""),
]


class ExercisesCatchTheUsualMistake(unittest.TestCase):
    """WEDO-01.1, 06.1, 07.1, 14.1, 15.1, 16.1, 23.1."""

    @needs_content_py
    def test_each_planted_mistake_changes_the_output(self) -> None:
        for ex_id, old, new in MUTATIONS:
            e = exercise(ex_id)
            sol, pin = e["solutionCode"]["code"], e["solutionCode"]["output"]
            with self.subTest(ex_id, old=old[:40]):
                self.assertEqual(escaped(sol, pin, mutated(sol, old, new)), "",
                    "the planted mistake still prints the pinned output, so the exercise does not detect it. "
                    "Next step: make the fixture reach the branch the mistake changes.")

    @needs_content_py
    def test_one_reused_connection_fails(self) -> None:
        """WEDO-23.1: one connection opened before the loop and closed inside it cannot print 3 3 3."""
        sol = exercise("S29-T4-B-E2")["solutionCode"]
        reused = mutated(sol["code"], "for _ in range(3):\n    c = sqlite3.connect(':memory:')\n",
                         "c = sqlite3.connect(':memory:')\nfor _ in range(3):\n")
        self.assertEqual(escaped(sol["code"], sol["output"], reused), "", "a reused connection must not pass")

    @needs_content_py
    def test_the_planted_mistakes_passed_the_old_fixtures(self) -> None:
        """Negative control: on the exercises before this round, the same mistakes went unseen."""
        old_cases = [
            # E1: the duplicate insert deleted, no PK (old pin 1)
            ("import sqlite3\nc = sqlite3.connect(':memory:')\nc.execute('create table entities(id text)')\n"
             "c.execute(\"insert into entities values ('e1')\")\nprint(c.execute('select count(*) from entities').fetchone()[0])", "1"),
            # T1-B-E3: is not null over one open and one closed row (old pin 1)
            ("import sqlite3\nc = sqlite3.connect(':memory:')\nc.execute('create table hist(id text, valid_to text)')\n"
             "c.execute(\"insert into hist values ('e1', null)\")\nc.execute(\"insert into hist values ('e2', '2026-01-01')\")\n"
             "print(c.execute('select count(*) from hist where valid_to is not null').fetchone()[0])", "1"),
            # T2-A-E1: NOT IN with no NULL in dec (old pin ['p2'])
            ("import sqlite3\nc = sqlite3.connect(':memory:')\nc.executescript(\"create table pairs(id text);"
             "create table dec(pair_id text not null);insert into pairs values ('p1'),('p2');insert into dec values ('p1');\")\n"
             "print([r[0] for r in c.execute('select id from pairs where id not in (select pair_id from dec) order by id')])", "['p2']"),
            # T3-B-E1: INSERT OR REPLACE where only the name was printed (old pin B)
            ("import sqlite3\nc = sqlite3.connect(':memory:')\nc.execute('create table e(id text primary key, name text)')\n"
             "c.execute(\"insert into e values ('1','A')\")\nc.execute(\"insert or replace into e values ('1','B')\")\n"
             "print(c.execute(\"select name from e where id='1'\").fetchone()[0])", "B"),
            # T3-A-E3: the flag flipped, if still inverted (old pin abort)
            ("evidence_ok = True\nif evidence_ok:\n    print('abort')\nelse:\n    print('commit')", "abort"),
            # T4-B-E2: one connection, no PRAGMA, no close, counter in a loop (old pin 3)
            ("import sqlite3\nc = sqlite3.connect(':memory:')\nopened = 0\nfor _ in range(3):\n    opened += 1\nprint(opened)", "3"),
        ]
        for code, pin in old_cases:
            with self.subTest(pin=pin, code=code[-60:]):
                self.assertEqual(stdout_of(code), pin, "the old exercise accepted this wrong answer")


#: Words the review removed from learner-facing text.
GONE = ("S38", "dead letter", "Reingerir", "DEFECT cada vez", "capstone CP-N3-A", "migration v1",
        "criterios de cierre", "booleano `append_only`", "flags `cte` y `antijoin`", "flag `repo`",
        "flag `upsert`", "`overwrite False`", "Lectura dirty")


class LearnerFacingText(unittest.TestCase):
    def test_removed_words_stay_out(self) -> None:
        blob = " ".join(learner_strings(s29()))
        for word in GONE:
            with self.subTest(word):
                at = blob.find(word)
                self.assertEqual(at, -1, f"{word!r} came back into learner text: ...{blob[max(0, at - 80):at + 80]}...")
        self.assertNotIn("# Opcional", s29()["youDo"]["starterCode"], "YOUDO-01: upsert is graded, not optional")

    def test_terms_are_glossed_where_they_first_appear(self) -> None:
        """HEADER-01, THEORY-03.1, 08.1, 09.1, 09.3, 10.2, WEDO-02.1."""
        s = s29()
        self.assertTrue(s["tagline"].startswith("Almacén relacional de la resolución de entidades (ER)"),
                        "the tagline expands ER: " + s["tagline"][:80])
        self.assertIn("procedencia (*provenance*:", s["learningOutcomes"][1]["text"], "provenance glossed")
        self.assertIn("tercera forma normal (3NF)", prose(block("S29-T1-A")), "3NF expanded")
        self.assertIn("`excluded` es la fila que intentaste insertar", prose(block("S29-T3-B")), "excluded explained")
        self.assertIn("backfill (rellenar la columna nueva", prose(block("S29-T4-A")), "backfill glossed")
        self.assertIn("*factory* (una función que crea y configura la conexión)", prose(block("S29-T4-B")), "factory glossed")
        self.assertIn("equivale a `score >= 0 AND score <= 1`", exercise("S29-T1-A-E2")["preamble"], "BETWEEN glossed")

    def test_retrospective_questions_are_answered(self) -> None:
        """WEDO-06.1, 08.1, 12.1, 13.1."""
        self.assertIn("Respuesta: 3 y 1", exercise("S29-T1-B-E3")["retrospective"], "COUNT(valid_to) answered")
        self.assertIn("LIMIT 1", exercise("S29-T2-A-E2")["retrospective"], "LIMIT 1 named as equivalent")
        self.assertIn("idx_pairs_block_key", exercise("S29-T2-B-E3")["retrospective"], "one index name")
        self.assertIn("abre por su cuenta una transacción", exercise("S29-T3-A-E1")["feedback"],
                      "the implicit transaction is answered")

    @needs_content_py
    def test_the_implicit_transaction_answer_is_true(self) -> None:
        """WEDO-13.1: without BEGIN, Python's sqlite3 (3.12 default) still rolls the insert back."""
        code = ("import sqlite3\nc = sqlite3.connect(':memory:')\nc.execute('create table t(x int)')\n"
                "c.execute('insert into t values (1)')\nc.execute('rollback')\n"
                "print(c.execute('select count(*) from t').fetchone()[0])\n")
        self.assertEqual(stdout_of(code), "0")

    def test_the_you_do_asks_for_what_the_rubric_grades(self) -> None:
        """YOUDO-01.1."""
        req = " ".join(s29()["youDo"]["requirements"])
        self.assertIn("upsert_entity con ON CONFLICT DO UPDATE", req, "the upsert is a requirement")
        self.assertIn("idx_pairs_block_key registrado en schema_migrations", req, "the versioned index is a requirement")


OLD_CONCEPTS = Counter({"keys-constraints-normalization": 3, "temporality-provenance": 3, "cte-windows-antijoins": 3,
                        "cardinality-null-plans": 3, "acid-isolation": 3, "upserts-concurrency-recovery": 3,
                        "indexes-migrations": 3, "repository-pooling-tests": 3})


def length_rank(q: dict) -> int:
    """1 when the key is the longest option (a tie counts), 4 when every option is longer."""
    lengths = [len(o) for o in q["options"]]
    return 1 + sum(1 for n in lengths if n > lengths[q["correctIndex"]])


class TheExamAsksWhatTheSectionTeaches(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.bank = exam_bank.bank_for("mlops")

    def test_the_bank_keeps_its_size_and_concepts(self) -> None:
        self.assertEqual(len(self.bank), 24, "the bank keeps 24 items")
        self.assertEqual(Counter(q["concept"] for q in self.bank), OLD_CONCEPTS, "each concept keeps its 3 items")

    def test_the_key_sits_at_every_length_rank(self) -> None:
        """EXAM-01 to 24: the key was the longest option in 22 of 24."""
        ranks = Counter(length_rank(q) for q in self.bank)
        self.assertEqual(ranks, Counter({1: 6, 2: 6, 3: 6, 4: 6}), "the key lengths must sit 6/6/6/6 across ranks")
        # Negative control: the old shape (key longest) is rank 1.
        self.assertEqual(length_rank({"options": ["a", "bbbb", "cc", "d"], "correctIndex": 1}), 1)

    def test_isolation_items_ask_what_the_isolation_block_teaches(self) -> None:
        """EXAM-14, 15, 17."""
        taught = prose(block_by_heading("Aislamiento entre conexiones en SQLite"))
        acid = [q for q in self.bank if q["concept"] == "acid-isolation"]
        dirty = [q for q in acid if "lectura sucia" in q["question"]]
        self.assertEqual(len(dirty), 1, "one item on dirty reads, in Spanish")
        self.assertIn("lectura sucia", taught, "dirty reads are taught before they are examined")
        strict = [q for q in acid if "SERIALIZABLE" in q["question"]]
        self.assertEqual(len(strict), 1, "one item on a stricter isolation level")
        self.assertIn("Un nivel más estricto evita más anomalías", taught, "the trade-off is taught")
        busy = [q for q in self.bank if "database is locked" in q["question"]]
        self.assertEqual(len(busy), 1, "one item on contention, as SQLite reports it")
        key = busy[0]["options"][busy[0]["correctIndex"]]
        self.assertIn("BEGIN IMMEDIATE", key, "the contention key uses what the block teaches")
        learner_text = exam_bank.learner_text(self.bank)
        self.assertNotIn("ordering", learner_text, "no English 'ordering'")
        self.assertNotIn("nested loop", learner_text, "EXAM-10: nested loops are not taught in S29")
        self.assertNotIn("bloat", learner_text, "EXAM-21: bloat is not taught in S29")

    @needs_content_py
    def test_the_upsert_key_is_syntax_sqlite_accepts(self) -> None:
        """EXAM-16: the old key showed ON CONFLICT UPDATE without DO."""
        upserts = [q for q in self.bank if "sin crear otra fila" in q["question"]]
        self.assertEqual(len(upserts), 1, "one upsert item")
        key = upserts[0]["options"][upserts[0]["correctIndex"]]
        self.assertIn("ON CONFLICT(id) DO UPDATE SET name = excluded.name", key, "the key carries DO")
        code = ("import sqlite3\nc = sqlite3.connect(':memory:')\nc.execute('create table e(id text primary key, name text)')\n"
                "c.execute(\"insert into e values ('e1','A')\")\n"
                "try:\n    c.execute(\"insert into e values ('e1','B') ON CONFLICT(id) UPDATE SET name = excluded.name\")\n"
                "except sqlite3.OperationalError:\n    print('sin_do_falla')\n"
                "c.execute(\"insert into e values ('e1','B') ON CONFLICT(id) DO UPDATE SET name = excluded.name\")\n"
                "print(c.execute('select name from e').fetchone()[0])\n")
        self.assertEqual(stdout_of(code).splitlines(), ["sin_do_falla", "B"], "the old key is a syntax error")

    @needs_content_py
    def test_the_cardinality_key_is_arithmetic_that_runs(self) -> None:
        """EXAM-10: the rewritten item asks the self-join count S29 teaches."""
        items = [q for q in self.bank if "100 entidades" in q["question"]]
        self.assertEqual(len(items), 1, "one cardinality item")
        self.assertTrue(items[0]["options"][items[0]["correctIndex"]].startswith("4 950"), "key is C(100,2)")
        code = ("import sqlite3\nc = sqlite3.connect(':memory:')\nc.execute('create table e(id int)')\n"
                "c.executemany('insert into e values (?)', [(i,) for i in range(100)])\n"
                "print(c.execute('select count(*) from e a join e b on a.id < b.id').fetchone()[0])\n")
        self.assertEqual(stdout_of(code), "4950")


if __name__ == "__main__":
    unittest.main()
