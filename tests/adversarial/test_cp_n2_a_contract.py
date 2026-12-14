"""CP-N2-A follows the S17 You Do contract it closes, and its tests can tell right from wrong.

Proposal 12, item 6, with the proposal 11 design (approved 2026-11-21). Before: five of the six
package tests were `assert True  # placeholder`, the tests imported demo.py and not the learner's
file, the brief named the old section topics (S16 "wxPython GUI"), the reconciliation compared a
list with itself, and the interface (`eda.profile(dataset) -> EdaReport`) did not exist.

Now the package starts from the S17 You Do (`portfolio_summary`): clientes.csv and tx.csv with a
column and type contract, a left merge with an anti-join count, a cutoff with its leakage delta,
a reconciliation against the transaction detail, a wide monthly table with a stable schema, and a
memo with limits and no causal claims. The learner's file is STARTER/cp_n2_a.py and the tests check
it by default.

This test proves the suite can fail: the untouched starter fails all 12 tests and each mutant of
the reference, one common mistake each, turns at least one red. It needs pandas 3.0.5, which the
adversarial and capstone CI jobs install.
"""
from __future__ import annotations

import contextlib
import importlib.util
import json
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PKG = ROOT / "course-state" / "capstones" / "CP-N2-A"
GENERATOR = ROOT / "scripts" / "enrich_capstone_packages.py"
INTERFACE = "cp_n2_a.run(data_dir, out_dir, cutoff, meses) -> int"
VERSION = "3.0.0"
N_TESTS = 12


def run_tests(package: Path, target: str = "reference") -> subprocess.CompletedProcess:
    env = {**os.environ, "CAPSTONE_TARGET": target}
    return subprocess.run([sys.executable, str(package / "tests" / "test_demo.py")],
                          capture_output=True, text=True, cwd=package, env=env, timeout=300)


@contextlib.contextmanager
def mutant(replacements: list[tuple[str, str]]):
    with tempfile.TemporaryDirectory() as tmp:
        copy = Path(tmp) / "CP-N2-A"
        shutil.copytree(PKG, copy, ignore=shutil.ignore_patterns("__pycache__"))
        path = copy / "reference" / "cp_n2_a.py"
        source = path.read_text(encoding="utf-8")
        for old, new in replacements:
            assert source.count(old) == 1, f"mutant text not found exactly once: {old!r}"
            source = source.replace(old, new)
        path.write_text(source, encoding="utf-8")
        yield copy


#: One common mistake each. Several come from the S17 callouts: inner instead of left, a strict
#: cutoff, aggfunc left at its default, a rename that loses a month, a total compared with itself.
MUTANTS = {
    "ids_not_normalized": [("    return serie.astype(str).str.strip().str.upper()", "    return serie.astype(str)")],
    "ids_not_stripped": [("    return serie.astype(str).str.strip().str.upper()", "    return serie.astype(str).str.upper()")],
    "columns_not_checked": [("    if tuple(df.columns) != columnas:", "    if False:")],
    "empty_cells_become_nan": [('    _sin_vacios(tx, ("fecha", "monto"))\n', "")],
    "monto_left_as_text": [('    tx["monto"] = pd.to_numeric(tx["monto"]).astype(float)', '    tx["monto"] = tx["monto"].str.replace(",", ".").astype(float)')],
    "inner_merge": [('    m = clientes.merge(tx, on="cliente_id", how="left", indicator=True)',
                     '    m = clientes.merge(tx, on="cliente_id", how="inner", indicator=True)')],
    "cutoff_strict": [('m.loc[m["fecha"] <= corte, "monto"]', 'm.loc[m["fecha"] < corte, "monto"]')],
    "total_from_detail": [('    total_monto = float(m["monto"].sum())', '    total_monto = float(tx["monto"].sum())')],
    "reconciled_always": [('        "reconciled": bool(abs(total_monto + monto_sin - total_tx) < EPS),', '        "reconciled": True,')],
    "numpy_int": [('        "n_huerfanos_left_only": int((m["_merge"] == "left_only").sum()),',
                   '        "n_huerfanos_left_only": (m["_merge"] == "left_only").sum(),')],
    "mutates_tx": [('    con_region = tx.merge(clientes, on="cliente_id", how="inner", validate="many_to_one")',
                    '    tx["mes"] = tx["fecha"].dt.to_period("M").astype(str)\n'
                    '    con_region = tx.merge(clientes, on="cliente_id", how="inner", validate="many_to_one")')],
    "no_validate": [(', how="inner", validate="many_to_one")', ', how="inner")')],
    "aggfunc_mean": [('aggfunc="sum", fill_value=0.0)', 'aggfunc="mean", fill_value=0.0)')],
    "no_reindex": [("    wide = wide.reindex(columns=list(meses), fill_value=0.0)\n", "")],
    "month_dropped_silently": [("    if fuera:", "    if False:")],
    "memo_causal_claim": [('"- Estas cifras son sumas y conteos. No dicen por qué una región vende más "\n        "ni qué pasaría si algo cambia.",',
                           '"- Lima vende más debido a su tamaño.",')],
    "memo_unrounded": [("{s['leakage_delta']:.2f} (leakage_delta)", "{s['leakage_delta']} (leakage_delta)")],
    "memo_hides_failure": [('    estado = "reconcilia" if s["reconciled"] else "NO reconcilia"', '    estado = "reconcilia"')],
    "publishes_when_not_reconciled": [('    if not summary["reconciled"]:', '    if False:')],
    "unsorted_json": [("indent=2, sort_keys=True)", "indent=2)")],
    "region_not_titled": [('    clientes["region"] = clientes["region"].str.strip().str.title()', '    clientes["region"] = clientes["region"].str.strip()')],
}


