"""Proposal 16, S44 (CI/CD and software supply chain security): the findings of the review.

S44 teaches how to publish a package whose origin someone else can check: a CI matrix, cache and artifacts,
least privilege, pinned actions, SBOM and provenance, environments, canary and rollback, branch protection
and incident records. The file name and the bank slug (`multimodal`) are historical. The review found:

First, P1s. The untouched starter of T1-A-E1 printed the solution's output, because its only record passed
with `or` and with `and`. Every other E1 also had one passing record, so `meets_contract = True` was a
solution. The You Do declared READY from four flags typed by hand, its three "automated cases" returned
constants and its final assert could not fail.

Second, rules that approved what the text forbids. The pin checker of the theory kept only the last action,
so an `@v5` before a pinned one passed; `sha256:abc` counted as a digest although S43 requires 64 hex; two
empty matrices were equal; "independent approval" never compared the approver with the author; and a
handled non-critical failure was reported as a silent one.

Third, theory against theory: a missing attestation was both REJECT_ATTESTATION and REBUILD_PROVENANCE, the
canary threshold was 5 % in one block and 1 % in the next, and `sbom_digest` was compared with the package
digest as if the SBOM file had that hash. Blue-green was in a heading and never explained.

Fourth, printed constants (`verifiable True`, `perms least`), warnings with no counterexample (rule B8), a
figure about token permissions beside the test matrix, and CP-N4-B with a name and a closing section that
are not its own.

Fifth, the exam bank: 22 one-line explanations, joke distractors, and the key at index 1 in all 24 items.
"""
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
SECTION = ROOT / "src" / "lib" / "course" / "sections" / "s44-multimodal.ts"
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
const section = mod.section44 ?? mod.default?.section44;
if (!section) throw new Error('section44 not found in ' + Object.keys(mod).join(','));
console.log(JSON.stringify(section));
"""


@lru_cache(maxsize=None)
def s44() -> dict:
    script = DUMP.format(path=str(SECTION))
    done = subprocess.run(["node", "--import", "tsx", "--input-type=module", "-e", script],
                          cwd=ROOT, capture_output=True, text=True, timeout=300)
    if done.returncode != 0:
        raise RuntimeError("could not read S44 through tsx: " + done.stderr[-800:])
    return json.loads(done.stdout)


def block(subtopic: str) -> dict:
    hits = [b for b in s44()["theory"] if b.get("subtopicId") == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one theory block {subtopic!r}, found {len(hits)}")
    return hits[0]


def prose(subtopic: str) -> str:
    b = block(subtopic)
    return " ".join(b["paragraphs"]) + " " + b.get("callout", {}).get("content", "")


def demo(subtopic: str) -> dict:
    hits = [d for d in s44()["iDo"]["steps"] if d["subtopicId"] == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one demo for {subtopic!r}, found {len(hits)}")
    return hits[0]


def exercise(ex_id: str) -> dict:
    hits = [e for e in s44()["weDo"]["steps"] if e.get("id") == ex_id]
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
    out = [(b.get("subtopicId") or b["heading"], b["code"]["code"]) for b in s44()["theory"] if b.get("code")]
    out += [(d["demoId"], d["code"]["code"]) for d in s44()["iDo"]["steps"]]
    out += [(e["id"], e["solutionCode"]["code"]) for e in s44()["weDo"]["steps"]]
    out.append(("youDo", s44()["youDo"]["starterCode"]))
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


class EveryPinRuns(unittest.TestCase):
    @needs_content_py
    def test_theory_and_demo_code_prints_its_pinned_output(self) -> None:
        snippets = [(b.get("subtopicId") or b["heading"], b["code"]) for b in s44()["theory"] if b.get("code")]
        snippets += [(d["demoId"], d["code"]) for d in s44()["iDo"]["steps"]]
        # A floor, not a ceiling: it catches a lost example without blocking an added one.
        self.assertGreaterEqual(len(snippets), 17, f"a theory or demo example was lost: {[n for n, _ in snippets]}")
        for name, code in snippets:
            with self.subTest(name):
                self.assertEqual(stdout_of(code["code"]), code["output"].rstrip("\n"),
                                 f"{name} no longer prints its pin; run the code and paste what it prints")

    @needs_content_py
    def test_every_solution_hits_its_pin_and_no_starter_does(self) -> None:
        for e in s44()["weDo"]["steps"]:
            with self.subTest(e["id"]):
                pin = e["solutionCode"]["output"].rstrip("\n")
                self.assertEqual(stdout_of(e["solutionCode"]["code"]), pin, f"{e['id']} solution misses its pin")
                done = run_py(e["starterCode"]["code"])
                self.assertEqual(done.returncode, 0, f"{e['id']} starter must run so the learner can compare: {done.stderr[-300:]}")
                self.assertNotEqual(done.stdout.rstrip("\n"), pin, f"{e['id']}: the starter already prints the expected output")

    def test_no_shown_code_prints_a_literal_flag(self) -> None:
        for name, code in shown_code():
            with self.subTest(name):
                self.assertNotRegex(code, LITERAL_FLAG, f"{name} prints a literal True/False as if it were a check")
        # Negative control: the lines this section used to print match the pattern.
        for old in ('print("verifiable", True)', 'print("spdx", True)', 'print("conventional", True)'):
            self.assertRegex(old, LITERAL_FLAG, "the pattern no longer catches the shape it guards")


class WarningsRun(unittest.TestCase):
    """B8: each technique block shows the mistake and its fix with the same inputs, and both outputs are pinned."""

    TECHNIQUES = ("S44-T1-A", "S44-T1-B", "S44-T2-A", "S44-T2-B", "S44-T3-A", "S44-T3-B", "S44-T4-A", "S44-T4-B")

    def test_every_block_labels_and_prints_both_halves(self) -> None:
        for sub in self.TECHNIQUES:
            code = block(sub)["code"]
            with self.subTest(sub):
                self.assertIn("# Error", code["code"], f"{sub} warns without showing the mistake")
                self.assertIn("# Corrección", code["code"], f"{sub} shows no fix")
                self.assertRegex(code["output"], r"(?m)^error:", f"{sub}: the mistake must print its effect")
                self.assertRegex(code["output"], r"(?m)^correccion:", f"{sub}: the fix must print")

    @needs_content_py
    def test_every_action_is_checked_not_the_last_one(self) -> None:
        code = block("S44-T2-A")["code"]
        self.assertIn("correccion: fijadas False ['actions/setup-python@v5']", code["output"], "name the loose action")
        pinned = mutated(code["code"], ("actions/setup-python@v5", "actions/setup-python@" + "c" * 40))
        self.assertIn("correccion: fijadas True []", stdout_of(pinned), "with both pinned the check must pass")
        # Negative control: the old loop overwrote its flag on each line, so only the last action counted.
        old = ("refs, pin_ok = ['v5', 'b' * 40], False\n"
               "for ref in refs:\n    pin_ok = len(ref) == 40\nprint(pin_ok)")
        self.assertEqual(stdout_of(old), "True", "the old loop no longer hides the first action; recheck the control")

    @needs_content_py
    def test_the_whole_service_hides_the_canary(self) -> None:
        code = block("S44-T3-B")["code"]
        self.assertIn("error: total 0.009 seguir", code["output"], "9 errors in 1000 requests sit under 1 %")
        self.assertIn("correccion: canary 0.08 volver al digest previo", code["output"], "8 in 100 do not")
        self.assertIn("el total da 0.9 %", prose("S44-T3-B"), "the prose shows the numbers of the code")

    @needs_content_py
    def test_the_sbom_is_compared_by_subject(self) -> None:
        demo_out = demo("S44-T2-B")["code"]["output"]
        self.assertIn("huella del archivo SBOM False", demo_out, "the SBOM file has a hash of its own")
        self.assertIn("subject del SBOM True", demo_out, "the subject is what matches")

    @needs_content_py
    def test_continue_on_error_turns_red_into_green(self) -> None:
        code = block("S44-T4-B")["code"]
        self.assertIn("error: job success y se publica", code["output"], "the option hides the failure")
        self.assertIn("correccion: job failure y se bloquea", code["output"], "without it the job fails")
        self.assertNotIn("tok_demo_", code["output"], "the pinned log is redacted")


class TheTextAgreesWithTheCode(unittest.TestCase):
    def test_figures_sit_beside_what_they_draw(self) -> None:
        self.assertEqual(block("S44-T1-A")["figure"]["id"], "S44-supply-chain", "the stages belong to the CI block")
        self.assertEqual(block("S44-T2-A")["figure"]["id"], "S44-permission-scope", "permissions belong to T2-A")
        self.assertNotIn("figure", block("S44-T1-B"), "no figure draws the cache")
        for sub in ("S44-T1-A", "S44-T2-A"):
            self.assertNotIn("`", block(sub)["figure"]["caption"], f"{sub}: markdown in a caption is shown as typed")

    def test_one_threshold_for_the_canary(self) -> None:
        for name, code in shown_code():
            if "canary" in code or "UMBRAL" in code:
                with self.subTest(name):
                    self.assertNotIn("0.05", code, "the case threshold is 1 %")
        self.assertNotIn("5%", prose("S44-T3-B"), "the case threshold is 1 %")

    def test_what_is_missing_is_not_what_is_broken(self) -> None:
        """The old callouts gave the same code to an absent attestation and to an invalid one."""
        self.assertIn("si nadie comprobó la firma, `REBUILD_PROVENANCE`", prose("S44-T2-B"), "absent: rebuild")
        self.assertIn("una firma inválida devuelven `REJECT_ATTESTATION`", prose("S44-T2-B"), "invalid: reject")
        self.assertIn("nadie responde por él, `ASSIGN_INCIDENT_OWNER`", prose("S44-T4-B"), "no owner: assign one")

    def test_terms_in_headings_are_explained(self) -> None:
        self.assertIn("despliegue **blue-green** conviven dos entornos", prose("S44-T3-B"), "blue-green had no definition")
        for term in ("**GitHub Actions**", "**workflow**", "**job**", "**matriz**"):
            self.assertIn(term, prose("S44-T1-A"), f"{term} is first needed in T1-A")

    def test_exercises_no_longer_promise_a_pass_or_speak_code(self) -> None:
        for e in s44()["weDo"]["steps"]:
            with self.subTest(e["id"]):
                self.assertNotIn("debe devolver el PASS del contrato", e["instruction"], "E3 never prints PASS")
                text = " ".join(learner_strings(e))
                for word in ("happy path", "pred ", "schema", "assessor", "a propósito"):
                    self.assertNotIn(word, text, f"English or authoring residue: {word!r}")

    def test_the_capstone_id_comes_with_its_name(self) -> None:
        """src/lib/capstones/catalog.ts: CP-N4-B is the data and ML platform, closed in S47."""
        text = " ".join(learner_strings(s44()))
        self.assertEqual(text.count("CP-N4-B"), 1, "one mention, with its name")
        self.assertIn("CP-N4-B, el proyecto integrador «Plataforma de Datos y ML en Producción» que cierras en S47", text,
                      "a bare id says nothing to a learner")

    def test_no_sentence_is_over_32_words(self) -> None:
        for text in learner_strings({k: v for k, v in s44().items() if k != "resources"}):
            for sentence in re.split(r"(?<=[.!?])[*»”)]*\s+|\n", text):
                with self.subTest(sentence[:40]):
                    self.assertLessEqual(len(sentence.split()), 32, f"split it (D1): {sentence!r}")


HOLES = 'sorted(k for k in required if record.get(k) in (None, ""))'
SETHOLES = 'sorted(k for k in required if record.get(k) in (None, "", set()))'
KEYS = "sorted(required - record.keys())"
FALSY = "sorted(k for k in required if not record.get(k))"
MATRIX = 'record["matrix"] == record["supported"]'
ALL3 = 'all(record[k] for k in ("lint", "types", "tests"))'
FULL = 'DIGEST.fullmatch(record["artifact_digest"]) is not None'
LOOSE = 'record["artifact_digest"].startswith("sha256:")'
SAME = 'len({record["artifact_digest"], record["sbom_subject"], record["provenance_subject"]}) == 1'
READS = 'set(record["token_permissions"].values()) <= {"read", "none"}'
SHA40 = 'SHA.fullmatch(action_ref.partition("@")[2]) is not None'
NOTES = 'all(record["release_notes"].get(campo) for campo in CAMPOS)'
TITLES = 'set(CAMPOS) <= record["release_notes"].keys()'
BLOCKED = '(record["pipeline_blocked"] or not record["critical_failure"])'


def early(first_line: str) -> tuple[str, str]:
    """Disable the first check of an E3, so what is already broken waits for the missing data."""
    return first_line, first_line.replace("if ", "if False and ", 1)


#: (exercise, old, new): a plausible wrong answer planted in the solution; the pin must catch it.
MUTATIONS = [
    ("S44-T1-A-E1", ALL3, 'record["tests"]'),
    ("S44-T1-A-E1", ALL3, 'record["lint"] and record["types"]'),
    ("S44-T1-A-E1", MATRIX, 'record["matrix"] <= record["supported"]'),
    ("S44-T1-A-E1", MATRIX, 'record["matrix"] >= record["supported"]'),
    ("S44-T1-A-E2", SETHOLES, KEYS),
    ("S44-T1-A-E2", SETHOLES, FALSY),
    ("S44-T1-A-E2", " and " + MATRIX, ""),
    ("S44-T1-A-E3", *early('if False in (record.get("lint")')),
    ("S44-T1-A-E3", SETHOLES, KEYS),
    ("S44-T1-A-E3", " and " + MATRIX, ""),
    ("S44-T1-B-E1", FULL, LOOSE),
    ("S44-T1-B-E1", 'record["cache_key"].startswith("lock-")', 'record["cache_key"]'),
    ("S44-T1-B-E1", 'and record["cache_miss_passes"]', ""),
    ("S44-T1-B-E1", '["retention_days"] >= 7', '["retention_days"] > 7'),
    ("S44-T1-B-E1", '["retention_days"] >= 7', '["retention_days"] > 0'),
    ("S44-T1-B-E1", 'and record["conditions_cover_tags"]', ""),
    ("S44-T1-B-E2", HOLES, KEYS),
    ("S44-T1-B-E2", HOLES, FALSY),
    ("S44-T1-B-E2", 'and record["retention_days"] >= 7', ""),
    ("S44-T1-B-E3", *early('if record.get("cache_miss_passes") is False')),
    ("S44-T1-B-E3", HOLES, KEYS),
    ("S44-T1-B-E3", FULL, LOOSE),
    ("S44-T2-A-E1", SHA40, 'len(action_ref.partition("@")[2]) == 40'),
    ("S44-T2-A-E1", "SHA.fullmatch(", 're.fullmatch("[0-9a-f]+", '),
    ("S44-T2-A-E1", READS, 'record["token_permissions"].get("contents") == "read"'),
    ("S44-T2-A-E1", 'and record["secret_hits"] == 0', ""),
    ("S44-T2-A-E1", 'and record["dependency_review"]', ""),
    ("S44-T2-A-E2", HOLES, KEYS),
    ("S44-T2-A-E2", HOLES, FALSY),
    ("S44-T2-A-E2", READS, "True"),
    ("S44-T2-A-E3", *early('if record.get("secret_hits")')),
    ("S44-T2-A-E3", HOLES, KEYS),
    ("S44-T2-A-E3", READS, "True"),
    ("S44-T2-B-E1", SAME, 'record["artifact_digest"] == record["sbom_subject"]'),
    ("S44-T2-B-E1", FULL, 'bool(record["artifact_digest"])'),
    ("S44-T2-B-E1", 'and record["attestation_valid"]', ""),
    ("S44-T2-B-E2", HOLES, KEYS),
    ("S44-T2-B-E2", HOLES, FALSY),
    ("S44-T2-B-E2", SAME, "True"),
    ("S44-T2-B-E3", *early('if record.get("attestation_valid") is False')),
    ("S44-T2-B-E3", ' is False:', ' is not True:'),
    ("S44-T2-B-E3", HOLES, KEYS),
    ("S44-T3-A-E1", 'record["approved_by"] != record["author"]', 'bool(record["approved_by"])'),
    ("S44-T3-A-E1", 'and record["tested_digest"] == record["promoted_digest"]', ""),
    ("S44-T3-A-E1", 'and DIGEST.fullmatch(record["tested_digest"]) is not None', ""),
    ("S44-T3-A-E1", 'record["source_env"] == "staging"', "True"),
    ("S44-T3-A-E1", 'and record["target_env"] == "production"', ""),
    ("S44-T3-A-E2", HOLES, KEYS),
    ("S44-T3-A-E2", 'and record["approved_by"] != record["author"]', ""),
    ("S44-T3-A-E3", *early("if len(digests) > 1")),
    ("S44-T3-A-E3", ' - {None, ""}', ""),
    ("S44-T3-A-E3", HOLES, KEYS),
    ("S44-T3-B-E1", '["canary_error_rate"] <= record', '["canary_error_rate"] < record'),
    ("S44-T3-B-E1", '["rollback_seconds"] <= record', '["rollback_seconds"] < record'),
    ("S44-T3-B-E1", 'and record["rollback_tested"]', ""),
    ("S44-T3-B-E1", 'record["migration_compatible"]\n', "True\n"),
    ("S44-T3-B-E1", 'and record["rollback_seconds"] <= record["rto_seconds"]', ""),
    ("S44-T3-B-E2", HOLES, FALSY),
    ("S44-T3-B-E2", 'and record["rollback_seconds"] <= record["rto_seconds"]', ""),
    ("S44-T3-B-E3", *early("if None not in (tasa, limite)")),
    ("S44-T3-B-E3", 'and record["rollback_tested"]', ""),
    ("S44-T4-A-E1", NOTES, TITLES),
    ("S44-T4-A-E1", '["required_reviews"] >= 1', '["required_reviews"] >= 2'),
    ("S44-T4-A-E1", 'and record["required_reviews"] >= 1', ""),
    ("S44-T4-A-E1", 'CHECKS <= record["required_checks"]', 'bool(record["required_checks"])'),
    ("S44-T4-A-E1", 'record["protected_branch"]\n', "True\n"),
    ("S44-T4-A-E2", HOLES, FALSY),
    ("S44-T4-A-E2", NOTES, TITLES),
    ("S44-T4-A-E3", *early('if record.get("protected_branch") is False')),
    ("S44-T4-A-E3", HOLES, KEYS),
    ("S44-T4-A-E3", NOTES, TITLES),
    ("S44-T4-B-E1", BLOCKED, 'record["pipeline_blocked"]'),
    ("S44-T4-B-E1", BLOCKED, 'record["critical_failure"] and record["pipeline_blocked"]'),
    ("S44-T4-B-E1", "(" + BLOCKED[1:-1] + ")\n", BLOCKED[1:-1] + "\n"),
    ("S44-T4-B-E1", 'and record["evidence_retained"]', ""),
    ("S44-T4-B-E2", HOLES, KEYS),
    ("S44-T4-B-E2", HOLES, FALSY),
    ("S44-T4-B-E2", 'and record["logs_redacted"]', ""),
    ("S44-T4-B-E3", *early('if record.get("critical_failure")')),
    ("S44-T4-B-E3", 'record.get("critical_failure") and ', ""),
    ("S44-T4-B-E3", HOLES, KEYS),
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

    def test_hardcoding_the_first_verdict_fails_everywhere(self) -> None:
        for e in s44()["weDo"]["steps"]:
            if not e["id"].endswith("E1"):
                continue
            with self.subTest(e["id"]):
                verdicts = {line.split()[2] for line in e["solutionCode"]["output"].splitlines() if line.startswith("S44-")}
                self.assertEqual(len(verdicts), 2, "an E1 with one verdict accepts `meets_contract = True`")

    @needs_content_py
    def test_the_planted_mistakes_passed_the_old_fixtures(self) -> None:
        """Negative control: on the records before this round, the same mistakes went unseen."""
        old_cases = [
            # T1-A-E1, P1: the starter's `or` and the solution's `and` agreed on the single record
            ("r = {'lint': True, 'types': True, 'tests': True}\n"
             "print((r['lint'] or r['types'] or r['tests']) == all(r.values()))", "True"),
            # two empty lists of versions were equal, so an untested commit passed
            ("print(set() == set())", "True"),
            # three empty digests are one element
            ("print(len({'', '', ''}) == 1)", "True"),
            # the prefix accepted a truncated digest
            ("print('sha256:abc'.startswith('sha256:'))", "True"),
        ]
        for code, pin in old_cases:
            with self.subTest(code[:40]):
                self.assertEqual(stdout_of(code), pin, "the old fixture no longer hides the mistake; recheck the control")


FILL = '''
import copy
d = copy.deepcopy(release)
d["workflow"] = WORKFLOW.replace("contents: write", "contents: read").replace("setup-python@v5", "setup-python@" + "c" * 40)
d["sbom"]["subject"] = huella(WHEEL)
d["attestation_valid"] = True
d["approved_by"], d["promoted_digest"] = "release-owner", d["artifact_digest"]
d["rollback_seconds"] = 75
d["notes"].update(risk="más carga", migration="columna attempts", rollback="digest previo en 75 s")
d["failure"].update(log="02:10 test_integracion FAILED con ***", owner="release")
'''


class TheYouDoCanFail(unittest.TestCase):
    def verdict(self, extra: str = "") -> str:
        code = s44()["youDo"]["starterCode"] + FILL + extra + "\nprint('VERDICT', *review_release(d))\n"
        return stdout_of(code).splitlines()[-1]

    @needs_content_py
    def test_the_starter_lists_its_own_defects(self) -> None:
        out = stdout_of(s44()["youDo"]["starterCode"])
        self.assertTrue(out.startswith("CASO-PIU-044 BLOCKED rotas 4 pendientes 8"), f"untouched: {out[:60]!r}")
        for reason in ("sin SHA completo actions/setup-python@v5", "sbom describe otro archivo", "secreto en el log",
                       "falta approved_by", "rollback sin medir", "fallo sin dueño"):
            self.assertIn(reason, out, "the reviewer names each defect")

    @needs_content_py
    def test_ready_is_read_from_the_evidence(self) -> None:
        self.assertEqual(self.verdict(), "VERDICT READY [] []", "a complete release is approved")
        breaks = {
            'd["checks"]["types"] = False': "BLOCKED ['FAIL_CI_GATE",
            'd["matrix"] = {"3.12"}': "BLOCKED ['FAIL_CI_GATE",
            'd["workflow"] = d["workflow"].replace("contents: read", "contents: write")': "BLOCKED ['REVOKE_AND_ROTATE",
            'd["workflow"] = WORKFLOW.replace("contents: write", "contents: read")': "BLOCKED ['REVOKE_AND_ROTATE",
            'd["failure"]["log"] += " tok_demo_ab12cd34"': "BLOCKED ['REVOKE_AND_ROTATE",
            'd["artifact_digest"] = huella(b"otro")': "BLOCKED ['REJECT_ATTESTATION",
            'd["attestation_valid"] = False': "BLOCKED ['REJECT_ATTESTATION",
            'd["approved_by"] = "autora"': "BLOCKED ['DENY_PROMOTION",
            'd["promoted_digest"] = huella(b"otro")': "BLOCKED ['DENY_PROMOTION",
            'd["canary"]["errors"] = 11': "BLOCKED ['ROLLBACK_RELEASE",
            'd["rollback_seconds"] = 121': "BLOCKED ['ROLLBACK_RELEASE",
            'd["rollback_seconds"] = 1': "BLOCKED ['ROLLBACK_RELEASE",
            'd["workflow"] = ""': "REVIEW [] ['SECURITY_APPROVAL",
            'd["workflow"] = d["workflow"].replace("permissions:\\n  contents: read\\n", "")': "REVIEW [] ['SECURITY_APPROVAL",
            'd["attestation_valid"] = None': "REVIEW [] ['REBUILD_PROVENANCE",
            'd["approved_by"] = ""': "REVIEW [] ['REQUEST_RELEASE_APPROVAL",
            'd["rollback_seconds"] = None': "REVIEW [] ['PAUSE_CANARY",
            'd["canary"]["requests"] = 0': "REVIEW [] ['PAUSE_CANARY",
            'd["notes"]["rollback"] = ""': "REVIEW [] ['COMPLETE_RELEASE_NOTES",
            'd["failure"]["owner"] = ""': "REVIEW [] ['ASSIGN_INCIDENT_OWNER",
        }
        for edit, want in breaks.items():
            with self.subTest(edit):
                self.assertIn(f"VERDICT {want}", self.verdict(edit), "the reviewer must read this evidence")

    @needs_content_py
    def test_the_rehearsal_log_and_the_provenance_hold_the_answers(self) -> None:
        code = s44()["youDo"]["starterCode"]
        self.assertIn('ENSAYO = ["02:00:05 rollback iniciado", "02:01:20 digest previo sirviendo"]', code, "80 - 5 = 75 s")
        edited = mutated(code, ('WHEEL = b"ops_jobs 1.4.1"', 'WHEEL = b"ops_jobs 1.4.2"'))
        self.assertIn("provenance describe otro archivo", stdout_of(edited), "the provenance is a record, not a recomputation")

    def test_no_flag_is_typed_by_hand(self) -> None:
        code = s44()["youDo"]["starterCode"]
        self.assertNotIn("gate_case", code, "the three cases returned constants")
        self.assertNotIn('in {"READY", "BLOCKED"}', code, "an assert that cannot fail")

    def test_requirements_rubric_and_starter_agree(self) -> None:
        yd = s44()["youDo"]
        self.assertEqual(sum(int(r["weight"].rstrip("%")) for r in yd["rubric"]), 100, "the weights add up to 100")
        rubric = " ".join(r["criterion"] for r in yd["rubric"])
        for untaught in ("SLO", "observabilidad", "lineage"):
            self.assertNotIn(untaught, rubric, f"S44 does not teach {untaught}, so it cannot grade it")
        reqs = " ".join(yd["requirements"])
        for token in ("READY", "BLOCKED", "REVIEW"):
            self.assertIn(token, reqs, f"the requirements name {token}")
            self.assertIn(token, yd["starterCode"], f"the starter can produce {token}")


class TheExamTeachesWhatTheSectionDoes(unittest.TestCase):
    CONCEPTS = [c for c in ("lint-types-tests-matrix", "caches-artifacts-conditions", "min-perms-pin-secret-scan",
                            "sbom-provenance-attest", "envs-approvals", "migrations-canary-rollback",
                            "branch-review-release-notes", "failure-handling-audit-evidence") for _ in range(3)]
    #: Rewritten in test_proposal16_keys, which pins their wording; "solo" stays in their distractors.
    KEPT = ("Condiciones if: en jobs evitan:", "Separar secrets por environment evita:")
    ABSOLUTE = re.compile(r"\b(siempre|nunca|jam[aá]s|todos?|todas?|ning[uú]n[oa]?|nada|solo|[uú]nicamente)\b", re.I)
    STOP = set("el la los las un una lo al del a con contra de desde en entre hacia hasta para por segun sin sobre "
               "y e o u ni pero que no mas muy como cuando si su sus se es son ser esta este esa ese cual qué".split())

    def bank(self) -> list[dict]:
        return exam_bank.bank_for("multimodal")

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
                if q["question"] not in self.KEPT:
                    self.assertFalse(any(self.ABSOLUTE.search(o) for o in q["options"]), "an absolute in an option is a cue")

    def test_items_the_review_named(self) -> None:
        blob = json.dumps(self.bank(), ensure_ascii=False)
        for gone in ("El diseño de logo", "Salarios del equipo", "Memes del canal", "Autorización de fraude", "F1 de RAG",
                     "continuous recklessness", "Matrix = multi-env checks", "Forzar match de entidades"):
            with self.subTest(gone):
                self.assertNotIn(gone, blob, f"{gone!r} came back")

    def test_the_canary_item_uses_the_numbers_of_the_lesson(self) -> None:
        hits = [q for q in self.bank() if "falla el 8 %" in q["question"]]
        self.assertEqual(len(hits), 1, "one item on a canary hidden by the total")
        self.assertIn("Volver al digest previo", hits[0]["options"][hits[0]["correctIndex"]], "the canary's own rate decides")
        self.assertIn("error: total 0.009 seguir", block("S44-T3-B")["code"]["output"], "the lesson runs the same mistake")


if __name__ == "__main__":
    unittest.main()
