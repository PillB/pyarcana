"""CP-N2-C follows the S26 You Do contract it closes, and its tests can tell right from wrong.

Proposal 12, item 6, with the proposal 11 design (approved 2026-11-21). Before: the package named
`rpa.run(job) -> RpaAudit` but defined no `rpa` module. demo.py walked fixed stages without reading
data, wrote `approved = True` itself, and its "rollback" restored a dict snapshot. The five package
tests were placeholders, and the docs named a mock email to `manager@example.test` and keyboard
buttons that do not exist. The learner walkthrough recorded it (audit/learner-walkthrough/reading/S26.md).

Now the package starts from the controls the S26 You Do says the capstone reuses: idempotency,
rollback, approval with an actor and logs without PII. It reads ventas.csv and directorio.csv,
validates and sums them, writes the report, reads the human approval from the job, verifies the
recipient against an exact allowlist, keeps the draft in a store under an idempotency key, retries
only transient failures, and compensates a late failure by removing this run's draft and marking the
report superseded. The learner's file is STARTER/rpa.py and the tests check it by default.

This test proves the suite can fail: the untouched starter fails all 15 tests and each mutant of
the reference, one common mistake each, turns at least one red. The package uses only the standard
library.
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
PKG = ROOT / "course-state" / "capstones" / "CP-N2-C"
GENERATOR = ROOT / "scripts" / "enrich_capstone_packages.py"
INTERFACE = "rpa.run(job) -> RpaAudit"
VERSION = "3.0.0"
N_TESTS = 15


def run_tests(package: Path, target: str = "reference") -> subprocess.CompletedProcess:
    env = {**os.environ, "CAPSTONE_TARGET": target}
    return subprocess.run([sys.executable, str(package / "tests" / "test_demo.py")],
                          capture_output=True, text=True, cwd=package, env=env, timeout=300)


@contextlib.contextmanager
def mutant(replacements: list[tuple[str, str]]):
    with tempfile.TemporaryDirectory() as tmp:
        copy = Path(tmp) / "CP-N2-C"
        shutil.copytree(PKG, copy, ignore=shutil.ignore_patterns("__pycache__"))
        path = copy / "reference" / "rpa.py"
        source = path.read_text(encoding="utf-8")
        for old, new in replacements:
            assert source.count(old) == 1, f"mutant text not found exactly once: {old!r}"
            source = source.replace(old, new)
        path.write_text(source, encoding="utf-8")
        yield copy


#: One common mistake each. Several come from the S22 and S26 callouts: a substring allowlist, an
#: approval without an actor or that the script writes itself, `>` at the exact expiry instant, a
#: retry of a permanent failure, a rollback that clears the whole store, an email in the audit.
MUTANTS = {
    "redact_nothing": [('    return EMAIL.sub("[email]", texto)', "    return texto")],
    "logs_not_redacted": [("    logs = [redactar(linea) for linea in c[\"logs\"]]", "    logs = list(c[\"logs\"])")],
    "domain_substring": [('    dominio = email.rsplit("@", 1)[-1] if email.count("@") == 1 else ""\n    if dominio in permitidos and',
                          '    if any(p in email for p in permitidos) and')],
    "inactive_ok": [('if dominio in permitidos and contacto["activo"] == "si":', "if dominio in permitidos:")],
    "unresolved_as_rejected": [('        return {"estado": "unresolved", "email": None}', '        return {"estado": "rejected", "email": None}')],
    "key_32_hex": [('.hexdigest()[:16]', '.hexdigest()[:32]')],
    "key_without_body": [('f"{run_id}|{email}|{body_ver}"', 'f"{run_id}|{email}"')],
    "columns_not_checked": [("        if lector.fieldnames != columnas:", "        if False:")],
    "bad_rows_dropped": [('            rechazadas.append({"fila": i, "motivo": "monto no numérico"})\n', "")],
    "row_numbers_from_1": [("enumerate(filas, start=2)", "enumerate(filas, start=1)")],
    "empty_month_ok": [('        if not f["mes"].strip():', "        if False:")],
    "unsorted_regions": [("{r: round(totales[r], 2) for r in sorted(totales)}", "{r: round(totales[r], 2) for r in totales}")],
    "resumen_min": [("    region = max(analisis, key=analisis.get)", "    region = min(analisis, key=analisis.get)")],
    "approval_actor_unchecked": [('    if not str(aprobacion.get("actor", "")).strip():\n        return "invalida"\n', "")],
    "expiry_exclusive": [('if datetime.fromisoformat(ahora) >= datetime.fromisoformat(aprobacion["expires_at"]):',
                          'if datetime.fromisoformat(ahora) > datetime.fromisoformat(aprobacion["expires_at"]):')],
    "expiry_unchecked": [('    if datetime.fromisoformat(ahora) >= datetime.fromisoformat(aprobacion["expires_at"]):\n        return "vencida"\n', "")],
    "self_approval": [('    estado = aprobacion_vigente(aprobacion, c["job"]["ahora"])', '    estado = "vigente"\n    aprobacion = aprobacion or {"actor": "sistema", "expires_at": ""}')],
    "approval_skips_block": [('            despues = "skipped" if estado == "failed" else "blocked"', '            despues = "skipped" if estado == "failed" else "pending"')],
    "draft_without_verification": [('        if dest["estado"] != "verified":', '        if dest["estado"] == "unresolved":')],
    "no_idempotency": [("    if key in store:", "    if False:")],
    "draft_sent": [('"status": "draft", "sent": False}', '"status": "draft", "sent": True}')],
    "retry_permanent": [('        if tipo == "transitoria" and intento < MAX_INTENTOS - 1:', "        if intento < MAX_INTENTOS - 1:")],
    "no_retry": [('        if tipo == "transitoria" and intento < MAX_INTENTOS - 1:', "        if False:")],
    "retry_four_times": [("MAX_INTENTOS = 3", "MAX_INTENTOS = 4")],
    "no_skipped": [("            for otro in STEPS[i + 1:]:\n                c[\"states\"][otro] = despues\n", "")],
    "no_rollback": [('    if "failed" in c["states"].values() and c["reporte"] is not None:', "    if False:")],
    "rollback_deletes_report": [('    c["reporte"]["status"] = "superseded"', '    c["reporte"] = {"body": "", "status": "superseded"}')],
    "rollback_pops_old_drafts": [('    for key in c["creados"]:\n        c["store"].pop(key)', '    c["store"].clear()')],
    "rollback_keeps_draft": [('    for key in c["creados"]:\n        c["store"].pop(key)\n    c["draft"] = None\n', "")],
    "email_in_audit": [('        c["audit"].append({"accion": "create", "paso": "draft_email", "actor": "sistema"})',
                        '        c["audit"].append({"accion": "create", "paso": "draft_email", "actor": "sistema", "to": email})')],
    "approve_actor_lost": [('c["audit"].append({"accion": "approve", "paso": "approve", "actor": aprobacion["actor"]})',
                            'c["audit"].append({"accion": "approve", "paso": "approve", "actor": "sistema"})')],
    "sends_mail": [("import csv\n", "import csv\nimport smtplib  # noqa: F401\n")],
    "body_without_rejected": [('    lineas += [resumen, f"Filas rechazadas: {n_rechazadas}."]', "    lineas += [resumen]")],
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


def reference_audit(**extra) -> dict:
    ref = load(PKG / "reference" / "rpa.py", "rpa_ref_run")
    gen = load(PKG / "data" / "generate.py", "cp_n2_c_gen_run")
    job = {"run_id": gen.RUN_ID, "data_dir": PKG / "data", "destinatario": "C001",
           "permitidos": list(gen.PERMITIDOS), "ahora": gen.AHORA, "aprobacion": dict(gen.APROBACION)}
    job.update(extra)
    return ref.run(job)


class CpN2CFollowsTheS26Contract(unittest.TestCase):
    def test_every_learner_facing_check_says_what_failed(self):
        """A bare assert prints an empty AssertionError, and the learner cannot tell which check
        failed or what came out (AGENTS.md, Fail loudly)."""
        tree = ast.parse((PKG / "tests" / "test_demo.py").read_text(encoding="utf-8"))
        bare = [n.lineno for n in ast.walk(tree) if isinstance(n, ast.Assert) and n.msg is None]
        self.assertEqual(bare, [], "asserts without a message in CP-N2-C/tests/test_demo.py")

    def test_no_placeholder_or_old_claim_remains(self):
        self.assertNotIn("assert True", (PKG / "tests" / "test_demo.py").read_text(encoding="utf-8"))
        for doc in ("BRIEF.md", "RUN.md", "YOUDO.md", "WEDO.md", "IDO.md", "ACCESSIBILITY.md",
                    "PRIVACY.md", "SECURITY.md", "FINAL_INTERFACE.md", "system_or_data_card.md"):
            text = (PKG / doc).read_text(encoding="utf-8")
            for old in ("excel path", "Excel", "rollback_available", "manager@example.test",
                        "example.test", "Python 3.10", "Los botones de aprobación", "pipeline_status",
                        "modo de prueba"):
                self.assertNotIn(old, text, f"{doc}: {old}")

    def test_the_brief_names_the_sections_by_their_titles(self):
        brief = " ".join((PKG / "BRIEF.md").read_text(encoding="utf-8").split())  # lines wrap
        for sid, slug in (("S22", "s22-rapidfuzz-entity"), ("S23", "s23-computer-vision"),
                          ("S24", "s24-rpa-advanced"), ("S25", "s25-streamlit-dashboards"),
                          ("S26", "s26-integrator-phase1")):
            text = (ROOT / "src/lib/course/sections" / f"{slug}.ts").read_text(encoding="utf-8")
            title = text.split('title: "', 1)[1].split('"', 1)[0]
            self.assertIn(f"{sid} ({title})", brief, f"{sid} is not named by its title {title!r}")

    def test_one_schema_across_brief_data_and_reference(self):
        brief = (PKG / "BRIEF.md").read_text(encoding="utf-8")
        ref = load(PKG / "reference" / "rpa.py", "rpa_ref_schema")
        for name, columns in (("ventas.csv", ref.VENTAS_COLUMNAS), ("directorio.csv", ref.DIRECTORIO_COLUMNAS)):
            self.assertIn(f"`{','.join(columns)}`", brief, name)
            header = (PKG / "data" / name).read_text(encoding="utf-8").splitlines()[0]
            self.assertEqual(header.split(","), list(columns), name)

    def test_the_s26_you_do_is_the_contract(self):
        """The interface, the seven steps and the four reused controls come from the S26 You Do."""
        s26 = (ROOT / "src/lib/course/sections/s26-integrator-phase1.ts").read_text(encoding="utf-8")
        you_do = s26.split("youDo: {", 1)[1]
        self.assertIn(f"`{INTERFACE}`", you_do)
        ref = load(PKG / "reference" / "rpa.py", "rpa_ref_steps")
        self.assertIn("→".join(ref.STEPS), you_do, "the S26 You Do names other steps")
        for control in ("idempotencia", "rollback", "aprobación con actor", "logs sin PII"):
            self.assertIn(control, you_do, control)
        audit = reference_audit()
        self.assertEqual(audit["audit_trail"][0], {"accion": "approve", "paso": "approve", "actor": "revisora-01"})
        self.assertTrue(audit["logs_redacted"])
        self.assertFalse(audit["draft"]["sent"])

    def test_the_interface_documents_every_audit_key(self):
        audit = reference_audit()
        for doc in ("FINAL_INTERFACE.md", "BRIEF.md"):
            text = (PKG / doc).read_text(encoding="utf-8")
            for key in audit:
                self.assertIn(f"`{key}`", text, f"{doc} does not document {key}")

    def test_the_brief_example_is_what_the_reference_computes(self):
        """The report block and the hand-worked totals in BRIEF.md match the reference."""
        audit = reference_audit()
        brief = (PKG / "BRIEF.md").read_text(encoding="utf-8")
        block = brief.split("   ```\n", 2)[1]
        self.assertEqual("\n".join(line[3:] for line in block.splitlines()), audit["reporte"]["body"])
        for region, total in audit["analisis"].items():
            self.assertIn(f"{region}: {total:.2f} PEN", brief, region)
        self.assertIn(f"`ingest: 9 filas leídas`", brief)
        self.assertEqual(audit["logs"][0], "ingest: 9 filas leídas")

    def test_the_starter_declares_every_function_the_tests_call(self):
        starter = (PKG / "STARTER" / "rpa.py").read_text(encoding="utf-8")
        tests = (PKG / "tests" / "test_demo.py").read_text(encoding="utf-8")
        for name in set(re.findall(r"impl\.([a-zA-Z_0-9]+)", tests)):
            self.assertRegex(starter, rf"(?m)^(def {name}\(|{name} = )", f"starter lacks {name}")

    def test_the_old_starter_file_points_to_rpa(self):
        """STARTER/cp_n2_c.py is kept (zero deletion budget) and must not hold a second solution."""
        tree = ast.parse((PKG / "STARTER" / "cp_n2_c.py").read_text(encoding="utf-8"))
        self.assertFalse([n for n in tree.body if isinstance(n, (ast.FunctionDef, ast.ClassDef))])
        self.assertTrue(any(isinstance(n, ast.ImportFrom) and n.module == "rpa" for n in tree.body))


class CpN2CCopiesAgree(unittest.TestCase):
    def test_every_copy_names_the_same_interface_and_version(self):
        catalog = (ROOT / "src/lib/capstones/catalog.ts").read_text(encoding="utf-8")
        self.assertIn(f"mk('CP-N2-C','{VERSION}',", catalog)
        self.assertIn(f"'{INTERFACE}'", catalog)
        contract = json.loads((ROOT / "capstone_validation/capstones/CP-N2-C.json").read_text(encoding="utf-8"))
        self.assertEqual((contract["version"], contract["finalIntegrationInterface"]), (VERSION, INTERFACE))
        final = json.loads((ROOT / "capstone_validation/architecture/final_integration_contracts.json")
                           .read_text(encoding="utf-8"))
        entry = next(c for c in final["contracts"] if c["capstoneId"] == "CP-N2-C")
        self.assertEqual((entry["version"], entry["interface"]), (VERSION, INTERFACE))
        self.assertEqual(entry["criticalFailures"], contract["criticalFailures"])
        rubric = json.loads((PKG / "RUBRIC.json").read_text(encoding="utf-8"))
        self.assertEqual(rubric["critical_failures"], contract["criticalFailures"])
        for name in ("BRIEF.md", "FINAL_INTERFACE.md"):
            self.assertIn(VERSION, (PKG / name).read_text(encoding="utf-8"), name)
        self.assertIn(f"`{INTERFACE}`", (PKG / "FINAL_INTERFACE.md").read_text(encoding="utf-8"))

    def test_the_public_copies_are_the_package_files(self):
        for public, package in (("CP-N2-C_BRIEF.md", "BRIEF.md"), ("CP-N2-C_RUBRIC.json", "RUBRIC.json")):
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

    def test_the_package_needs_only_the_standard_library(self):
        """RUN.md promises no installs: every import in the reference and the demo is stdlib."""
        local = {"generate", "rpa", "_select"}
        for path in (PKG / "reference" / "rpa.py", PKG / "demo.py", PKG / "tests" / "test_demo.py"):
            tree = ast.parse(path.read_text(encoding="utf-8"))
            for node in ast.walk(tree):
                names = ([a.name for a in node.names] if isinstance(node, ast.Import)
                         else [node.module] if isinstance(node, ast.ImportFrom) and node.module else [])
                for name in names:
                    top = name.split(".")[0]
                    if top in local or top == "__future__":
                        continue
                    self.assertIn(top, sys.stdlib_module_names, f"{path.name} imports {name}")


class CpN2CTestsCanFail(unittest.TestCase):
    def test_the_reference_passes_every_test_and_the_demo_runs(self):
        run = run_tests(PKG)
        self.assertEqual(run.returncode, 0, run.stdout + run.stderr)
        self.assertIn(f"{N_TESTS} pasan, 0 fallan", run.stdout)
        demo = subprocess.run([sys.executable, str(PKG / "demo.py")], capture_output=True, text=True)
        self.assertEqual(demo.returncode, 0, demo.stderr)
        metrics = json.loads(demo.stdout.split("METRICS_JSON: ", 1)[1].splitlines()[0])
        self.assertEqual((metrics["status"], metrics["ok"]["draft"]["sent"], metrics["sin_aprobacion"]["draft"],
                          metrics["falla_draft_email"]["rollback"]["report_status"]),
                         ("pass", False, None, "superseded"))
        self.assertNotIn("@", demo.stdout.split('"draft"', 1)[0])
        self.assertIn("Lima: 2330.50 PEN", demo.stdout)

    def test_the_untouched_starter_fails_every_test(self):
        run = run_tests(PKG, target="learner")
        self.assertNotEqual(run.returncode, 0)
        self.assertIn(f"0 pasan, {N_TESTS} fallan", run.stdout)
        self.assertIn(str(PKG / "STARTER" / "rpa.py"), run.stdout)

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


class CpN2CExecutionIsMeasured(unittest.TestCase):
    def test_committed_execution_matches_a_real_run(self):
        generator = load(GENERATOR, "enrich_capstone_packages")
        recorded = json.loads((PKG / "execution.json").read_text(encoding="utf-8"))
        measured = generator.execution_record(PKG, "CP-N2-C", recorded["version"])
        for key in ("execution_status", "tests_pass", "demo_exits_zero", "starter_fails", "placeholder_tests"):
            self.assertEqual(recorded.get(key), measured[key], key)
        self.assertEqual((measured["execution_status"], measured["placeholder_tests"]), ("pass", 0))


if __name__ == "__main__":
    unittest.main()