def load(path: Path, name: str):
    sys.path.insert(0, str(path.parent))
    try:
        spec = importlib.util.spec_from_file_location(name, path)
        module = importlib.util.module_from_spec(spec)
        assert spec.loader
        spec.loader.exec_module(module)
    finally:
        sys.path.remove(str(path.parent))
    return module


class CpN2AFollowsTheS17Contract(unittest.TestCase):
    def test_every_learner_facing_check_says_what_failed(self):
        """A bare assert prints an empty AssertionError, and the learner cannot tell which check
        failed or what came out (AGENTS.md, Fail loudly)."""
        import ast
        tree = ast.parse((PKG / "tests" / "test_demo.py").read_text(encoding="utf-8"))
        bare = [n.lineno for n in ast.walk(tree) if isinstance(n, ast.Assert) and n.msg is None]
        self.assertEqual(bare, [], "asserts without a message in CP-N2-A/tests/test_demo.py")

    def test_no_placeholder_or_old_topic_remains(self):
        tests = (PKG / "tests" / "test_demo.py").read_text(encoding="utf-8")
        self.assertNotIn("assert True", tests)
        brief = (PKG / "BRIEF.md").read_text(encoding="utf-8")
        for old in ("wxPython", "stdlib deep", "packaging", "eda.profile", "EdaReport", "profiling",
                    "seed", "date, region, product"):
            self.assertNotIn(old, brief, old)
        self.assertNotIn("recon_delta = source_n - n_rows", (PKG / "demo.py").read_text(encoding="utf-8"))

    def test_the_brief_names_the_sections_by_their_titles(self):
        brief = " ".join((PKG / "BRIEF.md").read_text(encoding="utf-8").split())  # lines wrap
        for sid, slug in (("S14", "s14-security"), ("S15", "s15-stdlib-deep"),
                          ("S16", "s16-wxpython-gui"), ("S17", "s17-packaging")):
            text = (ROOT / "src/lib/course/sections" / f"{slug}.ts").read_text(encoding="utf-8")
            title = text.split('title: "', 1)[1].split('"', 1)[0]
            self.assertIn(f"{sid} ({title})", brief, f"{sid} is not named by its title {title!r}")

    def test_one_schema_across_brief_data_and_reference(self):
        brief = (PKG / "BRIEF.md").read_text(encoding="utf-8")
        self.assertIn("`cliente_id,region`", brief)
        self.assertIn("`tx_id,cliente_id,fecha,monto`", brief)
        for name, columns in (("clientes.csv", "cliente_id,region"), ("tx.csv", "tx_id,cliente_id,fecha,monto")):
            header = (PKG / "data" / name).read_text(encoding="utf-8").splitlines()[0]
            self.assertEqual(header, columns, name)
        ref = load(PKG / "reference" / "cp_n2_a.py", "cp_n2_a_ref")
        self.assertEqual(ref.CLIENTES_COLUMNS, ("cliente_id", "region"))
        self.assertEqual(ref.TX_COLUMNS, ("tx_id", "cliente_id", "fecha", "monto"))

    def test_the_s17_you_do_keys_are_the_contract(self):
        """The seven keys the S17 You Do asks for are all in the reference's summary."""
        s17 = (ROOT / "src/lib/course/sections/s17-packaging.ts").read_text(encoding="utf-8")
        ref = load(PKG / "reference" / "cp_n2_a.py", "cp_n2_a_ref2")
        gen = load(PKG / "data" / "generate.py", "cp_n2_a_gen")
        summary = ref.portfolio_summary(*ref.cargar(PKG / "data"), gen.CUTOFF)
        for key in ("rows_merge", "n_huerfanos_left_only", "total_monto", "total_pre_cutoff",
                    "leakage_delta", "monto_tx_sin_cliente", "reconciled"):
            self.assertIn(f"`{key}`", s17, f"S17 does not name {key}")
            self.assertIn(key, summary, key)

    def test_the_interface_documents_every_summary_key(self):
        ref = load(PKG / "reference" / "cp_n2_a.py", "cp_n2_a_ref3")
        gen = load(PKG / "data" / "generate.py", "cp_n2_a_gen2")
        with tempfile.TemporaryDirectory() as tmp:
            self.assertEqual(ref.run(PKG / "data", Path(tmp), gen.CUTOFF, list(gen.MESES)), 0)
            summary = json.loads((Path(tmp) / "summary.json").read_text(encoding="utf-8"))
        for doc in ("FINAL_INTERFACE.md", "BRIEF.md"):
            text = (PKG / doc).read_text(encoding="utf-8")
            for key in summary:
                self.assertIn(f"`{key}`", text, f"{doc} does not document {key}")

    def test_the_brief_table_is_what_the_reference_computes(self):
        """The hand-worked table in BRIEF.md (Interfaz) matches a real run, to the cent."""
        import re
        ref = load(PKG / "reference" / "cp_n2_a.py", "cp_n2_a_ref4")
        gen = load(PKG / "data" / "generate.py", "cp_n2_a_gen3")
        summary = ref.portfolio_summary(*ref.cargar(PKG / "data"), gen.CUTOFF)
        brief = (PKG / "BRIEF.md").read_text(encoding="utf-8")
        rows = dict(re.findall(r"^\| `(\w+)` \| `?([\w.]+)`? \|", brief, flags=re.M))
        self.assertEqual(len(rows), 8, rows)
        for key, shown in rows.items():
            value = summary[key]
            expected = str(value) if isinstance(value, (bool, int)) else f"{value:.2f}"
            self.assertEqual(shown, expected, key)

    def test_the_starter_declares_every_function_the_tests_call(self):
        import re
        starter = (PKG / "STARTER" / "cp_n2_a.py").read_text(encoding="utf-8")
        tests = (PKG / "tests" / "test_demo.py").read_text(encoding="utf-8")
        for name in set(re.findall(r"impl\.([a-zA-Z_0-9]+)", tests)):
            self.assertRegex(starter, rf"(?m)^(def {name}\(|{name} = )", f"starter lacks {name}")


