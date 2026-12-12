"""The facts behind audit/fixer/known_false_claims.json, demonstrated rather than quoted.

The registry says what is wrong with each statement and cites a source. These tests run the thing
itself - the interpreter, the logging module, a simulation - so a correct statement that a later
round writes into a lesson has evidence that does not depend on anyone's reading of a document,
and a registry entry that turned out to be wrong would fail here first.

Standard library only: this runs in the adversarial-unit job, which has no numpy. The two facts
about scikit-learn's defaults run in tests/content_facts/, in the job that installs it.
"""
from __future__ import annotations

import math
import os
import random
import sqlite3
import statistics
import subprocess
import sys
import tempfile
import textwrap
import unittest
from fractions import Fraction
from pathlib import Path

#: Two-sided 97.5% quantiles of Student's t (scipy.stats.t.ppf(0.975, df)), for df = n - 1.
T_975 = {4: 2.7764451051977987, 39: 2.0226909200367595}


def _run(args: list[str], cwd: Path, **env: str) -> subprocess.CompletedProcess:
    clean = {k: v for k, v in os.environ.items() if k not in ("PYTHONPATH", "PYTHONSAFEPATH")}
    return subprocess.run([sys.executable, *args], cwd=cwd, capture_output=True, text=True,
                          env={**clean, **env})


def _write(root: Path, files: dict[str, str]) -> None:
    for rel, body in files.items():
        path = root / rel
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(textwrap.dedent(body), encoding="utf-8")


def _coverage(n: int, reps: int, resamples: int, rng: random.Random) -> tuple[float, float]:
    """Share of nominal-95% intervals covering the true mean of lognormal(3, 0.5):
    (percentile bootstrap, t interval)."""
    true_mean = math.exp(3 + 0.5 ** 2 / 2)
    hit_boot = hit_t = 0
    for _ in range(reps):
        sample = [rng.lognormvariate(3, 0.5) for _ in range(n)]
        means = sorted(sum(rng.choices(sample, k=n)) / n for _ in range(resamples))
        lo, hi = means[int(0.025 * resamples)], means[int(0.975 * resamples) - 1]
        hit_boot += lo <= true_mean <= hi
        half = T_975[n - 1] * statistics.stdev(sample) / math.sqrt(n)
        hit_t += abs(statistics.fmean(sample) - true_mean) <= half
    return hit_boot / reps, hit_t / reps


def _auc(pos: list[float], neg: list[float]) -> float:
    """Probability a random positive outscores a random negative (ties count half)."""
    wins = sum((p > q) + 0.5 * (p == q) for p in pos for q in neg)
    return wins / (len(pos) * len(neg))


def _average_precision(pos: list[float], neg: list[float]) -> float:
    ranked = sorted([(s, 1) for s in pos] + [(s, 0) for s in neg], key=lambda x: -x[0])
    found, total = 0, 0.0
    for rank, (_, is_pos) in enumerate(ranked, start=1):
        if is_pos:
            found += 1
            total += found / rank
    return total / len(pos)


