'''Proposal 16, S43 (containers and operational reproducibility): the findings of the review.

S43 teaches how to package and run the Trujillo service so it comes up the same on a clean machine: layer
order, pinned bases, a non-root user, secrets at run time, probes and SIGTERM, a Compose stack, two-step
migrations, a lock with hashes, two build stages, scanning and limits. The file name and the bank slug
(`llmops`) are historical.

First, the P1s. The demo of T4-A returned lock 'pinned' for the empty digest `sha256:`, and three exercises
accepted `sha256:abc`, while the theory says a digest has 64 hex digits. Reference solutions approved wrong
files: the restart count of a healthcheck counted as the application's retries, `ephemeral: tmp, db` passed,
the first USER line counted instead of the last, and any `contract` migration was rejected although the
theory calls it the second step. The You Do was four flags typed by hand, three cases that returned
constants, and an assert that could not fail.

Second, one adverse record broke every rule at once, so checking a single rule printed the pinned output.
Third, code that compared a value with itself (`digest_a == digest_b`), warnings with no running
counterexample (B8), a Dockerfile and a compose.yaml the learner must write and was never shown, and two
figures attached to other subtopics.
Fourth, the exam bank: every key at index 1, the longest option in nearly every item, joke distractors, and
one-line explanations.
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
SECTION = ROOT / "src" / "lib" / "course" / "sections" / "s43-llmops.ts"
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
const section = mod.section43 ?? mod.default?.section43;
if (!section) throw new Error('section43 not found in ' + Object.keys(mod).join(','));
console.log(JSON.stringify(section));
"""


@lru_cache(maxsize=None)
def s43() -> dict:
    script = DUMP.format(path=str(SECTION))
    done = subprocess.run(["node", "--import", "tsx", "--input-type=module", "-e", script],
                          cwd=ROOT, capture_output=True, text=True, timeout=300)
    if done.returncode != 0:
        raise RuntimeError("could not read S43 through tsx: " + done.stderr[-800:])
    return json.loads(done.stdout)


def block(subtopic: str) -> dict:
    hits = [b for b in s43()["theory"] if b.get("subtopicId") == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one theory block {subtopic!r}, found {len(hits)}")
    return hits[0]


def prose(subtopic: str) -> str:
    b = block(subtopic)
    return " ".join(b["paragraphs"]) + " " + b.get("callout", {}).get("content", "")


def demo(subtopic: str) -> dict:
    hits = [d for d in s43()["iDo"]["steps"] if d["subtopicId"] == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one demo for {subtopic!r}, found {len(hits)}")
    return hits[0]


def exercise(ex_id: str) -> dict:
    hits = [e for e in s43()["weDo"]["steps"] if e.get("id") == ex_id]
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
    out = [(b.get("subtopicId") or b["heading"], b["code"]["code"]) for b in s43()["theory"] if b.get("code")]
    out += [(d["demoId"], d["code"]["code"]) for d in s43()["iDo"]["steps"]]
    out += [(e["id"], e["solutionCode"]["code"]) for e in s43()["weDo"]["steps"]]
    out.append(("youDo", s43()["youDo"]["starterCode"]))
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
        snippets = [(b.get("subtopicId") or b["heading"], b["code"]) for b in s43()["theory"]
                    if b.get("code", {}).get("language") == "python"]
        snippets += [(d["demoId"], d["code"]) for d in s43()["iDo"]["steps"]]
        # A floor, not a ceiling: it catches a lost example without blocking an added one.
        self.assertGreaterEqual(len(snippets), 17, f"a theory or demo example was lost: {[n for n, _ in snippets]}")
        for name, code in snippets:
            with self.subTest(name):
                self.assertEqual(stdout_of(code["code"]), code["output"].rstrip("\n"),
                                 f"{name} no longer prints its pin; run the code and paste what it prints")

    @needs_content_py
    def test_every_solution_hits_its_pin_and_no_starter_does(self) -> None:
        for e in s43()["weDo"]["steps"]:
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
        self.assertRegex('print("root_uid_ok", False)', LITERAL_FLAG, "the pattern no longer catches the shape it guards")


class DigestsAreWhole(unittest.TestCase):
    """The lead of this review: a digest is `sha256:` and 64 hex digits, in every block, demo and exercise."""

    def test_the_prefix_is_never_the_check(self) -> None:
        for name, code in shown_code():
            with self.subTest(name):
                lines = [x for x in code.splitlines() if 'startswith("sha256:")' in x and "error:" not in x]
                self.assertEqual(lines, [], f"{name} accepts `sha256:` with no digits")

    @needs_content_py
    def test_the_demo_calls_short_locks_floating(self) -> None:
        d = demo("S43-T4-A")
        out = d["code"]["output"]
        self.assertIn("sha256: largo 7 floating", out, "an empty digest was `pinned`")
        self.assertIn("sha256:abc largo 10 floating", out, "a three-digit digest was `pinned`")
        self.assertRegex(out, r"largo 71 pinned", "one real digest is accepted")
        self.assertNotIn("builder_has_compilers", d["code"]["code"], "that name was printed without looking for a compiler")
        old = mutated(d["code"]["code"], ('completo = re.fullmatch(r"sha256:[0-9a-f]{64}", lock_hash)',
                                          'completo = lock_hash.startswith("sha256:")'))
        self.assertIn("sha256: largo 7 pinned", stdout_of(old), "negative control: this was the defect")

    def test_no_fixture_passes_a_fake_digest_as_good(self) -> None:
        for name, code in shown_code():
            with self.subTest(name):
                self.assertNotIn("sha256:demo", code, f"{name} shows `sha256:demo` as a digest")
        for text in learner_strings(s43()):
            self.assertNotIn("digest o tag", text, f"a tag is not a pin: {text[:90]!r}")

    def test_no_image_reference_has_two_tags(self) -> None:
        for name, code in shown_code() + [(e["id"], e["starterCode"]["code"]) for e in s43()["weDo"]["steps"]]:
            with self.subTest(name):
                self.assertNotRegex(code, r"python:3\.12-slim:latest", f"{name}: Docker cannot parse that reference")


class WarningsRun(unittest.TestCase):
    """B8: each technique block shows the mistake and its fix, and both outputs are pinned."""

    def test_every_block_labels_and_prints_both_halves(self) -> None:
        for sub in [f"S43-T{t}-{s}" for t in "1234" for s in "AB"]:
            code = block(sub)["code"]
            with self.subTest(sub):
                self.assertIn("# Error", code["code"], f"{sub} warns without showing the mistake")
                self.assertIn("# Corrección", code["code"], f"{sub} shows no fix")
                self.assertRegex(code["output"], r"(?m)^error:", f"{sub}: the mistake must print its effect")
                self.assertRegex(code["output"], r"(?m)^correccion:", f"{sub}: the fix must print")

    @needs_content_py
    def test_the_layer_order_changes_what_is_rebuilt(self) -> None:
        code = block("S43-T1-A")["code"]
        swapped = mutated(code["code"], ('estable = ["base", "lock", "deps", "source"]', 'estable = ["base", "source", "lock", "deps"]'))
        self.assertIn("correccion: rehace ['source', 'lock', 'deps']", stdout_of(swapped), "the model must react to the order")

    @needs_content_py
    def test_a_deleted_secret_stays_in_its_layer(self) -> None:
        out = block("S43-T2-A")["code"]["output"]
        self.assertIn("error: se ve en el contenedor False", out, "the final view hides .env")
        self.assertIn("error: sigue en una capa True", out, "the layer that copied it keeps it")

    @needs_content_py
    def test_the_drain_demo_uses_a_real_signal(self) -> None:
        code = demo("S43-T2-B")["code"]
        deaf = mutated(code["code"], ("signal.signal(signal.SIGTERM, al_recibir_sigterm)", "signal.signal(signal.SIGTERM, signal.SIG_IGN)"))
        self.assertIn("rechazadas []", stdout_of(deaf), "without the handler the late request is accepted")


class TheTextAgreesWithTheCode(unittest.TestCase):
    def test_figures_sit_beside_what_they_draw(self) -> None:
        self.assertEqual(block("S43-T1-A")["figure"]["id"], "S43-image-layers", "the layer figure was on T1-B")
        self.assertNotIn("figure", block("S43-T1-B"), "bases and users have no layer figure")
        self.assertEqual(block("S43-T4-A")["figure"]["id"], "S43-multistage", "the two-stage figure was on T1-A")

    def test_the_files_the_project_asks_for_are_shown(self) -> None:
        shown = {b["code"]["title"]: b for b in s43()["theory"] if b.get("code")}
        for title in ("Dockerfile", "compose.yaml", "evidencia.sh"):
            self.assertIn(title, shown, f"the You Do needs a {title} example")
        dockerfile = shown["Dockerfile"]["code"]["code"]
        for word in ("FROM", "WORKDIR", "COPY", "RUN", "ENV", "USER", "CMD"):
            self.assertRegex(dockerfile, rf"(?m)^{word} ", f"{word} is used later")
            self.assertRegex(dockerfile, rf"(?m)^# .*{word}|^# El código", f"{word} is not explained")

    def test_liveness_does_not_ask_the_database(self) -> None:
        self.assertIn("liveness no pregunta por la base de datos", prose("S43-T2-B"), "say why the two probes differ")

    def test_zero_means_no_limit(self) -> None:
        self.assertIn("un límite de 0 significa **sin límite**", prose("S43-T4-B"), "the rule needs its reason")

    def test_contract_is_judged_by_use_not_by_name(self) -> None:
        for ex_id in ("S43-T3-B-E1", "S43-T3-B-E2", "S43-T3-B-E3"):
            with self.subTest(ex_id):
                self.assertRegex(exercise(ex_id)["solutionCode"]["output"], r"contract_a_tiempo (PASS|CONTINUE)",
                                 "the theory calls contract the second step, so a timely one passes")

    def test_no_authoring_residue(self) -> None:
        for e in s43()["weDo"]["steps"]:
            with self.subTest(e["id"]):
                self.assertNotIn("debe devolver el PASS del contrato", e["instruction"], "E3 never prints PASS")
                self.assertNotIn("satisface un predicado de dominio real", e["tests"], "it does not say what is tested")
        text = " ".join(learner_strings(s43()))
        for word in ("breach", "happy path", "triage", "trias ", "learner", "Gate de promoción", "Governed Python"):
            with self.subTest(word):
                at = text.find(word)
                self.assertEqual(at, -1, f"unglossed or internal word {word!r}: …{text[max(0, at - 60):at + 60]}…")

    def test_the_capstone_id_comes_with_its_name(self) -> None:
        for text in learner_strings({k: v for k, v in s43().items() if k != "youDo"}) + [s43()["youDo"]["portfolioNote"]]:
            if "CP-N4-A" in text:
                self.assertIn("Plataforma de Servicio Python Gobernada", text, f"a bare id: {text[:80]!r}")

    def test_no_sentence_is_over_32_words(self) -> None:
        for text in learner_strings({k: v for k, v in s43().items() if k != "resources"}):
            for sentence in re.split(r"(?<=[.!?])[*»”)]*\s+|\n", text):
                with self.subTest(sentence[:40]):
                    self.assertLessEqual(len(sentence.split()), 32, f"split it (D1): {sentence!r}")


NONE = "record.get(k) is None"
FALSY = "not record.get(k)"
DIGEST_RULE = 're.fullmatch(r"sha256:[0-9a-f]{64}", '
DB_NOT_EPHEMERAL = '        and "db" not in record["ephemeral_volumes"]\n'
RESTORED = '        and record["restored_rows"] == record["rows"]\n'
IN_USE = 'not record["drops"] & record["columns_in_use"]\n        and '

#: (exercise, old, new): a plausible wrong answer planted in the solution; the pin must catch it.
MUTATIONS = [
    ("S43-T1-A-E1", 'pos["lock"] < pos["deps"] < pos["source"]', 'pos["deps"] < pos["source"]'),
    ("S43-T1-A-E1", 'pos["lock"] < pos["deps"] < pos["source"]', 'pos["lock"] < pos["source"]'),
    ("S43-T1-A-E1", '        and record["rebuilt"] == ["source"]\n', ""),
    ("S43-T1-A-E1", '        and len(set(record["deps_digests"])) == 1\n', ""),
    ("S43-T1-A-E2", NONE, "k not in record"),
    ("S43-T1-A-E2", 'pos["lock"] < pos["deps"] < pos["source"]', 'pos["deps"] < pos["source"]'),
    ("S43-T1-A-E2", '        and record["rebuilt"] == ["source"]\n', ""),
    ("S43-T1-A-E3", "linea.strip().startswith(inicio)", "inicio in linea"),
    ("S43-T1-A-E3", "    return None\n", "    return -1\n"),
    ("S43-T1-A-E3", " or not dockerfile.strip()", ""),
    ("S43-T1-B-E1", DIGEST_RULE + 'image.partition("@")[2]) is not None', '"@sha256:" in image'),
    ("S43-T1-B-E1", 'record["uid"] >= 1000', 'record["uid"] > 1000'),
    ("S43-T1-B-E1", 'record["uid"] >= 1000', 'record["uid"] != 0'),
    ("S43-T1-B-E1", '        and not record["capabilities"]\n', ""),
    ("S43-T1-B-E1", 'record["runtime_mb"] <= record["max_mb"]', 'record["runtime_mb"] < record["max_mb"]'),
    ("S43-T1-B-E2", NONE, FALSY),
    ("S43-T1-B-E2", NONE, "k not in record"),
    ("S43-T1-B-E2", '        and record["runtime_mb"] <= record["max_mb"]\n', ""),
    ("S43-T1-B-E3", "    uid = 0  # sin USER, el proceso corre como root\n", "    uid = 10001\n"),
    ("S43-T1-B-E3", "uid = int(usuario) if usuario.isdigit() else 0", "return int(usuario) if usuario.isdigit() else 0"),
    ("S43-T1-B-E3", '.partition(":")[0]', ""),
    ("S43-T1-B-E3", " or not all(fijada(image) for image in bases)", ""),
    ("S43-T2-A-E1", ' and not n.endswith("_FILE")', ""),
    ("S43-T2-A-E1", '{"SECRET", "PASSWORD", "TOKEN", "KEY"}', '{"SECRET", "PASSWORD"}'),
    ("S43-T2-A-E1", DB_NOT_EPHEMERAL, ""),
    ("S43-T2-A-E1", 'not hallados\n        and ', ""),
    ("S43-T2-A-E1", '        and "cache" in record["ephemeral_volumes"]\n', ""),
    ("S43-T2-A-E2", NONE, FALSY),
    ("S43-T2-A-E2", DB_NOT_EPHEMERAL, ""),
    ("S43-T2-A-E3", 'orden in ("ENV", "ARG")', 'orden == "ENV"'),
    ("S43-T2-A-E3", 'return ".env" in resto.split()', "return False"),
    ("S43-T2-A-E3", ' and not nombre.endswith("_FILE")', ""),
    ("S43-T2-B-E1", '        and record["healthz_db_down"] == 200\n', ""),
    ("S43-T2-B-E1", '        and record["readyz_db_down"] == 503\n', ""),
    ("S43-T2-B-E1", 'record["grace_seconds"] >= 20', 'record["grace_seconds"] > 20'),
    ("S43-T2-B-E1", '        and record["lost_requests"] == 0\n', ""),
    ("S43-T2-B-E2", NONE, FALSY),
    ("S43-T2-B-E2", 'record["private_network"]\n        and ', ""),
    ("S43-T2-B-E3", '("200" if linea["db_ok"] == "true" else "503")', '"200"'),
    ("S43-T2-B-E3", '("200" if linea["db_ok"] == "true" else "503")', '"503"'),
    ("S43-T2-B-E3", ' or int(linea["grace_seconds"]) < 20', ""),
    ("S43-T2-B-E3", 'return "CONTINUE" if ensayado else "DIAGNOSE_HEALTH_SIGNAL"', 'return "CONTINUE"'),
    ("S43-T3-A-E1", 'REQUIRED <= record["services"]\n        and ', ""),
    ("S43-T3-A-E1", 'REQUIRED <= record["services"]', 'REQUIRED == record["services"]'),
    ("S43-T3-A-E1", 'record["db_max_attempts"] > 1', 'record["db_max_attempts"] >= 1'),
    ("S43-T3-A-E1", '        and record["networks"]["db"] == {"back"}\n', ""),
    ("S43-T3-A-E1", 'record["networks"]["db"] == {"back"}', '"back" in record["networks"]["db"]'),
    ("S43-T3-A-E2", NONE, FALSY),
    ("S43-T3-A-E2", 'REQUIRED <= record["services"]\n        and ', ""),
    ("S43-T3-A-E3", 'linea.startswith("DB_MAX_ATTEMPTS:")', '"retries" in linea'),
    ("S43-T3-A-E3", " and not db_expuesta", ""),
    ("S43-T3-A-E3", " or not compose.strip()", ""),
    ("S43-T3-B-E1", IN_USE, 'record["migration"] == "expand"\n        and '),
    ("S43-T3-B-E1", IN_USE, ""),
    ("S43-T3-B-E1", RESTORED, ""),
    ("S43-T3-B-E1", '        and "db" not in record["ephemeral"]\n', ""),
    ("S43-T3-B-E2", NONE, FALSY),
    ("S43-T3-B-E2", RESTORED, ""),
    ("S43-T3-B-E3", '"db" in campos.get("ephemeral", "").split(", ")', 'campos.get("ephemeral", "").startswith("db")'),
    ("S43-T3-B-E3", ' or ensayo == "FAIL"', ""),
    ("S43-T3-B-E3", ' or ensayo == "FAIL"', ' or ensayo != "PASS"'),
    ("S43-T4-A-E1", DIGEST_RULE + "texto) is not None", 'texto.startswith("sha256:")'),
    ("S43-T4-A-E1", DIGEST_RULE + "texto) is not None", 'len(texto) > 7 and texto.startswith("sha256:")'),
    ("S43-T4-A-E1", '        and {"builder", "runtime"} <= set(record["stages"])\n', ""),
    ("S43-T4-A-E1", '        and not COMPILERS & set(record["runtime_tools"])\n', ""),
    ("S43-T4-A-E1", '        and not record["unlocked_deps"]\n', ""),
    ("S43-T4-A-E2", NONE, FALSY),
    ("S43-T4-A-E2", '        and not record["unlocked_deps"]\n', ""),
    ("S43-T4-A-E3", 'final = dockerfile.split("FROM ")[-1]', "final = dockerfile"),
    ("S43-T4-A-E3", '        and "COPY --from=builder" in final\n', ""),
    ("S43-T4-A-E3", 'all(es_digest(base.partition("@")[2]) for base in bases)\n        and ', ""),
    ("S43-T4-A-E3", '"CONTINUE" if es_digest(lock_hash) else "BLOCK_UNPINNED_BUILD"', '"CONTINUE"'),
    ("S43-T4-B-E1", '0 < record["memory_limit_mb"] <= 512', 'record["memory_limit_mb"] <= 512'),
    ("S43-T4-B-E1", '0 < record["memory_limit_mb"] <= 512', '0 < record["memory_limit_mb"]'),
    ("S43-T4-B-E1", '0 < record["memory_limit_mb"] <= 512', '0 < record["memory_limit_mb"] < 512'),
    ("S43-T4-B-E1", '0 < record["cpu_limit"] <= 1.0', 'record["cpu_limit"] <= 1.0'),
    ("S43-T4-B-E1", '        and record["logs_redacted"]\n', ""),
    ("S43-T4-B-E2", NONE, "k not in record"),
    ("S43-T4-B-E2", NONE, FALSY),
    ("S43-T4-B-E3", "return None  # ilegible cuenta como ausente", "return 0.0"),
    ("S43-T4-B-E3", '"critical": lambda v: v == 0', '"critical": lambda v: v < 3'),
    ("S43-T4-B-E3", 'return "CONTINUE" if len(presentes) == len(REGLAS) else "TRIAGE_SCAN_FINDING"', 'return "CONTINUE"'),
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
        for e in s43()["weDo"]["steps"]:
            with self.subTest(e["id"]):
                verdicts = {line.split()[-1] for line in e["solutionCode"]["output"].splitlines()}
                self.assertGreaterEqual(len(verdicts), 2, "one verdict accepts a constant answer")

    @needs_content_py
    def test_the_planted_mistakes_passed_the_old_fixtures(self) -> None:
        """Negative control: on the files before this round, the same mistakes went unseen."""
        old_cases = [
            # the old solution read the healthcheck's retries as the application's
            ("t = 'services: api: worker: db: cache: healthcheck: retries: 3 front: back:'\n"
             "print('DB_MAX_ATTEMPTS' in t or 'retries' in t.lower())", "True"),
            # the old solution looked for one exact phrase
            ("print('ephemeral: db' not in 'ephemeral: tmp, db')", "True"),
            # the old solution accepted a prefix with no digest
            ("print('sha256:'.startswith('sha256:'))", "True"),
            # the only adverse record broke every rule, so checking the UID alone was enough
            ("good, bad = (10001, 118), (0, 490)\n"
             "full = [u >= 1000 and mb <= 150 for u, mb in (good, bad)]\n"
             "print(full == [u >= 1000 for u, _ in (good, bad)])", "True"),
        ]
        for code, pin in old_cases:
            with self.subTest(code[:40]):
                self.assertEqual(stdout_of(code), pin, "the old fixture no longer hides the mistake; recheck the control")


D1, D2 = "sha256:" + "3f" * 32, "sha256:" + "9c" * 32


def shown_file(title: str) -> str:
    text = next(b["code"]["code"] for b in s43()["theory"] if b.get("code", {}).get("title") == title)
    return text.replace("sha256:<64 hex>", D1)


def good_files() -> dict[str, str]:
    """The learner's six files, with the Dockerfile of T4-A and the compose.yaml the theory shows."""
    theory = block("S43-T4-A")["code"]["code"]
    dockerfile = theory.split('MULTI = f"""')[1].split('"""')[0].replace("{BASE_DIGEST}", D1)
    return {
        "Dockerfile": dockerfile,
        "requirements.lock": f"fastapi==0.115.6 --hash={D2}\nstarlette==0.41.3 --hash={D1}\n",
        "compose.yaml": shown_file("compose.yaml"),
        "runbook.md": "old_code_compatible: yes\nephemeral: tmp, cache\nbackup_restore_drill: PASS\n",
        "ensayo.txt": "build=1 deps_digest=9c4f\nbuild=2 deps_digest=9c4f\n"
                      "probe=/readyz db_ok=true status=200\nprobe=/readyz db_ok=false status=503\n"
                      "probe=/healthz db_ok=false status=200\nsignal=SIGTERM lost=0 grace_seconds=30\n",
        "escaneo.txt": "critical: 0\n",
    }


class TheYouDoCanFail(unittest.TestCase):
    def verdict(self, files: dict[str, str]) -> str:
        code = (s43()["youDo"]["starterCode"] + f"\narchivos = {files!r}\n"
                "print('VERDICT', *revisar_servicio(archivos))\n")
        return stdout_of(code).splitlines()[-1]

    @needs_content_py
    def test_the_starter_lists_its_own_faults(self) -> None:
        out = stdout_of(s43()["youDo"]["starterCode"])
        self.assertTrue(out.startswith("CASO-TRU-043 BLOCKED"), f"the drafts are broken on purpose: {out[:60]!r}")
        for motive in ("REBUILD_NONROOT: uid 0", "BLOCK_UNPINNED_BUILD: base sin digest", "TRIAGE_SCAN_FINDING"):
            self.assertIn(motive, out, "the reviewer names each fault")

    @needs_content_py
    def test_the_files_the_theory_shows_are_approved(self) -> None:
        """The Dockerfile and the compose.yaml of the lesson must pass the lesson's own reviewer."""
        self.assertEqual(self.verdict(good_files()), "VERDICT READY []", "a complete set of files is approved")
        # What pip-compile --generate-hashes writes: one package over several lines, more than one hash, a comment.
        files = good_files()
        digest = "sha256:" + "9c" * 32
        files["requirements.lock"] = f"fastapi==0.115.6 \\\n    --hash={digest} \\\n    --hash={digest}\n    # via -r requirements.in\n"
        self.assertEqual(self.verdict(files), "VERDICT READY []", "the reviewer must accept the tool's own output")
        for broken in (f"    --hash={digest[:20]}\n", "    --hash=\n"):
            files["requirements.lock"] = f"fastapi==0.115.6 \\\n    --hash={digest} \\\n{broken}"
            self.assertTrue(self.verdict(files).startswith("VERDICT BLOCKED"), f"a bad second hash passed: {broken!r}")

    @needs_content_py
    def test_each_fault_is_read_from_its_file(self) -> None:
        breaks = [
            ("Dockerfile", "USER 10001", "USER 10001\nUSER root", "BLOCKED"),
            ("Dockerfile", "@" + D1, "", "BLOCKED"),
            ("Dockerfile", "COPY src/ ./src/", "ENV DB_PASSWORD=demo\nCOPY src/ ./src/", "BLOCKED"),
            ("Dockerfile", "WORKDIR /app", "RUN apt-get install -y gcc", "BLOCKED"),
            ("requirements.lock", "==0.115.6", ">=0.115.6", "BLOCKED"),
            ("compose.yaml", "DB_MAX_ATTEMPTS", "LOG_LINES", "BLOCKED"),
            ("compose.yaml", "mem_limit: 512m", "mem_limit: 0m", "BLOCKED"),
            ("compose.yaml", '    volumes: ["db_data', '    x_volumes: ["db_data', "BLOCKED"),
            ("runbook.md", "tmp, cache", "tmp, db", "BLOCKED"),
            ("runbook.md", "PASS", "SKIPPED", "REVIEW"),
            ("ensayo.txt", "db_ok=false status=503", "db_ok=false status=200", "BLOCKED"),
            ("ensayo.txt", "build=2 deps_digest=9c4f", "build=2 deps_digest=71ab", "BLOCKED"),
            ("ensayo.txt", "signal=SIGTERM lost=0 grace_seconds=30", "", "REVIEW"),
            ("escaneo.txt", "critical: 0", "critical: 2", "BLOCKED"),
            ("escaneo.txt", "critical: 0", "critical: n/a", "REVIEW"),
        ]
        for name, old, new, want in breaks:
            files = good_files()
            self.assertIn(old, files[name], f"the anchor left {name}")
            files[name] = files[name].replace(old, new)
            with self.subTest(name, new=new[:40]):
                self.assertTrue(self.verdict(files).startswith(f"VERDICT {want} "), f"got {self.verdict(files)!r}")

    def test_nothing_is_typed_by_hand(self) -> None:
        code = s43()["youDo"]["starterCode"]
        self.assertNotIn("evidence", code, "READY came from four booleans")
        self.assertNotIn("def gate_case", code, "the three cases returned constants")
        self.assertNotIn('in {"READY", "BLOCKED"}', code, "an assert that cannot fail")

    def test_requirements_rubric_and_starter_agree(self) -> None:
        yd = s43()["youDo"]
        self.assertEqual(sum(int(r["weight"].rstrip("%")) for r in yd["rubric"]), 100, "the weights add up to 100")
        reqs = " ".join(yd["requirements"])
        for token in ("READY", "BLOCKED", "REVIEW", "ensayo.txt", "escaneo.txt", "runbook.md", "compose.yaml"):
            self.assertIn(token, reqs, f"the requirements name {token}")
            self.assertIn(token, yd["starterCode"], f"the starter uses {token}")


class TheExamTeachesWhatTheSectionDoes(unittest.TestCase):
    CONCEPTS = [c for c in ("dockerfile-layers-cache", "bases-nonroot-size", "config-secrets-volumes",
                            "net-health-signals", "api-worker-db-cache", "deps-migrations-ephemeral",
                            "locks-multistage", "scan-limits-debug") for _ in range(3)]
    ABSOLUTE = re.compile(r"\b(siempre|nunca|jam[aá]s|todos?|todas?|ning[uú]n[oa]?|nada|solo|[uú]nicamente)\b", re.I)
    STOP = set("el la los las un una lo al del a con contra de desde en entre hacia hasta para por segun sin sobre "
               "y e o u ni pero que no mas muy como cuando si su sus se es son ser esta este esa ese cual qué".split())

    def bank(self) -> list[dict]:
        return exam_bank.bank_for("llmops")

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
        for gone in ("color del logo", "GPU", "F1 de matching", "Typos de markdown", "Salarios", "README público",
                     "Un secret de AWS", "Least privilege en runtime"):
            with self.subTest(gone):
                self.assertNotIn(gone, blob, f"{gone!r} came back")
        secret = next(q for q in self.bank() if "contraseña legible" in q["question"])
        self.assertIn("COPY .env", secret["options"][secret["correctIndex"]], "a deleted file stays in its layer")
        old = next(q for q in self.bank() if "tres meses" in q["question"])
        self.assertIn("escanear otra vez", old["options"][old["correctIndex"]], "a clean scan is not a promise")


if __name__ == "__main__":
    unittest.main()