class CpN2ACopiesAgree(unittest.TestCase):
    def test_every_copy_names_the_same_interface_and_version(self):
        catalog = (ROOT / "src/lib/capstones/catalog.ts").read_text(encoding="utf-8")
        self.assertIn(f"mk('CP-N2-A','{VERSION}',", catalog)
        self.assertIn(f"'{INTERFACE}'", catalog)
        contract = json.loads((ROOT / "capstone_validation/capstones/CP-N2-A.json").read_text(encoding="utf-8"))
        self.assertEqual((contract["version"], contract["finalIntegrationInterface"]), (VERSION, INTERFACE))
        final = json.loads((ROOT / "capstone_validation/architecture/final_integration_contracts.json")
                           .read_text(encoding="utf-8"))
        entry = next(c for c in final["contracts"] if c["capstoneId"] == "CP-N2-A")
        self.assertEqual((entry["version"], entry["interface"]), (VERSION, INTERFACE))
        self.assertEqual(entry["criticalFailures"], contract["criticalFailures"])
        for name in ("BRIEF.md", "FINAL_INTERFACE.md"):
            self.assertIn(VERSION, (PKG / name).read_text(encoding="utf-8"), name)
        self.assertIn(f"`{INTERFACE}`", (PKG / "FINAL_INTERFACE.md").read_text(encoding="utf-8"))

    def test_the_public_copies_are_the_package_files(self):
        for public, package in (("CP-N2-A_BRIEF.md", "BRIEF.md"), ("CP-N2-A_RUBRIC.json", "RUBRIC.json")):
            self.assertEqual((ROOT / "public/capstones" / public).read_text(encoding="utf-8"),
                             (PKG / package).read_text(encoding="utf-8"), public)

    def test_gate_and_rubric_carry_one_weighting(self):
        gate = json.loads((PKG / "gate.json").read_text(encoding="utf-8"))
        rubric = json.loads((PKG / "RUBRIC.json").read_text(encoding="utf-8"))
        self.assertNotIn("scoring_weights_reference", gate)
        weights = {k: v["weight_hint"] for k, v in gate["rubric_0_3"].items() if k != "gate_rule"}
        self.assertEqual(weights, {k: v["weight"] for k, v in rubric["criteria"].items()})
        self.assertEqual(gate["rubric_0_3"]["gate_rule"], rubric["gate_rule"])
        self.assertEqual(gate["package_version"], rubric["version"])


