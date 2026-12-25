"""CP-N2-B follows the S21 You Do contract it closes, and its tests can tell right from wrong.

Proposal 12, item 6, with the proposal 11 design (approved 2026-11-21). Before: the five package
tests were `assert True  # placeholder`, the tests imported demo.py and not the learner's file,
the brief named the old section topics (S20 "RAG", S21 "FastAPI"), the a11y checks were literal
True, RUN.md said "Solo stdlib", and the interface (`reports.render(spec) -> ReportBundle`) did
not exist. The learner walkthrough recorded it (audit/learner-walkthrough/reading/S21.md).

Now the package starts from the S21 You Do (build_docx, build_pdf, extract_and_render, manifest):
tickets.csv with a load contract, median and n per region after the web and amount filters, one
context and one fmt_pen for every file, a real DOCX and PDF checked by reopening them, a parity
check that names the first difference, and a manifest with measured checks that stays
pending_review. The learner's file is STARTER/cp_n2_b.py and the tests check it by default.

This test proves the suite can fail: the untouched starter fails all 13 tests and each mutant of
the reference, one common mistake each, turns at least one red. It needs the pins of
requirements-content.txt (pandas, jinja2, python-docx, reportlab, pypdf, pymupdf), which the
adversarial and capstone CI jobs install.
"""
from __future__ import annotations

import ast
import contextlib
import importlib.util
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PKG = ROOT / "course-state" / "capstones" / "CP-N2-B"
GENERATOR = ROOT / "scripts" / "enrich_capstone_packages.py"
INTERFACE = "cp_n2_b.run(data_dir, out_dir, run_id, regiones, kpi_region, checklist) -> int"
VERSION = "3.0.0"
N_TESTS = 13


def run_tests(package: Path, target: str = "reference") -> subprocess.CompletedProcess:
    env = {**os.environ, "CAPSTONE_TARGET": target}
    return subprocess.run([sys.executable, str(package / "tests" / "test_demo.py")],
                          capture_output=True, text=True, cwd=package, env=env, timeout=300)


@contextlib.contextmanager
def mutant(replacements: list[tuple[str, str]]):
    with tempfile.TemporaryDirectory() as tmp:
        copy = Path(tmp) / "CP-N2-B"
        shutil.copytree(PKG, copy, ignore=shutil.ignore_patterns("__pycache__"))
        path = copy / "reference" / "cp_n2_b.py"
        source = path.read_text(encoding="utf-8")
        for old, new in replacements:
            assert source.count(old) == 1, f"mutant text not found exactly once: {old!r}"
            source = source.replace(old, new)
        path.write_text(source, encoding="utf-8")
        yield copy


