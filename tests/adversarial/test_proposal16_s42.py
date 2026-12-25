'''Proposal 16, S42 (schemas, security and privacy of services): the findings of the review.

S42 teaches a strict schema at the HTTP edge, additive evolution, authorization on the resource, service
scopes, untrusted input, secrets and dependencies, minimization with a retention period, and deletion with
an audit log free of PII. The file name and the bank slug (`graph-rag`) are historical. Five shapes were found.

First, P1s in exercises: the untouched starter of S42-T1-A-E1 printed the reference output, every E1 had one
passing record, every E2 and E3 had one adverse record that broke all the rules at once, and the reference
solution of the three path exercises accepted `/safe/reports/../../etc/passwd`.

Second, P1s in security code presented as right: the pseudonym was an unkeyed SHA-256, reversible by trying
the ids; the IP filter was a list of prefixes that let 172.16.0.0/12 through.

Third, the You Do starter was finished: it printed READY untouched, so its central check could not fail.

Fourth, things promised and not taught: injection, types in the schema, roles as sources of permissions, a
retention period that expires, encryption, and a business rule across two fields.

Fifth, the exam: the key was the longest option almost everywhere and every key sat at index 1.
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
SECTION = ROOT / "src" / "lib" / "course" / "sections" / "s42-graph-rag.ts"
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
const section = mod.section42 ?? mod.default?.section42;
if (!section) throw new Error('section42 not found in ' + Object.keys(mod).join(','));
console.log(JSON.stringify(section));
"""


@lru_cache(maxsize=None)
def s42() -> dict:
    script = DUMP.format(path=str(SECTION))
    done = subprocess.run(["node", "--import", "tsx", "--input-type=module", "-e", script],
                          cwd=ROOT, capture_output=True, text=True, timeout=300)
    if done.returncode != 0:
        raise RuntimeError("could not read S42 through tsx: " + done.stderr[-800:])
    return json.loads(done.stdout)


def block(subtopic: str) -> dict:
    hits = [b for b in s42()["theory"] if b.get("subtopicId") == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one theory block {subtopic!r}, found {len(hits)}")
    return hits[0]


def prose(subtopic: str) -> str:
    b = block(subtopic)
    return " ".join(b["paragraphs"]) + " " + b.get("callout", {}).get("content", "")


def demo(subtopic: str) -> dict:
    hits = [d for d in s42()["iDo"]["steps"] if d["subtopicId"] == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one demo for {subtopic!r}, found {len(hits)}")
    return hits[0]


def exercise(ex_id: str) -> dict:
    hits = [e for e in s42()["weDo"]["steps"] if e.get("id") == ex_id]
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
    out = [(b.get("subtopicId") or b["heading"], b["code"]["code"]) for b in s42()["theory"] if b.get("code")]
    out += [(d["demoId"], d["code"]["code"]) for d in s42()["iDo"]["steps"]]
    out += [(e["id"], e["solutionCode"]["code"]) for e in s42()["weDo"]["steps"]]
    out.append(("youDo", s42()["youDo"]["starterCode"]))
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


def pairs(output: str) -> dict[str, str]:
    """{case: verdict} from lines `case VERDICT` or `S42-T1-A case VERDICT`."""
    return dict(line.split()[-2:] for line in output.splitlines() if "[" not in line)


class EveryPinRuns(unittest.TestCase):
    @needs_content_py
    def test_theory_and_demo_code_prints_its_pinned_output(self) -> None:
        snippets = [(b.get("subtopicId") or b["heading"], b["code"]) for b in s42()["theory"] if b.get("code")]
        snippets += [(d["demoId"], d["code"]) for d in s42()["iDo"]["steps"]]
        # A floor, not a ceiling: it catches a lost example without blocking an added one.
        self.assertGreaterEqual(len(snippets), 17, f"a theory or demo example was lost: {[n for n, _ in snippets]}")
        for name, code in snippets:
            with self.subTest(name):
                self.assertEqual(stdout_of(code["code"]), code["output"].rstrip("\n"),
                                 f"{name} no longer prints its pin; run the code and paste what it prints")

    @needs_content_py
    def test_every_solution_hits_its_pin_and_no_starter_does(self) -> None:
        for e in s42()["weDo"]["steps"]:
            with self.subTest(e["id"]):
                pin = e["solutionCode"]["output"].rstrip("\n")
                self.assertEqual(stdout_of(e["solutionCode"]["code"]), pin, f"{e['id']} solution misses its pin")
                done = run_py(e["starterCode"]["code"])
                self.assertEqual(done.returncode, 0, f"{e['id']} starter must run so the learner can compare: {done.stderr[-300:]}")
                self.assertNotEqual(done.stdout.rstrip("\n"), pin, f"{e['id']}: the starter already prints the expected output")


class WarningsRun(unittest.TestCase):
    """B8: each technique block shows the mistake and its fix, and both outputs are pinned."""

    TECHNIQUES = ("S42-T1-A", "S42-T1-B", "S42-T2-A", "S42-T2-B", "S42-T3-A", "S42-T3-B", "S42-T4-A", "S42-T4-B")

    def test_every_block_labels_and_prints_both_halves(self) -> None:
        for sub in self.TECHNIQUES:
            code = block(sub)["code"]
            with self.subTest(sub):
                self.assertIn("# Error", code["code"], f"{sub} warns without showing the mistake")
                self.assertIn("# Corrección", code["code"], f"{sub} shows no fix")
                self.assertRegex(code["output"], r"(?m)^error:", f"{sub}: the mistake must print its effect")
                self.assertRegex(code["output"], r"(?m)^correccion:", f"{sub}: the fix must print")

    @needs_content_py
    def test_a_pseudonym_needs_a_key(self) -> None:
        """An unkeyed hash of a short id space is reversed by trying every id (ENISA 2019, 5.1.3 and 5.1.4)."""
        code = block("S42-T4-B")["code"]
        self.assertIn("error: revertido a user-137", code["output"], "the unkeyed hash is shown being reversed")
        unkeyed = mutated(code["code"], ("return hmac.new(LLAVE, sujeto.encode(), hashlib.sha256).hexdigest()[:16]",
                                         "return hash_sin_llave(sujeto)"))
        self.assertIn("correccion: revertido a user-137", stdout_of(unkeyed), "without the key the attack works again")

    @needs_content_py
    def test_the_ip_filter_covers_every_private_range(self) -> None:
        code = block("S42-T3-A")["code"]
        self.assertIn("error: se conecta a 172.16.0.5 True", code["output"], "a hand-written prefix list leaves 172.16/12 open")
        probe = "\nfor ip in ('172.16.0.5', '169.254.169.254', '127.0.0.1', '::1', 'fd00::1', '::ffff:127.0.0.1', '100.64.0.1'):\n" \
                "    DNS['probe.example.com'] = ip\n    print('PROBE', ip, url_allowed('https://probe.example.com/', set(DNS)))"
        lines = [x for x in stdout_of(code["code"] + probe).splitlines() if x.startswith("PROBE")]
        self.assertEqual([x for x in lines if not x.endswith("False")], [], "an internal address got through")

    @needs_content_py
    def test_only_https_and_only_the_exact_host(self) -> None:
        code = block("S42-T3-A")["code"]["code"]
        urls = ["file://docs.example.com/etc/passwd", "http://docs.example.com/a",
                "https://docs.example.com@169.254.169.254/a", "https://docs.example.com.evil.example/a"]
        out = stdout_of(code + f"\nprint('PROBE', [u for u in {urls!r} if url_allowed(u, set(DNS))])")
        self.assertTrue(out.endswith("PROBE []"), f"a URL that only looks allowed got through: {out.splitlines()[-1]}")

    @needs_content_py
    def test_the_schema_and_its_validator_agree(self) -> None:
        """The exported schema had no enum, so it accepted the `maybe` the validator refused; nothing checked types."""
        code = block("S42-T1-A")["code"]
        self.assertIn('"enum": ["open", "closed"]', code["code"], "the vocabulary is part of the published schema")
        self.assertIn("id numérico False", code["output"], "the outcome promises types")
        self.assertIn("con region True", code["output"], "an optional declared key is not an extra")

    @needs_content_py
    def test_an_expired_record_is_not_shown(self) -> None:
        self.assertIn("correccion: muestra ['C2']", block("S42-T4-A")["code"]["output"], "the period must expire")
        self.assertIn("2026-03-03 vigente\n2026-03-04 vencido", demo("S42-T4-A")["code"]["output"], "both sides of the limit")


class TheTextAgreesWithTheCode(unittest.TestCase):
    def test_figures_sit_beside_what_they_draw(self) -> None:
        self.assertEqual(block("S42-T1-A")["figure"]["id"], "S42-trust-boundary", "the form is refused before authz")
        self.assertEqual(block("S42-T1-B")["figure"]["id"], "S42-additive-evolution", "additive changes belong to T1-B")

    def test_pydantic_is_not_sold_as_strict_by_default(self) -> None:
        self.assertIn("Pydantic ignora las claves que no conoce", prose("S42-T1-A"), "its default is extra='ignore'")

    def test_injection_is_taught_where_the_heading_names_it(self) -> None:
        self.assertIn("**inyección**", prose("S42-T3-A"), "the heading promises injection")
        self.assertIn("error: filas 2", block("S42-T3-A")["code"]["output"], "show what the injected quote returns")

    def test_the_filters_follow_one_order(self) -> None:
        """The opening says form, permission, content; the You Do used to check the host before the permission."""
        self.assertIn('"ajeno_y_host"', s42()["youDo"]["starterCode"], "the You Do pins the order")
        self.assertIn("extra y ajeno REJECT_SCHEMA", s42()["theory"][1]["code"]["output"], "the form answers first")

    def test_one_name_for_the_read_permission(self) -> None:
        blob = json.dumps(s42(), ensure_ascii=False)
        self.assertNotRegex(blob, r"\bcase:(read|admin)\b", "the section used case:read and cases:read for one permission")

    def test_roles_are_not_permissions(self) -> None:
        for ex_id in ("S42-T2-A-E2", "S42-T2-A-E3"):
            with self.subTest(ex_id):
                code = exercise(ex_id)["solutionCode"]["code"]
                self.assertIn("PERMISOS_POR_ROL", code, "RBAC: a role groups permissions")
                self.assertNotRegex(code, r'"roles": \{"cases?:', "the roles field held a permission")

    def test_no_authoring_residue(self) -> None:
        for e in s42()["weDo"]["steps"]:
            with self.subTest(e["id"]):
                self.assertNotIn("debe devolver el PASS del contrato", e["instruction"], "E3 never prints PASS")
                self.assertNotIn("Defecto didáctico", e["starterCode"]["code"], "authoring residue in a starter")
        titles = {e["title"] for e in s42()["weDo"]["steps"]}  # pinned by the roadmap, one still says «promote»
        for text in set(learner_strings(s42())) - titles:
            self.assertNotRegex(text, r"\b(breach|rupture|promote|assess de|stdlib)\b", f"English left in: {text[:80]!r}")

    def test_the_capstone_id_comes_with_its_name(self) -> None:
        for text in learner_strings(s42()):
            if "CP-N4-A" in text and "Qué aporta" not in text:
                self.assertIn("«Plataforma de Servicio Python Gobernada» que cierras en S43", text, f"a bare id: {text[:80]!r}")

    def test_no_sentence_is_over_32_words(self) -> None:
        for text in learner_strings({k: v for k, v in s42().items() if k != "resources"}):
            for sentence in re.split(r"(?<=[.!?])[*»”)]*\s+|\n", text):
                with self.subTest(sentence[:40]):
                    self.assertLessEqual(len(sentence.split()), 32, f"split it (D1): {sentence!r}")


NONE_AWARE = "sorted(k for k in required if record.get(k) is None)"
KEYS = "sorted(required - record.keys())"
FALSY = "sorted(k for k in required if not record.get(k))"
TYPES = "        and all(isinstance(valor, str) for valor in payload.values())\n"
VOCAB = '        and payload["status"] in {"open", "closed"}\n'
EXTRAS_E1 = "        and set(payload).issubset(allowed)\n"
EXTRAS = "set(payload).issubset(allowed)\n        and all"
NORM = "posixpath.normpath(path)"
ALLOW = 'needed in granted and service_id.startswith("svc-") and route_declared'
EVOLVE = 'change == "add_optional" and old_ok and tags <= handled'
INVENTORY = 'collected <= needed and purpose == "status-report" and 0 < days <= max_days'
PURGE = "audit.isdisjoint(pii) and deleted and derived_deleted and key_separate"


def dropping(ids: tuple[str, ...], rule: str) -> list[tuple[str, str, str]]:
    """One mutation per condition of `rule`, for each exercise that carries it."""
    parts = rule.split(" and ")
    return [(ex, rule, " and ".join(parts[:i] + parts[i + 1:])) for ex in ids for i in range(len(parts))]


def triple(sub: str) -> tuple[str, str, str]:
    return tuple(f"{sub}-E{n}" for n in (1, 2, 3))


#: (exercise, old, new): a plausible wrong answer planted in the solution; the pin must catch it.
MUTATIONS = [
    # the lead of this round: the vocabulary clause could be missing and the pin still matched
    ("S42-T1-A-E1", VOCAB, ""),
    ("S42-T1-A-E1", '{"open", "closed"}', '{"open"}'),
    ("S42-T1-A-E1", TYPES, ""),
    ("S42-T1-A-E1", EXTRAS_E1, ""),
    ("S42-T1-A-E1", "required.issubset(payload)", "bool(payload)"),
    ("S42-T1-A-E1", EXTRAS_E1, "        and set(payload) == required\n"),
    ("S42-T1-A-E2", VOCAB, ""),
    ("S42-T1-A-E2", TYPES, ""),
    ("S42-T1-A-E2", EXTRAS, "True\n        and all"),
    ("S42-T1-A-E2", "sorted(required - set(payload))", "[k for k in ['status'] if k not in payload]"),
    ("S42-T1-A-E3", VOCAB, ""),
    ("S42-T1-A-E3", TYPES, ""),
    ("S42-T1-A-E3", EXTRAS, "set(payload) == required\n        and all"),
    ("S42-T1-A-E3", '"REVIEW_BUSINESS_INVARIANT"', '"REJECT_SCHEMA"'),
    *dropping(triple("S42-T1-B"), EVOLVE),
    *[(ex, "tags <= handled", "tags == handled") for ex in triple("S42-T1-B")],
    ("S42-T1-B-E2", NONE_AWARE, KEYS), ("S42-T1-B-E2", NONE_AWARE, FALSY), ("S42-T1-B-E3", NONE_AWARE, FALSY),
    *dropping(("S42-T2-A-E1",), 'actor is not None and actor == owner and "cases:read" in permisos'),
    *[(ex, '        record["authenticated"]\n        and ', "        ") for ex in triple("S42-T2-A")[1:]],
    *[(ex, 'record["actor"] == record["resource_owner"]', "True") for ex in triple("S42-T2-A")[1:]],
    *[(ex, '        and "cases:read" in permisos\n', "") for ex in triple("S42-T2-A")[1:]],
    *[(ex, "PERMISOS_POR_ROL.get(rol, set())", 'PERMISOS_POR_ROL.get(rol, {"cases:read"})') for ex in triple("S42-T2-A")[1:]],
    ("S42-T2-A-E2", NONE_AWARE, FALSY), ("S42-T2-A-E3", NONE_AWARE, FALSY),
    *dropping(triple("S42-T2-B"), ALLOW),
    *[(ex, "needed in granted", '(needed in granted or "*" in granted)') for ex in triple("S42-T2-B")],
    ("S42-T2-B-E2", NONE_AWARE, KEYS), ("S42-T2-B-E2", NONE_AWARE, FALSY), ("S42-T2-B-E3", NONE_AWARE, FALSY),
    *[(ex, NORM, "path") for ex in triple("S42-T3-A")],
    *[(ex, 'root + "/"', "root") for ex in triple("S42-T3-A")],
    *[(ex, "size <= max_bytes", "size < max_bytes") for ex in triple("S42-T3-A")],
    *[(ex, "size <= max_bytes", "True") for ex in triple("S42-T3-A")],
    *[(ex, "        and host in allowed_hosts\n", "") for ex in triple("S42-T3-A")],
    ("S42-T3-A-E2", NONE_AWARE, FALSY), ("S42-T3-A-E3", '"SECURITY_REVIEW"', '"REJECT_UNTRUSTED_INPUT"'),
    *[(ex, line, "") for ex in triple("S42-T3-B")[:2] for line in (
        "        and not secret_in_log\n", "        and rotation_tested\n", "        and pinned\n",
        "        and critical_cves == 0\n")],
    *[(ex, "        not secret_in_repo\n        and ", "        ") for ex in triple("S42-T3-B")[:2]],
    ("S42-T3-B-E2", NONE_AWARE, KEYS), ("S42-T3-B-E2", NONE_AWARE, FALSY),
    ("S42-T3-B-E3", ' or record.get("secret_in_log")', ""),
    ("S42-T3-B-E3", "        and rotation_tested\n", ""), ("S42-T3-B-E3", "        and critical_cves == 0\n", ""),
    *dropping(triple("S42-T4-A"), INVENTORY),
    *[(ex, "0 < days <= max_days", "days <= max_days") for ex in triple("S42-T4-A")],
    *[(ex, "collected <= needed", "len(collected) <= len(needed)") for ex in triple("S42-T4-A")],
    *[(ex, "collected <= needed", "collected == needed") for ex in triple("S42-T4-A")],
    ("S42-T4-A-E2", NONE_AWARE, FALSY), ("S42-T4-A-E3", '"PRIVACY_OWNER_REVIEW"', '"MINIMIZE_AND_EXPIRE"'),
    *dropping(triple("S42-T4-B"), PURGE),
    ("S42-T4-B-E2", NONE_AWARE, KEYS), ("S42-T4-B-E2", NONE_AWARE, FALSY), ("S42-T4-B-E3", NONE_AWARE, FALSY),
]


class ExercisesCatchTheUsualMistake(unittest.TestCase):
    @needs_content_py
    def test_each_planted_mistake_changes_the_output(self) -> None:
        self.assertEqual(len({ex for ex, _, _ in MUTATIONS}), 24, "every exercise plants its usual mistakes")
        for ex_id, old, new in MUTATIONS:
            e = exercise(ex_id)
            sol, pin = e["solutionCode"]["code"], e["solutionCode"]["output"]
            with self.subTest(ex_id, old=old.strip()[:50], new=new.strip()[:50] or "dropped"):
                self.assertEqual(escaped(pin, mutated(sol, (old, new))), "",
                    "the planted mistake still prints the pinned output, so the exercise does not detect it. "
                    "Next step: add a case that breaks only the rule this mistake skips.")

    def test_each_e1_shows_both_verdicts(self) -> None:
        for e in s42()["weDo"]["steps"]:
            if e["id"].endswith("E1"):
                with self.subTest(e["id"]):
                    self.assertEqual(len(set(pairs(e["solutionCode"]["output"]).values())), 2,
                                     "an E1 with one verdict accepts `return True`")

    def test_a_missing_value_and_a_false_one_get_different_answers(self) -> None:
        for ex_id, false_case, none_case in (
            ("S42-T1-B-E2", "ramas_vacias", "ramas_none"), ("S42-T2-A-E2", "sin_ningun_rol", "roles_none"),
            ("S42-T2-B-E2", "ruta_sin_declarar", "ruta_none"), ("S42-T4-B-E2", "llave_junta", "llave_none"),
        ):
            with self.subTest(ex_id):
                verdict = pairs(exercise(ex_id)["solutionCode"]["output"])
                self.assertTrue(verdict[none_case].startswith("MISSING:"), "None is a missing answer")
                self.assertFalse(verdict[false_case].startswith("MISSING:"), "an empty or False value is an answer")

    def test_a_leaked_secret_does_not_wait_for_the_scan(self) -> None:
        verdict = pairs(exercise("S42-T3-B-E3")["solutionCode"]["output"])
        self.assertEqual(verdict["secreto_sin_escaneo"], "ROTATE_AND_BLOCK", "a live token is rotated first")

    @needs_content_py
    def test_the_planted_mistakes_passed_the_old_fixtures(self) -> None:
        """Negative control: on the records before this round, the same mistakes went unseen."""
        old_cases = [
            # T1-A-E1: the only payload was valid, so the starter's single condition printed the reference line
            ("p = {'case_id': 'C', 'status': 'open'}\nprint({'case_id', 'status'}.issubset(p))", "True"),
            # T3-A: the reference path rule accepted a traversal
            ("print('/safe/reports/../../etc/passwd'.startswith('/safe/reports/'))", "True"),
            # T4-A: a retention of -1 was under every ceiling
            ("print(-1 <= 30)", "True"),
            # T2-A: nobody asked about an anonymous reader of a case without owner
            ("actor = owner = None\nprint(actor == owner)", "True"),
        ]
        for code, pin in old_cases:
            with self.subTest(code[:40]):
                self.assertEqual(stdout_of(code), pin, "the old fixture no longer hides the mistake; recheck the control")


#: A reference solution of the You Do, one entry per pending item: (anchor in the starter, replacement).
SOLVED = {
    "schema": ('    # Pendiente 1 (T1-A): claves, tipos y vocabulario de req["payload"] -> REJECT_SCHEMA\n',
               '    p = req["payload"]\n'
               '    if set(p) != CAMPOS or not all(isinstance(v, str) for v in p.values()) or p["status"] not in VOCABULARIO:\n'
               '        return "REJECT_SCHEMA"\n'),
    "permiso": ("    # Pendiente 2 (T2-A): identidad, dueño y permiso del rol -> DENY_CROSS_TENANT\n",
                '    permisos = {x for rol in req["roles"] for x in PERMISOS_POR_ROL.get(rol, set())}\n'
                '    if req["actor"] is None or req["actor"] != req["owner"] or "cases:read" not in permisos:\n'
                '        return "DENY_CROSS_TENANT"\n'),
    "contenido": ("    # Pendiente 3 (T3-A): host y ruta normalizada -> REJECT_UNTRUSTED_INPUT\n",
                  '    ruta = posixpath.normpath(posixpath.join(ROOT, req["path"]))\n'
                  '    if req["host"] not in HOSTS or not ruta.startswith(ROOT + "/"):\n'
                  '        return "REJECT_UNTRUSTED_INPUT"\n'),
    "vista": ("    return dict(record)  # Pendiente 4 (T4-A): solo los campos de la finalidad",
              '    return {k: v for k, v in record.items() if k in {"case_id", "region"}}'),
    "purga": ('    stores["principal"].pop(case_id, None)  # Pendiente 5 (T4-B): faltan los derivados',
              "    for datos in stores.values():\n        datos.pop(case_id, None)"),
    "auditoria": ('    return {"actor_id": actor, "action": action, "detail": str(record)}',
                  '    import hashlib, hmac\n'
                  '    token = hmac.new(b"aparte", record["case_id"].encode(), hashlib.sha256).hexdigest()[:16]\n'
                  '    return {"actor_id": actor, "action": action, "case_token": token}'),
}
FILL = """
for fila in THREAT_MODEL:
    for campo, valor in fila.items():
        fila[campo] = valor or "escrito"
"""


class TheYouDoCanFail(unittest.TestCase):
    def state(self, *skip: str, fill: bool = True) -> str:
        code = mutated(s42()["youDo"]["starterCode"], *(edit for name, edit in SOLVED.items() if name not in skip))
        return stdout_of(code + (FILL if fill else "") + "\nprint('VERDICT', *review())\n").splitlines()[-1]

    @needs_content_py
    def test_the_starter_is_blocked_and_says_why(self) -> None:
        out = stdout_of(s42()["youDo"]["starterCode"])
        self.assertTrue(out.startswith("CASO-CUS-042 BLOCKED 16"), f"the starter used to print READY: {out[:60]!r}")
        self.assertIn("con 16 motivos", s42()["youDo"]["portfolioNote"], "the note quotes the starter's count")
        for reason in ("caso_ajeno: CONTINUE en lugar de DENY_CROSS_TENANT", "purga: C1 sigue en respaldo_activo"):
            self.assertIn(reason, out, "the reviewer names each open door")

    @needs_content_py
    def test_ready_depends_on_each_pending_item(self) -> None:
        self.assertEqual(self.state(), "VERDICT READY []", "a complete submission is approved")
        for name in SOLVED:
            with self.subTest(undone=name):
                self.assertTrue(self.state(name).startswith("VERDICT BLOCKED"), "undoing one item must block")
        self.assertTrue(self.state(fill=False).startswith("VERDICT REVIEW_THREAT_MODEL"), "an unfinished table asks for review")
        # Destructive or empty answers that the first reviewer approved.
        stubs = {
            "schema": SOLVED["schema"][1].replace(" or not all(isinstance(v, str) for v in p.values())", ""),
            "purga": "    stores.clear()",
            "vista": '    return {"region": "sur"}',
            "auditoria": '    return {"actor_id": actor, "action": action}',
        }
        for name, stub in stubs.items():
            with self.subTest(stub=name):
                edits = [(old, stub if key == name else new) for key, (old, new) in SOLVED.items()]
                code = mutated(s42()["youDo"]["starterCode"], *edits) + FILL + "\nprint('VERDICT', *review())\n"
                self.assertTrue(stdout_of(code).splitlines()[-1].startswith("VERDICT BLOCKED"), f"{name}: a stub was approved")
        code = mutated(s42()["youDo"]["starterCode"], *SOLVED.values()) + "\nTHREAT_MODEL.clear()\nprint('VERDICT', *review())\n"
        self.assertIn("VERDICT REVIEW_THREAT_MODEL", stdout_of(code).splitlines()[-1], "an empty threat model was approved")

    @needs_content_py
    def test_the_order_of_the_filters_is_graded(self) -> None:
        code = mutated(s42()["youDo"]["starterCode"], *SOLVED.values())
        permiso, contenido = SOLVED["permiso"][1], SOLVED["contenido"][1]
        swapped = mutated(code, (permiso + contenido, contenido + permiso))
        self.assertIn("ajeno_y_host: REJECT_UNTRUSTED_INPUT", stdout_of(swapped), "content before permission must show")

    def test_requirements_rubric_and_starter_agree(self) -> None:
        yd = s42()["youDo"]
        self.assertEqual(sum(int(r["weight"].rstrip("%")) for r in yd["rubric"]), 100, "the weights add up to 100")
        rubric = " ".join(r["criterion"] for r in yd["rubric"])
        for untaught in ("SLO", "lineage", "observabilidad"):
            self.assertNotIn(untaught, rubric, f"S42 does not teach {untaught}, so it cannot grade it")
        reqs = " ".join(yd["requirements"])
        for token in ("READY", "BLOCKED", "REVIEW_THREAT_MODEL"):
            self.assertIn(token, reqs, f"the requirements name {token}")
            self.assertIn(token, yd["starterCode"], f"the starter can produce {token}")


class TheExamTeachesWhatTheSectionDoes(unittest.TestCase):
    CONCEPTS = [c for c in ("pydantic-jsonschema", "evolution-unions-business-val", "authn-authz-rbac",
                            "scopes-service-ids-deny", "limits-injection-ssrf-path", "secrets-crypto-deps",
                            "minimize-purpose-retention", "audit-delete-pseudo-access") for _ in range(3)]
    #: Rewritten in an earlier pull request (test_proposal16_keys.py) and kept word for word.
    KEPT = "Fijar versiones de dependencias ayuda a:"
    ABSOLUTE = re.compile(r"\b(siempre|nunca|jam[aá]s|todos?|todas?|ning[uú]n[oa]?|nada|solo|[uú]nicamente)\b", re.I)
    STOP = set("el la los las un una lo al del a con contra de desde en entre hacia hasta para por segun sin sobre "
               "y e o u ni pero que no mas muy como cuando si su sus se es son ser esta este esa ese cual qué".split())

    def bank(self) -> list[dict]:
        return exam_bank.bank_for("graph-rag")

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
                if q["question"] == self.KEPT:
                    continue
                self.assertFalse(any(self.ABSOLUTE.search(o) for o in q["options"]), "an absolute in an option is a cue")

    def test_items_the_review_named(self) -> None:
        blob = json.dumps(self.bank(), ensure_ascii=False)
        for gone in ("Entrenamiento GPU", "Solo el clima", "color del theme", "DNI reales", "tarjetas de crédito vivas",
                     "Matching de parentesco", "¿Qué hora es?", "Pintar dashboards"):
            with self.subTest(gone):
                self.assertNotIn(gone, blob, f"{gone!r} came back")
        default = self.bank()[0]
        self.assertIn("se descarta", default["options"][default["correctIndex"]], "Pydantic ignores extras by default")


if __name__ == "__main__":
    unittest.main()
