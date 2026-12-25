"""Proposal 13 (applied 2026-12-25): eleven S01-S15 statements the atlas designers flagged.

Where the fix is a claim about Python, the test recomputes it on the running interpreter, and a
negative control shows the old claim is still false, so a later edit that brings it back fails.
"""

from __future__ import annotations

import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from test_proposal09_student_errors import section, stdout_of, text  # noqa: E402


def code_block(file: str, name: str, title: str) -> dict:
    hits = [b["code"] for b in section(file, name)["theory"] if (b.get("code") or {}).get("title") == title]
    if len(hits) != 1:
        raise AssertionError(f"expected one theory code block titled {title!r}, found {len(hits)}")
    return hits[0]


class A1MissingScriptMessage(unittest.TestCase):
    def test_the_lesson_quotes_what_python_prints_for_a_missing_script(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            done = subprocess.run([sys.executable, "analisis.py"], cwd=tmp, capture_output=True, text=True)
        self.assertIn("can't open file", done.stderr)
        self.assertNotIn("FileNotFoundError", done.stderr, "the old claim: no FileNotFoundError is raised")
        body = text("s01-setup.ts")
        self.assertIn("can\\'t open file … No such file or directory", body)
        self.assertNotIn("un `FileNotFoundError` al abrir un script casi siempre", body)


class A2EqualityAfterReassignment(unittest.TestCase):
    def test_the_example_states_the_value_it_compares(self) -> None:
        self.assertIn("con `edad = 25`, `edad == 25` produce `True`, y después de `edad = 26` produce `False`", text("s02-basics.ts"))


class A3InvariantCodeMatchesItsSentence(unittest.TestCase):
    def test_no_hidden_under_18_rule_and_the_output_is_unchanged(self) -> None:
        block = code_block("s03-decisions-rules.ts", "section03", "invariante_edad.py")
        self.assertNotIn("edad < 18", block["code"], "the sentence states only 0..120")
        self.assertEqual(stdout_of(block["code"]), block["output"].rstrip("\n"))


class A4WhileExitsByBreak(unittest.TestCase):
    def test_the_prose_says_break_ends_the_example(self) -> None:
        body = text("s04-iteration-summaries.ts")
        self.assertIn("y `break`, la orden que sale del bucle de inmediato, lo termina ahí", body)
        self.assertIn("leer la siguiente línea → avanzar el índice → comprobar el centinela", body)
        self.assertNotIn("hasta que la condición se vuelve falsa. En el subtema siguiente verás otra salida", body)


class A5ManifestCallHasItsTwoArguments(unittest.TestCase):
    def test_the_comment_calls_build_manifest_as_defined(self) -> None:
        body = text("s08-files-ingestion.ts")
        self.assertIn("def build_manifest(sources, run_id):", body)
        self.assertIn("# build_manifest(broken, run_id) terminaría con:", body)
        self.assertNotIn("# build_manifest(broken) terminaría con:", body)


class A6ShadowingCheckPrintsAPath(unittest.TestCase):
    def test_sys_path_0_is_blank_under_dash_c(self) -> None:
        old = subprocess.run([sys.executable, "-c", "import sys; print(sys.path[0])"], capture_output=True, text=True)
        self.assertEqual(old.stdout.strip(), "", "negative control: the old command prints a blank line")
        new = subprocess.run([sys.executable, "-c", "import json; print(json.__file__)"], capture_output=True, text=True)
        self.assertTrue(new.stdout.strip().endswith(".py"), "the new pattern names the imported file")
        body = text("s10-modules-packaging-cli.ts")
        self.assertIn("import familiarity_core; print(familiarity_core.__file__)", body)
        self.assertNotIn("muestra la carpeta que Python revisa primero", body)


class A7To11Wording(unittest.TestCase):
    def test_each_replacement_is_in_place_and_the_old_sentence_is_gone(self) -> None:
        cases = [
            ("s11-oop-domain.ts", "El repositorio del ejemplo guarda el objeto `ClientRecord`", "El `to_dict` del ejemplo es el registro completo"),
            ("s14-security.ts", "más una llamada inicial para averiguar el tipo de salida si no le pasas `otypes`", "llama a `f` una vez por elemento, es un loop"),
            ("s15-stdlib-deep.ts", "la columna nunca llega al DataFrame padre", "parece seteado"),
            ("s07-text-unicode-regex.ts", "solo cuando el score vale `1.0`", "solo cuando la decisión es `exact`"),
            ("s12-apis-sql-geo.ts", "Siguen sin confirmar con `commit()`, así que desaparecen al cerrar la conexión.", None),
        ]
        for file, new, old in cases:
            body = text(file)
            self.assertIn(new, body, file)
            if old:
                self.assertNotIn(old, body, file)

    def test_a11_uncommitted_rows_vanish_when_the_connection_closes(self) -> None:
        import sqlite3

        with tempfile.TemporaryDirectory() as tmp:
            db = Path(tmp) / "lab.db"
            con = sqlite3.connect(db)
            con.execute("CREATE TABLE t (id INTEGER PRIMARY KEY)")
            con.commit()
            con.execute("INSERT INTO t VALUES (1)")
            con.execute("INSERT INTO t VALUES (2)")
            self.assertEqual(con.execute("SELECT count(*) FROM t").fetchone()[0], 2)
            con.close()
            again = sqlite3.connect(db)
            self.assertEqual(again.execute("SELECT count(*) FROM t").fetchone()[0], 0)
            again.close()


class S52AutocheckMeasuresRecovery(unittest.TestCase):
    """Not proposal 13: the S28-S52 review found SELFCHECK-04 comparing rollback_min with the RTO,
    the comparison S52's own theory warns against (the RTO runs until service is restored)."""

    def test_the_rto_question_uses_recovery_min_like_the_theory(self) -> None:
        sec = section("s52-career-strategy.ts", "section52")
        q = [q for q in sec["selfCheck"]["questions"] if "CASO-PER-052-3B" in q["question"]]
        self.assertEqual(len(q), 1)
        self.assertIn("recovery_min=11", q[0]["question"])
        self.assertNotIn("rollback_min", q[0]["question"] + q[0]["explanation"])
        theory_code = "\n".join(b["code"]["code"] for b in sec["theory"] if b.get("code"))
        self.assertIn("recovery_min <= rto_min", theory_code, "the theory's predicate this question follows")


if __name__ == "__main__":
    unittest.main()