#: One common mistake each. Several come from the S21 callouts: f"{x:.1f}" instead of fmt_pen, 0
#: for a missing value, a bold paragraph instead of a Heading, checks written as True, any() for
#: all(), approved written by the script, a parity check that never looks at the PDF.
MUTANTS = {
    "fmt_float_format": [('    q = Decimal(str(x)).quantize(Decimal("0.1"), rounding=ROUND_HALF_UP)\n    return f"{q} PEN"',
                          '    return f"{x:.1f} PEN"')],
    "fmt_falsy_missing": [("    if x is None:\n        return FALTA", "    if not x:\n        return FALTA")],
    "fmt_no_unit": [('    return f"{q} PEN"', '    return f"{q}"')],
    "columns_not_checked": [("    if tuple(df.columns) != COLUMNAS:", "    if False:")],
    "empty_monto_is_nan": [("    if vacios.any():", "    if False:")],
    "implicit_index_ok": [("    if df.index.tolist() != list(range(len(df))):", "    if False:")],
    "no_web_filter": [('(tickets["canal"] == "web") & (tickets["monto"] > 0)', '(tickets["monto"] > 0)')],
    "no_positive_filter": [('(tickets["canal"] == "web") & (tickets["monto"] > 0)', '(tickets["canal"] == "web")')],
    "missing_as_zero": [("float(montos.median()) if len(montos) else None", "float(montos.median()) if len(montos) else 0.0")],
    "mean_not_median": [("float(montos.median())", "float(montos.mean())")],
    "numpy_n": [('"n": int(len(montos))', '"n": montos.count()')],
    "regions_sorted": [("    for region in regiones:", "    for region in sorted(regiones):")],
    "mutates_tickets": [('    web = tickets[(tickets["canal"] == "web") & (tickets["monto"] > 0)]',
                         '    tickets["monto"] = tickets["monto"].round(2) + 0\n    tickets["canal"] = tickets["canal"].str.lower() + ""\n    tickets.drop(tickets.index[tickets["canal"] == "tienda"], inplace=True)\n    web = tickets[(tickets["canal"] == "web") & (tickets["monto"] > 0)]')],
    "kpi_region_unchecked": [("    if kpi_region not in regiones:", "    if False:")],
    "decision_set": [('            "decision": None,', '            "decision": "subir precios",')],
    "hallazgo_with_one_region": [("    if len(con_dato) >= 2:", "    if con_dato:")],
    "kpi_fstring": [('    return Template(KPI_TEMPLATE).render(region=r["region"], mediana=fmt_pen(r["median"]), n=r["n"])',
                     '    return f"{r[\'region\']}: ticket mediano {fmt_pen(r[\'median\'])} (n={r[\'n\']}). Solo canal web."')],
    "docx_bold_title": [('    doc.add_heading("Resumen ejecutivo", 1)', '    doc.add_paragraph().add_run("Resumen ejecutivo").bold = True')],
    "docx_table_title_level1": [("    doc.add_heading(TITULO_TABLA, 2)", "    doc.add_heading(TITULO_TABLA, 1)")],
    "docx_no_limits": [("    for limite in ctx[\"limits\"]:\n        doc.add_paragraph(limite)\n", "")],
    "pdf_only_first_page_text": [('    texto = "".join(page.extract_text() or "" for page in PdfReader(pdf).pages)',
                                  '    texto = PdfReader(pdf).pages[0].extract_text() or ""')],
    "png_in_cwd": [('    png = Path(out_dir) / NOMBRES["png"]', '    png = Path(NOMBRES["png"])')],
    "parity_always_ok": [("    en_docx = _filas_docx(docx_path)\n", '    return {"ok": True, "primera_diferencia": None}\n    en_docx = _filas_docx(docx_path)\n')],
    "parity_skips_pdf": [('        if " | ".join(esperado) not in lineas_pdf:', "        if False:")],
    "parity_ignores_row_count": [("    if len(en_docx) != len(ctx[\"regiones\"]):", "    if False:")],
    "checks_hardcoded": [("        checks[path.name] = path.exists() and path.stat().st_size > 0 and \\\n            path.read_bytes().startswith(INICIO[clave])",
                          "        checks[path.name] = True")],
    "heading_from_memory": [('    checks["docx_heading_1"] = any(p.style.name == "Heading 1"\n                                   for p in Document(artifacts["docx"]).paragraphs)',
                             '    checks["docx_heading_1"] = True')],
    "needs_ocr_never": [('    needs_ocr = pdf_text.strip() == ""', "    needs_ocr = False")],
    "checklist_passthrough": [("    visual = {k: bool(checklist.get(k, False)) for k in CHECKLIST_CLAVES}",
                               "    visual = {**{k: False for k in CHECKLIST_CLAVES}, **checklist}")],
    "ready_with_any": [("all(checks.values()) and not needs_ocr and all(visual.values())",
                        "all(checks.values()) and not needs_ocr and any(visual.values())")],
    "ready_ignores_ocr": [("all(checks.values()) and not needs_ocr and all(visual.values())",
                           "all(checks.values()) and all(visual.values())")],
    "approved_when_ready": [('        "approval": {"status": "pending_review"},',
                             '        "approval": {"status": "approved" if all(visual.values()) else "pending_review"},')],
    "absolute_paths": [('        "artifacts": {Path(p).name: {"sha256": _sha256(p)} for p in artifacts.values()},',
                        '        "artifacts": {str(Path(p).resolve()): {"sha256": _sha256(p)} for p in artifacts.values()},')],
    "run_ignores_ocr": [('    if texto.strip() == "":\n        print', '    if False:\n        print')],
    "run_ignores_parity": [('    if not par["ok"]:', "    if False:")],
    "unsorted_manifest": [("indent=2, sort_keys=True)", "indent=2)")],
    "run_hash_from_text": [('    data_sha1_8 = hashlib.sha1((data_dir / "tickets.csv").read_bytes()).hexdigest()[:8]',
                            '    data_sha1_8 = hashlib.sha1(tickets.to_csv(index=False).encode()).hexdigest()[:8]')],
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


def reference_run(tmp: Path) -> dict:
    ref = load(PKG / "reference" / "cp_n2_b.py", "cp_n2_b_ref_run")
    gen = load(PKG / "data" / "generate.py", "cp_n2_b_gen_run")
    code = ref.run(PKG / "data", tmp, gen.RUN_ID, list(gen.REGIONES), gen.KPI_REGION, {})
    assert code == 0, code
    return json.loads((tmp / "manifest.json").read_text(encoding="utf-8"))


class CpN2BFollowsTheS21Contract(unittest.TestCase):
    def test_every_learner_facing_check_says_what_failed(self):
        """A bare assert prints an empty AssertionError, and the learner cannot tell which check
        failed or what came out (AGENTS.md, Fail loudly)."""
        tree = ast.parse((PKG / "tests" / "test_demo.py").read_text(encoding="utf-8"))
        bare = [n.lineno for n in ast.walk(tree) if isinstance(n, ast.Assert) and n.msg is None]
        self.assertEqual(bare, [], "asserts without a message in CP-N2-B/tests/test_demo.py")

    def test_no_placeholder_or_old_topic_remains(self):
        self.assertNotIn("assert True", (PKG / "tests" / "test_demo.py").read_text(encoding="utf-8"))
        # FINAL_INTERFACE.md names the 2.0.0 interface once, in its version history, on purpose.
        for doc in ("BRIEF.md", "RUN.md", "YOUDO.md", "ACCESSIBILITY.md", "PRIVACY.md"):
            text = (PKG / doc).read_text(encoding="utf-8")
            for old in ("reports.render", "ReportBundle", "FastAPI", "RAG", "data engineering",
                        "teclado", "Solo stdlib", "example.test", "source_ref"):
                self.assertNotIn(old, text, f"{doc}: {old}")

    def test_the_brief_names_the_sections_by_their_titles(self):
        brief = " ".join((PKG / "BRIEF.md").read_text(encoding="utf-8").split())  # lines wrap
        for sid, slug in (("S18", "s18-data-engineering"), ("S19", "s19-databases-orm"),
                          ("S20", "s20-rag"), ("S21", "s21-fastapi")):
            text = (ROOT / "src/lib/course/sections" / f"{slug}.ts").read_text(encoding="utf-8")
            title = text.split('title: "', 1)[1].split('"', 1)[0]
            self.assertIn(f"{sid} ({title})", brief, f"{sid} is not named by its title {title!r}")

    def test_one_schema_across_brief_data_and_reference(self):
        self.assertIn("`ticket_id,region,canal,monto`", (PKG / "BRIEF.md").read_text(encoding="utf-8"))
        header = (PKG / "data" / "tickets.csv").read_text(encoding="utf-8").splitlines()[0]
        self.assertEqual(header, "ticket_id,region,canal,monto")
        ref = load(PKG / "reference" / "cp_n2_b.py", "cp_n2_b_ref")
        self.assertEqual(ref.COLUMNAS, ("ticket_id", "region", "canal", "monto"))

    def test_the_s21_you_do_is_the_contract(self):
        """The four functions and the manifest keys the S21 You Do asks for are in the reference."""
        s21 = (ROOT / "src/lib/course/sections/s21-fastapi.ts").read_text(encoding="utf-8")
        you_do = s21.split("youDo: {", 1)[1]
        ref = load(PKG / "reference" / "cp_n2_b.py", "cp_n2_b_ref2")
        for name in ("build_docx", "build_pdf", "extract_and_render", "manifest"):
            self.assertIn(f"def {name}(", you_do, f"the S21 You Do does not ask for {name}")
            self.assertTrue(callable(getattr(ref, name, None)), name)
        with tempfile.TemporaryDirectory() as tmp:
            pack = reference_run(Path(tmp))
        for key in ("run_id", "data_sha1_8", "needs_ocr", "visual_checklist"):
            self.assertIn(key, you_do, f"the S21 You Do does not name {key}")
            self.assertIn(key, pack, key)
        self.assertIn("pending_review", you_do)
        self.assertEqual(pack["approval"], {"status": "pending_review"})

    def test_the_interface_documents_every_manifest_key(self):
        with tempfile.TemporaryDirectory() as tmp:
            pack = reference_run(Path(tmp))
        for doc in ("FINAL_INTERFACE.md", "BRIEF.md"):
            text = (PKG / doc).read_text(encoding="utf-8")
            for key in pack:
                self.assertIn(f"`{key}`", text, f"{doc} does not document {key}")

    def test_the_brief_table_is_what_the_reference_computes(self):
        """The hand-worked table in BRIEF.md (Interfaz) matches the reference's context."""
        ref = load(PKG / "reference" / "cp_n2_b.py", "cp_n2_b_ref3")
        gen = load(PKG / "data" / "generate.py", "cp_n2_b_gen3")
        ctx = ref.construir_context(ref.cargar(PKG / "data"), gen.RUN_ID, list(gen.REGIONES),
                                    gen.KPI_REGION, "abcd1234")
        brief = (PKG / "BRIEF.md").read_text(encoding="utf-8")
        rows = re.findall(r"^\| (\w+) \| (\d+) \| `?([\w.]+)`? \| `([^`]+)` \|", brief, flags=re.M)
        self.assertEqual(len(rows), 3, rows)
        for (region, n, median, written), r in zip(rows, ctx["regiones"]):
            self.assertEqual((region, int(n), median, written),
                             (r["region"], r["n"], str(r["median"]), ref.fmt_pen(r["median"])), region)

    def test_the_starter_declares_every_function_the_tests_call(self):
        starter = (PKG / "STARTER" / "cp_n2_b.py").read_text(encoding="utf-8")
        tests = (PKG / "tests" / "test_demo.py").read_text(encoding="utf-8")
        for name in set(re.findall(r"impl\.([a-zA-Z_0-9]+)", tests)):
            self.assertRegex(starter, rf"(?m)^(def {name}\(|{name} = )", f"starter lacks {name}")


class CpN2BCopiesAgree(unittest.TestCase):
    def test_every_copy_names_the_same_interface_and_version(self):
        catalog = (ROOT / "src/lib/capstones/catalog.ts").read_text(encoding="utf-8")
        self.assertIn(f"mk('CP-N2-B','{VERSION}',", catalog)
        self.assertIn(f"'{INTERFACE}'", catalog)
        contract = json.loads((ROOT / "capstone_validation/capstones/CP-N2-B.json").read_text(encoding="utf-8"))
        self.assertEqual((contract["version"], contract["finalIntegrationInterface"]), (VERSION, INTERFACE))
        final = json.loads((ROOT / "capstone_validation/architecture/final_integration_contracts.json")
                           .read_text(encoding="utf-8"))
        entry = next(c for c in final["contracts"] if c["capstoneId"] == "CP-N2-B")
        self.assertEqual((entry["version"], entry["interface"]), (VERSION, INTERFACE))
        self.assertEqual(entry["criticalFailures"], contract["criticalFailures"])
        rubric = json.loads((PKG / "RUBRIC.json").read_text(encoding="utf-8"))
        self.assertEqual(rubric["critical_failures"], contract["criticalFailures"])
        for name in ("BRIEF.md", "FINAL_INTERFACE.md"):
            self.assertIn(VERSION, (PKG / name).read_text(encoding="utf-8"), name)
        self.assertIn(f"`{INTERFACE}`", (PKG / "FINAL_INTERFACE.md").read_text(encoding="utf-8"))

    def test_the_public_copies_are_the_package_files(self):
        for public, package in (("CP-N2-B_BRIEF.md", "BRIEF.md"), ("CP-N2-B_RUBRIC.json", "RUBRIC.json")):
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

    def test_run_md_pins_match_requirements_content(self):
        """RUN.md tells the learner which versions to install; they must be the course's pins."""
        pins = dict(re.findall(r"(?m)^([a-z0-9-]+)==([\w.]+)$",
                               (ROOT / "requirements-content.txt").read_text(encoding="utf-8")))
        run_md = (PKG / "RUN.md").read_text(encoding="utf-8")
        for name in ("pandas", "jinja2", "python-docx", "reportlab", "pypdf", "pymupdf"):
            self.assertIn(f"{name}=={pins[name]}", run_md, name)


class CpN2BTestsCanFail(unittest.TestCase):
    def test_the_reference_passes_every_test_and_the_demo_runs(self):
        run = run_tests(PKG)
        self.assertEqual(run.returncode, 0, run.stdout + run.stderr)
        self.assertIn(f"{N_TESTS} pasan, 0 fallan", run.stdout)
        demo = subprocess.run([sys.executable, str(PKG / "demo.py")], capture_output=True, text=True)
        self.assertEqual(demo.returncode, 0, demo.stderr)
        metrics = json.loads(demo.stdout.split("METRICS_JSON: ", 1)[1].splitlines()[0])
        m = metrics["manifest"]
        self.assertEqual((metrics["status"], m["needs_ocr"], m["ready_for_review"], m["approval"]["status"]),
                         ("pass", False, False, "pending_review"))
        self.assertIn("Lima | 40 | 28.0 PEN", demo.stdout)

    def test_the_untouched_starter_fails_every_test(self):
        run = run_tests(PKG, target="learner")
        self.assertNotEqual(run.returncode, 0)
        self.assertIn(f"0 pasan, {N_TESTS} fallan", run.stdout)
        self.assertIn(str(PKG / "STARTER" / "cp_n2_b.py"), run.stdout)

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


class CpN2BExecutionIsMeasured(unittest.TestCase):
    def test_committed_execution_matches_a_real_run(self):
        generator = load(GENERATOR, "enrich_capstone_packages")
        recorded = json.loads((PKG / "execution.json").read_text(encoding="utf-8"))
        measured = generator.execution_record(PKG, "CP-N2-B", recorded["version"])
        for key in ("execution_status", "tests_pass", "demo_exits_zero", "starter_fails", "placeholder_tests"):
            self.assertEqual(recorded.get(key), measured[key], key)
        self.assertEqual((measured["execution_status"], measured["placeholder_tests"]), ("pass", 0))


if __name__ == "__main__":
    unittest.main()
