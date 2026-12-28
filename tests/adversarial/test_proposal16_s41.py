'''Proposal 16, S41 (FastAPI and HTTP contracts): the findings of the review.

S41 models an HTTP contract with the standard library: status codes, idempotency keys, keyset cursors,
injected stores, validation, work boundaries, timeouts, test levels, quotas and logs. The file name and the
bank slug (`llm-finetuning`) are historical. The review found four shapes.

First, reference solutions that rejected the right answer or approved the wrong one (P1): a retry got
CONTINUE and a record without a version got REPLAY_STORED_RESPONSE; a valid input was never a PASS; CPU work
sent to another process failed the event loop audit; the per-request `finally` emptied the whole pool.

Second, code that contradicted its own prose: 405 for a path that does not exist, 200 for a create in T2-B
after T1-A asks for 201, a "keyset" cursor that searched a position and lost the rest of the list when its row
was deleted, a boundary table that sent durable work to `sync`.

Third, one adverse record per exercise that broke every rule at once, so a check of any single rule passed,
and E1 starters that ended in one PASS line.

Fourth, the You Do: a client could set its own `job_id` and `status`, and the context promised a quota and a
timeout that nothing checked. The exam bank had every key in the second place, the longest option in nearly
every item, and one-line explanations.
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
SECTION = ROOT / "src" / "lib" / "course" / "sections" / "s41-llm-finetuning.ts"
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
const section = mod.section41 ?? mod.default?.section41;
if (!section) throw new Error('section41 not found in ' + Object.keys(mod).join(','));
console.log(JSON.stringify(section));
"""


@lru_cache(maxsize=None)
def s41() -> dict:
    script = DUMP.format(path=str(SECTION))
    done = subprocess.run(["node", "--import", "tsx", "--input-type=module", "-e", script],
                          cwd=ROOT, capture_output=True, text=True, timeout=300)
    if done.returncode != 0:
        raise RuntimeError("could not read S41 through tsx: " + done.stderr[-800:])
    return json.loads(done.stdout)


def block(subtopic: str) -> dict:
    hits = [b for b in s41()["theory"] if b.get("subtopicId") == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one theory block {subtopic!r}, found {len(hits)}")
    return hits[0]


def prose(subtopic: str) -> str:
    b = block(subtopic)
    return " ".join(b["paragraphs"]) + " " + b.get("callout", {}).get("content", "")


def demo(subtopic: str) -> dict:
    hits = [d for d in s41()["iDo"]["steps"] if d["subtopicId"] == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one demo for {subtopic!r}, found {len(hits)}")
    return hits[0]


def exercise(ex_id: str) -> dict:
    hits = [e for e in s41()["weDo"]["steps"] if e.get("id") == ex_id]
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
    out = [(b.get("subtopicId") or b["heading"], b["code"]["code"]) for b in s41()["theory"] if b.get("code")]
    out += [(d["demoId"], d["code"]["code"]) for d in s41()["iDo"]["steps"]]
    out += [(e["id"], e["solutionCode"]["code"]) for e in s41()["weDo"]["steps"]]
    out.append(("youDo", s41()["youDo"]["starterCode"]))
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
LITERAL_FLAG = re.compile(r'"[a-z_]+",\s*(True|False)\s*\)')


class EveryPinRuns(unittest.TestCase):
    @needs_content_py
    def test_theory_and_demo_code_prints_its_pinned_output(self) -> None:
        snippets = [(b.get("subtopicId") or b["heading"], b["code"]) for b in s41()["theory"]
                    if b.get("code", {}).get("output")]
        snippets += [(d["demoId"], d["code"]) for d in s41()["iDo"]["steps"]]
        # A floor, not a ceiling: it catches a lost example without blocking an added one.
        self.assertGreaterEqual(len(snippets), 17, f"a theory or demo example was lost: {[n for n, _ in snippets]}")
        for name, code in snippets:
            with self.subTest(name):
                self.assertEqual(stdout_of(code["code"]), code["output"].rstrip("\n"),
                                 f"{name} no longer prints its pin; run the code and paste what it prints")

    @needs_content_py
    def test_every_solution_hits_its_pin_and_no_starter_does(self) -> None:
        for e in s41()["weDo"]["steps"]:
            with self.subTest(e["id"]):
                pin = e["solutionCode"]["output"].rstrip("\n")
                self.assertEqual(stdout_of(e["solutionCode"]["code"]), pin, f"{e['id']} solution misses its pin")
                done = run_py(e["starterCode"]["code"])
                self.assertEqual(done.returncode, 0, f"{e['id']} starter must run so the learner can compare: {done.stderr[-300:]}")
                self.assertNotEqual(done.stdout.rstrip("\n"), pin, f"{e['id']}: the starter already prints the expected output")

    def test_starter_and_solution_share_the_cases(self) -> None:
        """A solution that changes the fixture hides the branch it repairs (S38-T2-B-E3)."""
        for e in s41()["weDo"]["steps"]:
            with self.subTest(e["id"]):
                start = e["starterCode"]["code"].rsplit("\n\n", 1)[-1]
                self.assertTrue(e["solutionCode"]["code"].endswith(start), "starter and solution must print the same calls")

    def test_no_shown_code_prints_a_literal_flag(self) -> None:
        for name, code in shown_code():
            with self.subTest(name):
                printed = "\n".join(line for line in code.splitlines() if "print(" in line)
                self.assertNotRegex(printed, LITERAL_FLAG, f"{name} prints a literal True/False as if it were a check")
        # Negative control: the line this section used to print matches the pattern.
        self.assertRegex('print("jobs", len(mem), "domain_imports_http", False)', LITERAL_FLAG,
                         "the pattern no longer catches the shape it guards")


class WarningsRun(unittest.TestCase):
    """B8: each technique block shows the mistake and its fix, and both outputs are pinned."""

    TECHNIQUES = ("S41-T1-A", "S41-T1-B", "S41-T2-A", "S41-T2-B", "S41-T3-A", "S41-T3-B", "S41-T4-A", "S41-T4-B")

    def test_every_block_labels_and_prints_both_halves(self) -> None:
        for sub in self.TECHNIQUES:
            code = block(sub)["code"]
            with self.subTest(sub):
                self.assertIn("# Error", code["code"], f"{sub} warns without showing the mistake")
                self.assertIn("# Corrección", code["code"], f"{sub} shows no fix")
                self.assertRegex(code["output"], r"(?m)^error:", f"{sub}: the mistake must print its effect")
                self.assertRegex(code["output"], r"(?m)^correccion:", f"{sub}: the fix must print")

    @needs_content_py
    def test_an_unknown_path_is_404_and_a_wrong_method_405(self) -> None:
        code = block("S41-T1-A")["code"]
        self.assertIn("GET /v1/createJob 404", code["output"], "a path that does not exist is 404, not 405")
        self.assertIn("DELETE /v1/jobs 405", code["output"], "a known path that refuses the method is 405")
        merged = mutated(code["code"], ("return 404  # la ruta no existe", "return 405"))
        self.assertIn("GET /v1/createJob 405", stdout_of(merged), "the old rule must be visible in the output")

    @needs_content_py
    def test_the_cursor_is_a_value_and_not_a_position(self) -> None:
        d = demo("S41-T1-B")["code"]
        self.assertIn("{'data': ['job-002', 'job-001'], 'next': None}", d["output"], "the page after a deleted cursor row")
        # The old page_keyset looked for the row and returned an empty page when it was gone.
        by_position = mutated(d["code"], ("quedan = [i for i in sorted(ids, reverse=True) if not antes_de or i < antes_de]",
                                          "orden = sorted(ids, reverse=True)\n    quedan = orden if not antes_de else "
                                          "orden[orden.index(antes_de) + 1:] if antes_de in orden else []"))
        self.assertIn("{'data': [], 'next': None}", stdout_of(by_position), "the old cursor loses the rest of the list")

    @needs_content_py
    def test_the_race_needs_an_atomic_insert(self) -> None:
        d = demo("S41-T1-B")["code"]
        self.assertIn("consultar y luego escribir 2", d["output"], "check-then-write creates two jobs")
        no_unique = mutated(d["code"], (", PRIMARY KEY (cliente, clave)", ""))
        self.assertIn("insertar con clave única created created", stdout_of(no_unique), "without the constraint the retry creates")

    @needs_content_py
    def test_the_connection_comes_back_after_a_timeout(self) -> None:
        code = block("S41-T3-B")["code"]
        self.assertIn("error: 504 conexiones libres 0", code["output"], "the mistake empties the pool")
        self.assertIn("siguiente petición 200", code["output"], "the next request finds a connection")

    @needs_content_py
    def test_blocking_work_stops_the_other_request(self) -> None:
        out = block("S41-T3-A")["code"]["output"]
        self.assertIn("error: ['A1', 'A2', 'B1', 'B2']", out, "without await B waits for A")
        self.assertIn("correccion: ['A1', 'B1', 'A2', 'B2']", out, "with await they alternate")
        self.assertIn("durable background", out, "the old table sent durable work to sync")

    @needs_content_py
    def test_each_seeded_fault_shows_in_its_own_level(self) -> None:
        rows = [line.split() for line in demo("S41-T4-A")["code"]["output"].splitlines()[1:]]
        want = {"ninguno": [], "domain": ["unit"], "http": ["contract"], "adapter": ["integration"]}
        got = {name: [lv for lv, ok in zip(("unit", "contract", "integration"), flags) if ok == "False"]
               for name, *flags in rows}
        self.assertEqual(got, want, "the table must come from tests that ran, one red level per fault")


class TheTextAgreesWithTheCode(unittest.TestCase):
    def text(self) -> str:
        return " ".join(learner_strings({k: v for k, v in s41().items() if k != "resources"}))

    def test_a_create_is_201_everywhere(self) -> None:
        for name, code in shown_code():
            # T3-B reads a job, and the You Do starter plants the 200 the learner repairs.
            if name.startswith("S41-T2"):
                with self.subTest(name):
                    self.assertNotRegex(code, r"return 200\b", f"{name}: a create that answers 200")
        self.assertIn("(201, {'job_id': 'job-1'", demo("S41-T2-B")["code"]["output"], "T2-B creates, so it answers 201")

    def test_201_and_202_are_told_apart(self) -> None:
        self.assertIn("**202 Accepted** encaja cuando el servicio solo aceptó el pedido", prose("S41-T1-A"),
                      "the figure said 202 for the job that T1-A creates with 201")
        figures = (ROOT / "src/components/course/figures/data/misc.ts").read_text(encoding="utf-8")
        fig = figures[figures.index("'S41-status-codes'"):figures.index("'S42-additive-evolution'")]
        self.assertNotIn("202 + id", fig, "the figure contradicts the 201 of the lesson")
        for code in ("201 + Location", "422", "404", "409"):
            self.assertIn(code, fig, f"the figure draws the codes S41 teaches: {code}")

    def test_the_job_id_has_one_name(self) -> None:
        for name, code in shown_code():
            with self.subTest(name):
                # T4-B shows the rename on purpose, inside its # Error half.
                clean = code.replace('leer_v1({"id": "job-1"', "")
                self.assertNotRegex(clean, r'"id":', f"{name} calls job_id by another name, the change T4-B forbids")

    def test_problem_details_uses_title_as_text(self) -> None:
        """RFC 9457: `title` is a human-readable summary and `type` is the identifier a program reads."""
        self.assertNotIn('"title": "UPSTREAM_TIMEOUT"', json.dumps(s41(), ensure_ascii=False).replace('\\"', '"'),
                         "a machine code sat in title")
        self.assertIn("Un programa debe decidir por `type`", prose("S41-T3-B"), "say which member is the identifier")
        self.assertIn("RFC 9457 permite añadir campos propios", prose("S41-T3-B"), "trace_id is an extension member")

    def test_logs_use_the_same_allow_list_rule_as_responses(self) -> None:
        self.assertIn("error: traza ['correo'", block("S41-T4-B")["code"]["output"], "a deny-list lets `correo` through")
        self.assertNotIn("dni", self.text().lower(), "D2: S41 names no national identifier")

    def test_the_capstone_comes_with_its_name_and_no_house_words(self) -> None:
        for text in learner_strings(s41()):
            if "CP-N4-A" in text:
                self.assertIn("«Plataforma de Servicio Python Gobernada»", text, f"a bare id: {text[:80]!r}")
        for word in ("control plane", "breach", "side effect", "workbench", "solutionCode", "debe devolver el PASS del contrato"):
            self.assertNotIn(word, self.text(), f"{word!r} came back in learner prose")

    def test_no_sentence_is_over_32_words(self) -> None:
        for text in learner_strings({k: v for k, v in s41().items() if k != "resources"}):
            for sentence in re.split(r"(?<=[.!?])[*»”)]*\s+|\n", text):
                with self.subTest(sentence[:40]):
                    self.assertLessEqual(len(sentence.split()), 32, f"split it (D1): {sentence!r}")


HOLES = 'record.get(k) in (None, "")'
FALSY = "not record.get(k)"
KEYS = "k not in record"
EXPECTED = 'record["status"] == esperado(record)'

#: (exercise, old, new): a plausible wrong answer planted in the solution; the pin must catch it.
MUTATIONS = [
    ("S41-T1-A-E1", 'return 201 if method == "POST" else 200', "return 200"),
    ("S41-T1-A-E1", "    if resource not in RUTAS:\n        return 404\n    if method not in RUTAS[resource]:",
     "    if resource not in RUTAS or method not in RUTAS[resource]:"),
    ("S41-T1-A-E1", "[resource]:\n        return 405\n", "[resource]:\n        return 404\n"),
    ("S41-T1-A-E2", HOLES, KEYS),
    ("S41-T1-A-E2", HOLES, FALSY),
    ("S41-T1-A-E2", EXPECTED, 'record["status"] == 201'),
    ("S41-T1-A-E2", EXPECTED, 'record["status"] != 200'),
    ("S41-T1-A-E2", EXPECTED, 'record["status"] in (201, 404)'),
    ("S41-T1-A-E3", 'record["resource"].split("/")[2] not in RECURSOS', '"jobs" not in record["resource"]'),
    ("S41-T1-A-E3", HOLES, KEYS),
    ("S41-T1-A-E3", EXPECTED, 'record["status"] in (200, 201)'),
    ("S41-T1-B-E1", "indice = (cliente, clave)", "indice = clave"),
    ("S41-T1-B-E1", 'return "replay" if store[indice] == body else "conflict"', 'return "replay"'),
    ("S41-T1-B-E1", "store[indice] == body", "str(store[indice]) == str(body)"),
    ("S41-T1-B-E2", 'record["effects"] > 1 or ', ""),
    ("S41-T1-B-E2", ' or (mismo_cuerpo and record["label"] != "replay")', ""),
    ("S41-T1-B-E2", ' and record["label"] != "conflict"', ""),
    ("S41-T1-B-E2", '    if not record["cursor"].startswith("job-"):\n        return "USE_KEYSET_CURSOR"\n', ""),
    ("S41-T1-B-E3", 'if previa is None:\n        return "CONTINUE"', 'if previa is None:\n        return "REPLAY_STORED_RESPONSE"'),
    ("S41-T1-B-E3", 'record["client"], ', '"cli-a", '),
    ("S41-T1-B-E3", 'record["operation"], ', '"POST /v1/jobs", '),
    ("S41-T2-A-E1", "return create_job(get_store(), body)", "return create_job(GLOBAL, body)"),
    ("S41-T2-A-E1", '{**body, "job_id": f"job-{len(store) + 1}"}', '{"job_id": f"job-{len(store) + 1}", **body}'),
    ("S41-T2-A-E2", 'record["handler_lines"] > 5', 'record["handler_lines"] >= 5'),
    ("S41-T2-A-E2", ' or not record["domain_called"]', ""),
    ("S41-T2-A-E2", 'not record["dependency_injectable"] or ', ""),
    ("S41-T2-A-E2", ' or record["domain_imports_http"]', ""),
    ("S41-T2-A-E2", HOLES, FALSY),
    ("S41-T2-A-E3", HOLES, KEYS),
    ("S41-T2-A-E3", ' or record["domain_imports_http"]', ""),
    ("S41-T2-A-E3", 'not record["dependency_injectable"] or ', ""),
    ("S41-T2-A-E3", ' or not record["domain_called"]', ""),
    ("S41-T2-B-E1", 'body.get("priority") not in PRIORIDADES', '"priority" not in body'),
    ("S41-T2-B-E1", 'if body.get("name") else', 'if "name" in body else'),
    ("S41-T2-B-E1", "{campo: job[campo] for campo in PUBLICOS}", "job"),
    ("S41-T2-B-E2", 'esperado = 201 if record["input_valid"] else 422', "esperado = 422"),
    ("S41-T2-B-E2", 'record["status"] != esperado or ', ""),
    ("S41-T2-B-E2", ' or not INTERNOS.isdisjoint(record["response_fields"])', ""),
    ("S41-T2-B-E2", HOLES, FALSY),
    ("S41-T2-B-E3", "campos is None or ", "campos and "),
    ("S41-T2-B-E3", 'record["openapi_matches"] is not True', 'record["openapi_matches"] is False'),
    ("S41-T2-B-E3", 'record["status"] != esperado or ', ""),
    ("S41-T3-A-E1", '{"cpu_heavy", "durable"}', '{"cpu_heavy"}'),
    ("S41-T3-A-E1", 'if boundary == "background":', 'if boundary != "sync":'),
    ("S41-T3-A-E1", '    return "sync"\n', '    return "async"\n'),
    ("S41-T3-A-E2", 'record["uses_await"] if record["work_kind"] == "io" else record["cpu_offloaded"]', 'record["uses_await"]'),
    ("S41-T3-A-E2", 'record["uses_await"] if record["work_kind"] == "io" else record["cpu_offloaded"]', 'record["cpu_offloaded"]'),
    ("S41-T3-A-E2", 'record["uses_await"] if record["work_kind"] == "io" else record["cpu_offloaded"]',
     'record["uses_await"] or record["cpu_offloaded"]'),
    ("S41-T3-A-E2", HOLES, FALSY),
    ("S41-T3-A-E3", 'record["work_kind"] == "cpu" and ', ""),
    ("S41-T3-A-E3", 'record.get("durable_job") is not True', 'record.get("durable_job") is False'),
    ("S41-T3-A-E3", 'record.get("durable_job") is not True', 'record.get("durable_job") is None'),
    ("S41-T3-B-E1", 'en_uso.remove("mia")', "en_uso.clear()"),
    ("S41-T3-B-E1", "elapsed_ms > limit_ms", "elapsed_ms >= limit_ms"),
    ("S41-T3-B-E1", '                "trace_id": "tr-are-041",\n', ""),
    ("S41-T3-B-E2", '< record["client_timeout_ms"]', '<= record["client_timeout_ms"]'),
    ("S41-T3-B-E2", 'record["db_budget_ms"] < ', ""),
    ("S41-T3-B-E2", '    if not record["resource_closed"]:\n        return "CANCEL_AND_CLOSE"\n', ""),
    ("S41-T3-B-E2", HOLES, FALSY),
    ("S41-T3-B-E3", "is not True", "is False"),
    ("S41-T3-B-E3", '< record["client_timeout_ms"]', '< 10_000'),
    ("S41-T4-A-E1", '    create_job(store, "k1")\n    create_job(store, "k1")\n', '    create_job(store, "k1")\n'),
    ("S41-T4-A-E1", "status == 201 and ", ""),
    ("S41-T4-A-E1", ' and {"job_id", "status"} <= job.keys()', ""),
    ("S41-T4-A-E2", 'record["counts"].get(n, 0) > 0', 'n in record["counts"]'),
    ("S41-T4-A-E2", '(None, "", {})', '(None, "")'),
    ("S41-T4-A-E2", 'record["detected_by"] == ESPERADO', 'all(record["detected_by"].values())'),
    ("S41-T4-A-E2", 'record["detected_by"] == ESPERADO', 'record["detected_by"].keys() == ESPERADO.keys()'),
    ("S41-T4-A-E3", "unit >= contract >= integration > 0", "min(unit, contract, integration) > 0"),
    ("S41-T4-A-E3", "unit >= contract >= integration > 0", "unit > contract > integration > 0"),
    ("S41-T4-A-E3", "unit >= contract >= integration > 0", "unit >= contract >= integration"),
    ("S41-T4-B-E1", "used > limit", "used >= limit"),
    ("S41-T4-B-E1", "{campo: event[campo] for campo in PERMITIDOS if campo in event}",
     '{k: v for k, v in event.items() if k != "email"}'),
    ("S41-T4-B-E1", '"headers": {"Retry-After": "1"}', '"remaining": limit - used'),
    ("S41-T4-B-E2", 'record["used"] > record["limit"]', 'record["used"] >= record["limit"]'),
    ("S41-T4-B-E2", ' or record["pii_in_log"]', ""),
    ("S41-T4-B-E2", 'record["status"] != esperado or ', ""),
    ("S41-T4-B-E2", 'record["status"] != esperado', 'record["used"] > record["limit"]'),
    ("S41-T4-B-E3", 'record["pii_in_log"] is not False', 'record["pii_in_log"]'),
    ("S41-T4-B-E3", 'record["old_consumer_passes"] is not True', 'record["old_consumer_passes"] is False'),
    ("S41-T4-B-E3", 'record["status"] != esperado or ', ""),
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

    def test_no_single_verdict_passes(self) -> None:
        """Each E2 and E3 needs at least three different answers; each E1 prints more than one line."""
        for e in s41()["weDo"]["steps"]:
            lines = e["solutionCode"]["output"].splitlines()
            with self.subTest(e["id"]):
                self.assertGreaterEqual(len(lines), 3, "one PASS line accepts any body that does not raise")
                if not e["id"].endswith("E1"):
                    self.assertGreaterEqual(len({line.split()[1] for line in lines}), 3, "a constant answer hides here")

    def test_the_reference_no_longer_rejects_the_right_design(self) -> None:
        for ex_id, line in (("S41-T1-B-E3", "reintento REPLAY_STORED_RESPONSE"), ("S41-T2-B-E2", "create_correcto PASS"),
                            ("S41-T3-A-E2", "score_en_otro_proceso PASS"), ("S41-T1-A-E2", "ausente_404 PASS"),
                            ("S41-T4-B-E2", "exceso_con_429 PASS")):
            with self.subTest(ex_id):
                self.assertIn(line, exercise(ex_id)["solutionCode"]["output"], "the old reference called this a failure")

    @needs_content_py
    def test_the_planted_mistakes_passed_the_old_fixtures(self) -> None:
        """Negative control: on the records before this round, the same mistakes went unseen."""
        old_cases = [
            # 73 and 110 against 100: `>` and `>=` agree
            ("print([u > 100 for u in (73, 110)] == [u >= 100 for u in (73, 110)])", "True"),
            # the only bad cascade broke both halves, so comparing the ends was enough
            ("casos = [(900, 700, 450), (500, 700, 900)]\n"
             "print([d < s < c for c, s, d in casos] == [d < c for c, s, d in casos])", "True"),
            # one bad handler broke four signals at once
            ("casos = [(4, True, False), (38, False, True)]\n"
             "print([n <= 5 and di and not h for n, di, h in casos] == [n <= 20 for n, _, _ in casos])", "True"),
            # an allowed 201 and a refused 200: comparing the number alone was enough
            ("print([s == 201 for s in (201, 200)])", "[True, False]"),
        ]
        for code, pin in old_cases:
            with self.subTest(code[:40]):
                self.assertEqual(stdout_of(code), pin, "the old fixture no longer hides the mistake; recheck the control")


#: A reference solution of the You Do, one edit per part of the starter.
REFERENCE = [
    ('    return []\n',
     '    malos = [] if body.get("name") else ["name"]\n    if body.get("priority") not in PRIORIDADES:\n        malos.append("priority")\n    return malos\n'),
    ('    return job\n\n\ndef post_job',
     '    return {campo: job[campo] for campo in PUBLICOS if campo in job}\n\n\ndef post_job'),
    ('    job = {"job_id": f"job-{len(servicio[\'jobs\']) + 1:03d}", "status": "queued", "internal_key": "k-7", **body}\n',
     '    if usadas > LIMITE:\n        return 429, {"Retry-After": "1"}, problema(429, "rate-limited", trace_id)\n    malos = campos_invalidos(body)\n    if malos:\n        return 422, {}, problema(422, "validation-error", trace_id, fields=malos)\n    indice = (cliente, "POST /v1/jobs", clave)\n    huella = json.dumps(body, sort_keys=True)\n    if indice in servicio["claves"]:\n        guardada, respuesta = servicio["claves"][indice]\n        if guardada == huella:\n            return respuesta\n        return 409, {}, problema(409, "idempotency-conflict", trace_id)\n    if tarda_ms > PRESUPUESTO_MS:\n        return 504, {}, problema(504, "upstream-timeout", trace_id)\n    job = {**body, "job_id": f"job-{len(servicio[\'jobs\']) + 1:03d}", "status": "queued", "internal_key": "k-7"}\n'),
    ('    servicio["log"].append({"trace_id": trace_id, **body})\n    return 200, {}, public_view(job)\n',
     '    servicio["log"].append({"trace_id": trace_id, "job_id": job["job_id"], "status": job["status"]})\n    respuesta = (201, {"Location": f"/v1/jobs/{job[\'job_id\']}"}, public_view(job))\n    servicio["claves"][indice] = (huella, respuesta)\n    return respuesta\n'),
    ('    return 200, {}, public_view(servicio["jobs"].get(job_id, {}))\n',
     '    if job_id not in servicio["jobs"]:\n        return 404, {}, problema(404, "not-found", trace_id)\n    return 200, {}, public_view(servicio["jobs"][job_id])\n'),
    ('    ids = sorted(servicio["jobs"])\n    return 200, {}, {"data": ids[:size], "next": None}\n',
     '    ids = [i for i in sorted(servicio["jobs"]) if i > despues_de]\n    data = ids[:size]\n    return 200, {}, {"data": data, "next": data[-1] if len(ids) > size else None}\n'),
]


#: (anchor in the solved service, wrong version, the check that must turn red).
YOUDO_BREAKS = [
    ("if usadas > LIMITE:", "if usadas >= LIMITE:", "limite_exacto_pasa"),
    ('{"Retry-After": "1"}', "{}", "exceso_429"),
    ('indice = (cliente, "POST /v1/jobs", clave)', "indice = clave", "otro_cliente_crea"),
    ("json.dumps(body, sort_keys=True)", "json.dumps(body)", "replay_sin_duplicar"),
    ('body.get("priority") not in PRIORIDADES', '"priority" not in body', "invalido_422"),
    ("{campo: job[campo] for campo in PUBLICOS if campo in job}", "job", "sin_campos_internos"),
    ("job = {**body, ", "job = {", "create_201"),
    ('return 504, {}, problema(504, "upstream-timeout", trace_id)',
     'servicio["claves"][indice] = (huella, (504, {}, {}))\n        return 504, {}, problema(504, "upstream-timeout", trace_id)',
     "reintento_tras_504"),
    ('"job_id": job["job_id"], "status": job["status"]})', '"job_id": job["job_id"], **body})', "traza_sin_pii"),
    ("if i > despues_de]", "][(sorted(servicio[\"jobs\"]).index(despues_de) + 1 if despues_de in servicio[\"jobs\"] else 0):]",
     "paginas_completas"),
    ('"status": "queued", "internal_key": "k-7"}', '"status": "queued", "internal_key": "k-7", **body}', "servidor_asigna_id"),
    ('return 404, {}, problema(404, "not-found", trace_id)', "return 200, {}, {}", "ausente_404"),
]


class TheYouDoCanFail(unittest.TestCase):
    def solved(self) -> str:
        return mutated(s41()["youDo"]["starterCode"], *REFERENCE)

    @needs_content_py
    def test_the_starter_is_blocked_and_the_reference_is_ready(self) -> None:
        out = stdout_of(s41()["youDo"]["starterCode"])
        self.assertTrue(out.startswith("CASO-ARE-041 BLOCKED 15"), f"the untouched service fails its checks: {out[:60]!r}")
        self.assertEqual(stdout_of(self.solved()), "CASO-ARE-041 READY 0", "the eleven steps solve the project")

    @needs_content_py
    def test_each_part_undone_turns_its_check_red(self) -> None:
        for old, new, check in YOUDO_BREAKS:
            with self.subTest(check):
                out = stdout_of(mutated(self.solved(), (old, new)))
                self.assertIn(f"- {check}", out, f"readiness() did not see this mistake: {new[:60]!r}")

    def test_requirements_rubric_and_starter_agree(self) -> None:
        yd = s41()["youDo"]
        self.assertEqual(sum(int(r["weight"].rstrip("%")) for r in yd["rubric"]), 100, "the weights add up to 100")
        self.assertEqual(yd["starterCode"].count("# Paso "), 11, "the requirements promise 11 steps")
        self.assertIn("los 11 pasos", " ".join(yd["requirements"]), "the requirements count the steps")
        for code in ("409", "422", "429", "504"):
            self.assertIn(code, " ".join(yd["objectives"]), f"the objectives name {code}")
            self.assertIn(code, yd["starterCode"], f"the starter checks {code}")
        self.assertNotIn('in {"READY", "BLOCKED"}', yd["starterCode"], "an assert that cannot fail")
        for untaught in ("least privilege", "lineage"):
            self.assertNotIn(untaught, json.dumps(yd["rubric"]), f"S41 does not teach {untaught}")


class TheExamTeachesWhatTheSectionDoes(unittest.TestCase):
    CONCEPTS = [c for c in ("resources-methods-status", "idempotency-pagination-versioning", "routing-deps-models",
                            "validation-serialize-docs", "sync-async-background", "errors-timeouts-lifecycle",
                            "unit-contract-integration", "compat-ratelimit-observability") for _ in range(3)]
    ABSOLUTE = re.compile(r"\b(siempre|nunca|jam[aá]s|todos?|todas?|ning[uú]n[oa]?|nada|solo|[uú]nicamente)\b", re.I)
    STOP = set("el la los las un una lo al del a con contra de desde en entre hacia hasta para por segun sin sobre "
               "y e o u ni pero que no mas muy como cuando si su sus se es son ser esta este esa ese cual qué".split())

    def bank(self) -> list[dict]:
        return exam_bank.bank_for("llm-finetuning")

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
        self.assertEqual(dict(places), {0: 6, 1: 6, 2: 6, 3: 6}, "keys stay spread over the four places")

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
                self.assertFalse(any(self.ABSOLUTE.search(o) for o in q["options"]), "an absolute in an option is a cue")

    def test_items_the_review_named(self) -> None:
        blob = json.dumps(self.bank(), ensure_ascii=False)
        for gone in ("Acelerar CSS", "418 obligatorio", "GPU kernels", "Entrenar LoRA", "Pintar botones", "color del Swagger",
                     "correctIndex del exam", "Prueba de parentesco", "Subir secrets", "Startup/shutdown events"):
            with self.subTest(gone):
                self.assertNotIn(gone, blob, f"{gone!r} came back")
        create = self.bank()[0]
        self.assertIn("201, con `Location`", create["options"][create["correctIndex"]], "a stored job is a 201")


if __name__ == "__main__":
    unittest.main()