class TaughtClaimsHold(unittest.TestCase):
    def test_a_point_probability_is_not_a_p_value(self) -> None:
        """KFC-001. 'The probability of observing the result if H0 holds' is a point probability.
        For 1000 fair coin flips, exactly 500 heads - the most typical result there is - has
        probability 0.025, while its p-value (a result at least as extreme) is 1."""
        n = 1000
        point = lambda k: float(Fraction(math.comb(n, k), 2 ** n))  # noqa: E731
        at_least_as_extreme = lambda k: sum(point(j) for j in range(n + 1) if abs(j - 500) >= abs(k - 500))  # noqa: E731
        self.assertAlmostEqual(point(500), 0.0252, places=4)
        self.assertAlmostEqual(at_least_as_extreme(500), 1.0, places=9)
        self.assertLess(point(530), 0.01)
        self.assertGreater(at_least_as_extreme(530), 0.05)

    def test_the_percentile_bootstrap_undercovers_at_small_n(self) -> None:
        """KFC-002, on S18's own distribution (lognormal(3, 0.5)): at n = 5 the percentile
        bootstrap covers far less than 95% and less than the t interval; at n = 40 they agree."""
        rng = random.Random(20261012)
        boot5, t5 = _coverage(5, reps=1000, resamples=400, rng=rng)
        boot40, t40 = _coverage(40, reps=1000, resamples=400, rng=rng)
        self.assertLess(boot5, 0.90, f"bootstrap coverage at n=5: {boot5}")
        # S18 teaches the figure itself ("unas 81 veces de cada 100"); hold the lesson to it.
        self.assertAlmostEqual(boot5, 0.81, delta=0.03)
        self.assertGreaterEqual(t5 - boot5, 0.05, f"t {t5} vs bootstrap {boot5} at n=5")
        self.assertLess(abs(t40 - boot40), 0.03, f"t {t40} vs bootstrap {boot40} at n=40 (the control)")

    def test_five_values_allow_at_most_51_bootstrap_means(self) -> None:
        """KFC-002, exercise S18-T2-B-E3: resampling five values recombines the same five numbers,
        so however large B is, x = [10, 12, 11, 13, 50] admits only 51 distinct means (126
        multisets of size 5, many sharing a mean). Raising B adds resamples, not observations."""
        import itertools
        x = [10.0, 12.0, 11.0, 13.0, 50.0]
        multisets = list(itertools.combinations_with_replacement(x, 5))
        self.assertEqual(len(multisets), 126)
        self.assertEqual(len({round(sum(m) / 5, 10) for m in multisets}), 51)

    def test_python_m_puts_the_working_directory_first(self) -> None:
        """KFC-003. `-m` puts the current directory first on sys.path - it depends on it - and runs
        the module inside its package, which is what makes a relative import work."""
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp).resolve()
            _write(root, {
                "pkg/__init__.py": "",
                "pkg/helper.py": "NAME = 'helper'\n",
                "pkg/__main__.py": """\
                    import sys
                    from . import helper
                    print(sys.path[0])
                    print(helper.NAME)
                """,
            })
            ran = _run(["-m", "pkg"], root)
            self.assertEqual(ran.returncode, 0, ran.stderr)
            first, name = ran.stdout.splitlines()
            self.assertEqual(Path(first).resolve(), root, "sys.path[0] is not the working directory")
            self.assertEqual(name, "helper")

            direct = _run(["pkg/__main__.py"], root)
            self.assertNotEqual(direct.returncode, 0)
            self.assertIn("no known parent package", direct.stderr)

            safe = _run(["-P", "-m", "pkg"], root)
            self.assertNotEqual(safe.returncode, 0, "without the working directory, pkg is not found")
            self.assertIn("No module named pkg", safe.stderr)

    def test_a_circular_import_fails_only_when_a_name_is_used_too_early(self) -> None:
        """KFC-004. Two modules importing each other work when the names are used later, inside
        functions, or when the name was defined before the cycle was entered. They fail only when
        one takes a name the other has not defined yet: `from` raises ImportError, attribute
        access raises AttributeError (the S10 round's review caught a lesson, and this registry,
        saying ImportError for both)."""
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            _write(root, {
                "a.py": "import b\n\ndef fa():\n    return b.fb()\n",
                "b.py": "import a\n\ndef fb():\n    return 'ok'\n",
                "c.py": "from d import fd\n\ndef fc():\n    return fd()\n",
                "d.py": "from c import fc\n\ndef fd():\n    return 'ok'\n",
                "e.py": "x = 1\nimport f\n",
                "f.py": "from e import x\nprint('f sees', x)\n",
                "g.py": "import h\nx = 1\n",
                "h.py": "import g\ny = g.x\n",
            })
            works = _run(["-c", "import a; print(a.fa())"], root)
            self.assertEqual((works.returncode, works.stdout.strip()), (0, "ok"), works.stderr)
            defined_first = _run(["-c", "import e"], root)
            self.assertEqual((defined_first.returncode, defined_first.stdout.strip()), (0, "f sees 1"),
                             defined_first.stderr)
            from_import = _run(["-c", "import c"], root)
            self.assertNotEqual(from_import.returncode, 0)
            self.assertIn("ImportError", from_import.stderr)
            self.assertIn("partially initialized module", from_import.stderr)
            attribute = _run(["-c", "import g"], root)
            self.assertNotEqual(attribute.returncode, 0)
            self.assertIn("AttributeError", attribute.stderr)
            self.assertNotIn("ImportError", attribute.stderr)
            self.assertIn("partially initialized module", attribute.stderr)

    def test_the_root_logger_defaults_to_warning(self) -> None:
        """KFC-005. Unconfigured, the root logger's level is WARNING (30): INFO is not shown."""
        ran = _run(["-c", "import logging; print(logging.getLogger().level); "
                          "logging.info('info-line'); logging.warning('warning-line')"], Path.cwd())
        self.assertEqual(ran.stdout.strip(), "30")
        self.assertIn("warning-line", ran.stderr)
        self.assertNotIn("info-line", ran.stderr)

    def test_pearson_r_misses_a_curved_relationship(self) -> None:
        """KFC-006. y = x**2 on a symmetric x is fully determined by x, and Pearson's r is 0:
        it measures linear association only."""
        x = list(range(-10, 11))
        self.assertAlmostEqual(statistics.correlation(x, [v * v for v in x]), 0.0, places=12)
        self.assertAlmostEqual(statistics.correlation(x, [3 * v + 1 for v in x]), 1.0, places=12)

    def test_roc_auc_ignores_prevalence_while_average_precision_falls(self) -> None:
        """KFC-008. Make the negatives 100 times more common: ROC-AUC does not move, while average
        precision collapses - the rare class is predicted no better than before, and AUC cannot
        show it."""
        pos = [0.9, 0.7, 0.5, 0.3]
        neg = [0.8, 0.6, 0.4, 0.2, 0.1]
        rare = neg * 100
        self.assertAlmostEqual(_auc(pos, neg), 0.70)
        self.assertEqual(_auc(pos, neg), _auc(pos, rare))
        self.assertAlmostEqual(_average_precision(pos, neg), 0.7095, places=3)
        self.assertLess(_average_precision(pos, rare), 0.27)

    def test_a_unique_column_already_has_an_index(self) -> None:
        """KFC-010. A UNIQUE constraint creates its own index (PRAGMA index_list origin 'u'), and a
        lookup on the column searches it. Only a column with no index is scanned, and there
        CREATE INDEX (origin 'c') turns the scan into a search. The plan is read by its SCAN/SEARCH
        prefix only: SQLite documents the rest of EXPLAIN QUERY PLAN's text as unstable."""
        def indexes_and_plan(ddl: str, *extra: str) -> tuple[dict[str, str], str]:
            con = sqlite3.connect(":memory:")
            try:
                con.execute(ddl)
                for sql in extra:
                    con.execute(sql)
                on_column = {
                    row[1]: row[3] for row in con.execute("PRAGMA index_list('clients')")
                    if [c[2] for c in con.execute(f"PRAGMA index_info('{row[1]}')")] == ["document_id"]
                }
                plan = con.execute("EXPLAIN QUERY PLAN SELECT id FROM clients WHERE document_id = ?",
                                   ("D-100",)).fetchone()[3]
            finally:
                con.close()
            return on_column, plan

        unique, plan = indexes_and_plan(
            "CREATE TABLE clients (id TEXT PRIMARY KEY, document_id TEXT UNIQUE NOT NULL)")
        self.assertEqual(list(unique.values()), ["u"], f"UNIQUE made no index of its own: {unique}")
        self.assertTrue(plan.startswith("SEARCH"), plan)
        self.assertIn(next(iter(unique)), plan)

        bare, plan = indexes_and_plan("CREATE TABLE clients (id TEXT PRIMARY KEY, document_id TEXT)")
        self.assertEqual(bare, {})
        self.assertTrue(plan.startswith("SCAN"), plan)

        indexed, plan = indexes_and_plan("CREATE TABLE clients (id TEXT PRIMARY KEY, document_id TEXT)",
                                         "CREATE INDEX idx_document_id ON clients(document_id)")
        self.assertEqual(indexed, {"idx_document_id": "c"})
        self.assertTrue(plan.startswith("SEARCH"), plan)

    def test_a_named_placeholder_takes_a_dict_and_row_factory_only_shapes_rows(self) -> None:
        """KFC-011. `:name` binds from a dict with row_factory still None. Setting row_factory
        changes the rows a query returns and nothing about binding: a sequence for `:name` still
        warns under 3.12 and 3.13, and raises from 3.14."""
        import sqlite3
        con = sqlite3.connect(":memory:")
        con.execute("CREATE TABLE clients (id TEXT, document_id TEXT)")
        con.execute("INSERT INTO clients VALUES ('C001', 'D-100')")
        query = "SELECT document_id FROM clients WHERE id = :cid"
        self.assertIsNone(con.row_factory)
        self.assertEqual(con.execute(query, {"cid": "C001"}).fetchall(), [("D-100",)])
        with self.assertRaisesRegex(sqlite3.ProgrammingError, ":cid"):
            con.execute(query, {"client": "C001"})

        con.row_factory = sqlite3.Row
        row = con.execute(query, {"cid": "C001"}).fetchone()
        self.assertIsInstance(row, sqlite3.Row)
        self.assertEqual(row["document_id"], "D-100")
        if sys.version_info >= (3, 14):
            with self.assertRaises(sqlite3.ProgrammingError):
                con.execute(query, ("C001",))
        else:
            with self.assertWarnsRegex(DeprecationWarning, "named parameter"):
                con.execute(query, ("C001",))
        con.close()

    def test_a_new_venv_already_holds_pip(self) -> None:
        """KFC-012. `python -m venv` bootstraps pip by default, so a fresh environment is not
        empty; `--without-pip` is what leaves pip out. Both are built, so the test sees the defect
        it guards against (an empty environment) as well as the default."""
        with tempfile.TemporaryDirectory() as tmp:
            def packages(name: str, *flags: str) -> list[str]:
                env = Path(tmp) / name
                made = _run(["-m", "venv", *flags, str(env)], Path(tmp))
                self.assertEqual(made.returncode, 0, made.stderr)
                # lib64 can be a symlink to lib on Linux, so the same folder is found twice.
                found = sorted({d.resolve() for d in [*env.glob("lib*/python*/site-packages"), *env.glob("Lib/site-packages")]})
                self.assertEqual(len(found), 1, f"site-packages not found under {env}")
                return sorted(p.name for p in found[0].iterdir() if not p.name.startswith("_"))

            default = packages("with_pip")
            self.assertIn("pip", default, f"a default venv should hold pip; it holds {default}")
            bare = packages("without_pip", "--without-pip")
            self.assertNotIn("pip", bare, f"--without-pip still installed pip: {bare}")

    def test_reset_hard_leaves_an_untracked_file_in_place(self) -> None:
        """KFC-013. `git reset --hard` discards the uncommitted edit of a tracked file and leaves
        a new untracked file where it was. The tracked edit going away is the half the old sentence
        got right, so both halves are checked."""
        git = ["git", "-c", "user.email=t@example.com", "-c", "user.name=t", "-c", "init.defaultBranch=main"]
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            def run(*args: str) -> str:
                done = subprocess.run([*git, *args], cwd=root, capture_output=True, text=True)
                self.assertEqual(done.returncode, 0, f"git {' '.join(args)}: {done.stderr}")
                return done.stdout
            run("init", "-q")
            (root / "app.py").write_text("print(1)\n", encoding="utf-8")
            run("add", "app.py")
            run("commit", "-q", "-m", "one")
            (root / "app.py").write_text("print(2)\n", encoding="utf-8")
            (root / "notas.txt").write_text("borrador\n", encoding="utf-8")
            run("reset", "-q", "--hard")
            self.assertEqual((root / "app.py").read_text(encoding="utf-8"), "print(1)\n")
            self.assertTrue((root / "notas.txt").exists(), "reset --hard removed an untracked file")
            self.assertEqual(run("status", "--short").strip(), "?? notas.txt")

    def test_reset_hard_deletes_an_untracked_file_that_sits_on_a_tracked_path(self) -> None:
        """KFC-013, the exception. When an untracked file sits where the commit has a tracked
        file, `git reset --hard` deletes it to restore the tracked one. Git's docs say it "may
        overwrite untracked files", so the lesson qualifies its promise with «salvo»."""
        git = ["git", "-c", "user.email=t@example.com", "-c", "user.name=t", "-c", "init.defaultBranch=main"]
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            def run(*args: str) -> str:
                done = subprocess.run([*git, *args], cwd=root, capture_output=True, text=True)
                self.assertEqual(done.returncode, 0, f"git {' '.join(args)}: {done.stderr}")
                return done.stdout
            run("init", "-q")
            (root / "app").write_text("v1\n", encoding="utf-8")
            run("add", "app")
            run("commit", "-q", "-m", "one")
            (root / "app").unlink()
            (root / "app").mkdir()
            (root / "app" / "notas.txt").write_text("borrador\n", encoding="utf-8")
            run("reset", "-q", "--hard")
            self.assertTrue((root / "app").is_file(), "reset --hard did not restore the tracked file")
            self.assertEqual((root / "app").read_text(encoding="utf-8"), "v1\n")
            self.assertFalse((root / "app" / "notas.txt").exists(),
                             "the untracked file on a tracked path survived; the lesson's «salvo» clause would be wrong")

    def test_a_join_comes_back_empty_without_error_for_several_causes(self) -> None:
        """KFC-014. A JOIN returns [] with no error for a wrong id, and also for an id that differs
        only by case or a trailing space (BINARY collation is the default) and for an empty table.
        The matching case is checked first, so an empty result is not an accident of the setup."""
        def join(client_id: str, evidence: list[tuple[str, str]]) -> list[tuple[str, str]]:
            con = sqlite3.connect(":memory:")
            try:
                con.execute("CREATE TABLE clients (id TEXT PRIMARY KEY, name TEXT)")
                con.execute("CREATE TABLE evidence (entity_id TEXT, kind TEXT)")
                con.execute("INSERT INTO clients VALUES (?, ?)", (client_id, "Ana Demo"))
                con.executemany("INSERT INTO evidence VALUES (?, ?)", evidence)
                return con.execute("SELECT c.name, e.kind FROM clients c JOIN evidence e "
                                   "ON c.id = e.entity_id").fetchall()
            finally:
                con.close()

        self.assertEqual(join("C001", [("C001", "geo")]), [("Ana Demo", "geo")])
        for label, evidence in (("wrong id", [("C002", "geo")]), ("case", [("c001", "geo")]),
                                ("trailing space", [("C001 ", "geo")]), ("empty table", [])):
            self.assertEqual(join("C001", evidence), [], label)


if __name__ == "__main__":
    unittest.main()