class CpN2ATestsCanFail(unittest.TestCase):
    def test_the_reference_passes_every_test_and_the_demo_runs(self):
        run = run_tests(PKG)
        self.assertEqual(run.returncode, 0, run.stdout + run.stderr)
        self.assertIn(f"{N_TESTS} pasan, 0 fallan", run.stdout)
        demo = subprocess.run([sys.executable, str(PKG / "demo.py")], capture_output=True, text=True)
        self.assertEqual(demo.returncode, 0, demo.stderr)
        metrics = json.loads(demo.stdout.split("METRICS_JSON: ", 1)[1].splitlines()[0])
        s = metrics["summary"]
        self.assertEqual((metrics["status"], s["rows_merge"], s["n_huerfanos_left_only"], s["reconciled"]),
                         ("pass", 8, 1, True))

    def test_the_untouched_starter_fails_every_test(self):
        run = run_tests(PKG, target="learner")
        self.assertNotEqual(run.returncode, 0)
        self.assertIn(f"0 pasan, {N_TESTS} fallan", run.stdout)
        self.assertIn(str(PKG / "STARTER" / "cp_n2_a.py"), run.stdout)

    def test_every_mutant_turns_the_package_tests_red(self):
        survivors = []
        for name, replacements in MUTANTS.items():
            with mutant(replacements) as package:
                if run_tests(package).returncode == 0:
                    survivors.append(name)
        self.assertEqual(survivors, [], "these wrong implementations pass the tests")

    def test_running_the_suite_leaves_no_file_in_the_package(self):
        before = sorted(str(p) for p in PKG.rglob("*") if "__pycache__" not in p.parts)
        run_tests(PKG)
        subprocess.run([sys.executable, str(PKG / "demo.py")], capture_output=True, text=True)
        after = sorted(str(p) for p in PKG.rglob("*") if "__pycache__" not in p.parts)
        self.assertEqual(before, after)


class CpN2AExecutionIsMeasured(unittest.TestCase):
    def test_committed_execution_matches_a_real_run(self):
        generator = load(GENERATOR, "enrich_capstone_packages")
        recorded = json.loads((PKG / "execution.json").read_text(encoding="utf-8"))
        measured = generator.execution_record(PKG, "CP-N2-A", recorded["version"])
        for key in ("execution_status", "tests_pass", "demo_exits_zero", "starter_fails", "placeholder_tests"):
            self.assertEqual(recorded.get(key), measured[key], key)
        self.assertEqual((measured["execution_status"], measured["placeholder_tests"]), ("pass", 0))


if __name__ == "__main__":
    unittest.main()
