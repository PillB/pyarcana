'''Proposal 16, S45 (cloud, storage, queues and infrastructure): the findings of the review.

The file is named `iac` from an older ordering; the section teaches a background job that survives a restart.
The review found six shapes of defect.

First, code that contradicted the lesson. The dedup example recorded the key before doing the work, so a crash
lost the report that the section promised to keep; and the redelivery function said an ack at 45 s saves a message
whose visibility timeout is 30 s, when the queue had already shown it to another worker.

Second, a Dockerfile example that does not start: `CMD ['python', 'main.py']` is not JSON, so Docker hands it to the
shell; there was no WORKDIR, and the code was copied before the dependencies, against S43.

Third, a You Do about durable state that kept it in dictionaries, never used its own IAM and egress constants, and
declared the restore tested with a flag.

Fourth, fixtures that let a wrong answer through: one passing record in each E1, and one adverse record that broke
every rule at once in each E2 and E3. The T2-B solution hard-coded that two messages were processed.

Fifth, warnings with no running counterexample, and results printed as constants (`network private`).

Sixth, an exam bank whose key was the longest option, always second, beside joke distractors, with one-line
explanations, some of them in English.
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
SECTION = ROOT / "src" / "lib" / "course" / "sections" / "s45-iac.ts"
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
const section = mod.section45 ?? mod.default?.section45;
if (!section) throw new Error('section45 not found in ' + Object.keys(mod).join(','));
console.log(JSON.stringify(section));
"""


@lru_cache(maxsize=None)
def s45() -> dict:
    script = DUMP.format(path=str(SECTION))
    done = subprocess.run(["node", "--import", "tsx", "--input-type=module", "-e", script],
                          cwd=ROOT, capture_output=True, text=True, timeout=300)
    if done.returncode != 0:
        raise RuntimeError("could not read S45 through tsx: " + done.stderr[-800:])
    return json.loads(done.stdout)


def block(subtopic: str) -> dict:
    hits = [b for b in s45()["theory"] if b.get("subtopicId") == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one theory block {subtopic!r}, found {len(hits)}")
    return hits[0]


def titled(title: str) -> dict:
    hits = [b for b in s45()["theory"] if (b.get("code") or {}).get("title") == title]
    if len(hits) != 1:
        raise AssertionError(f"expected one theory block with code {title!r}, found {len(hits)}")
    return hits[0]


def prose(b: dict) -> str:
    return " ".join(b["paragraphs"]) + " " + b.get("callout", {}).get("content", "")


def exercise(ex_id: str) -> dict:
    hits = [e for e in s45()["weDo"]["steps"] if e.get("id") == ex_id]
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
    """Code that shows the right way: theory, demos, solutions and the You Do starter."""
    out = [(b["code"]["title"], b["code"]["code"]) for b in s45()["theory"] if b.get("code")]
    out += [(d["demoId"], d["code"]["code"]) for d in s45()["iDo"]["steps"]]
    out += [(e["id"], e["solutionCode"]["code"]) for e in s45()["weDo"]["steps"]]
    out.append(("youDo", s45()["youDo"]["starterCode"]))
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
    """Empty when the planted mistake shows (the run fails or the output differs from the pin)."""
    done = run_py(mutated_code)
    if done.returncode != 0 or done.stdout.rstrip("\n") != pinned.rstrip("\n"):
        return ""
    return "exit 0 and the pinned output:\n" + done.stdout[-400:]


#: A printed constant posing as a result: `print("network", "private")` or `print("ok", True)`.
LITERAL_RESULT = re.compile(r'print\(\s*"[^"]+",\s*(True|False|"[^"]*")\s*\)')
#: An exec-form instruction, wherever it is written.
EXEC_FORM = re.compile(r"\b(?:CMD|ENTRYPOINT) (\[[^\]]*\])")


def exec_forms(text: str) -> list[str]:
    return EXEC_FORM.findall(text)


def is_json_array(value: str) -> bool:
    try:
        return isinstance(json.loads(value), list)
    except json.JSONDecodeError:
        return False


class EveryPinRuns(unittest.TestCase):
    @needs_content_py
    def test_theory_and_demo_code_prints_its_pinned_output(self) -> None:
        snippets = [(b["code"]["title"], b["code"]) for b in s45()["theory"] if b.get("code")]
        snippets += [(d["demoId"], d["code"]) for d in s45()["iDo"]["steps"]]
        # A floor, not a ceiling: it catches a lost example without blocking an added one.
        self.assertGreaterEqual(len(snippets), 19, f"a theory or demo example was lost: {[n for n, _ in snippets]}")
        for name, code in snippets:
            with self.subTest(name):
                self.assertEqual(stdout_of(code["code"]), code["output"].rstrip("\n"),
                                 f"{name} no longer prints its pin; run the code and paste what it prints")

    @needs_content_py
    def test_every_solution_hits_its_pin_and_no_starter_does(self) -> None:
        for e in s45()["weDo"]["steps"]:
            with self.subTest(e["id"]):
                pin = e["solutionCode"]["output"].rstrip("\n")
                self.assertEqual(stdout_of(e["solutionCode"]["code"]), pin, f"{e['id']} solution misses its pin")
                done = run_py(e["starterCode"]["code"])
                self.assertEqual(done.returncode, 0, f"{e['id']} starter must run so the learner can compare: {done.stderr[-300:]}")
                self.assertNotEqual(done.stdout.rstrip("\n"), pin, f"{e['id']}: the starter already prints the expected output")

    def test_no_shown_code_prints_a_constant_as_a_result(self) -> None:
        for name, code in shown_code():
            with self.subTest(name):
                self.assertNotRegex(code, LITERAL_RESULT, f"{name} prints a constant as if it were a check")
        # Negative control: the lines this section used to print match the pattern.
        for old in ('print("network", "private")', 'print("order", "per_partition")', 'print("backup", "daily")'):
            self.assertRegex(old, LITERAL_RESULT, "the pattern no longer catches the shape it guards")


class TheDockerfileStarts(unittest.TestCase):
    """Docker's reference: the exec form is parsed as a JSON array, so it needs double quotes."""

    def test_every_exec_form_is_json_except_the_labelled_mistake(self) -> None:
        code = titled("docker_exec_form.py")["code"]["code"]
        wrong, right = code.split("# Error")[1].split("# Corrección")
        self.assertEqual([is_json_array(v) for v in exec_forms(wrong)], [False], "the labelled mistake must be the broken form")
        self.assertEqual([is_json_array(v) for v in exec_forms(code.split("# Error")[0] + right)], [True], "the Dockerfile shown starts")
        for text in learner_strings(s45()):
            for value in exec_forms(text):
                self.assertTrue(is_json_array(value), f"this exec form does not start the program: {value}")
        # Negative control: the line the lesson used to teach.
        self.assertFalse(is_json_array(exec_forms("CMD ['python', 'main.py']")[0]), "single quotes are not JSON")

    def test_the_dockerfile_follows_s43(self) -> None:
        code = titled("docker_exec_form.py")["code"]["code"]
        lines = re.search(r'DOCKERFILE = """(.*?)"""', code, re.S).group(1).splitlines()
        where = {text: i for i, text in enumerate(lines)}
        self.assertLess(where["WORKDIR /app"], where["COPY requirements.txt ."], "without WORKDIR pip looks in /")
        self.assertLess(where["RUN pip install -r requirements.txt"], where["COPY . ."], "dependencies go before the code")
        self.assertLess(where["USER 10001"], len(lines) - 1, "the process must not run as root")
        self.assertTrue(lines[-1].startswith("CMD "), "the start command comes last")

    def test_an_ingress_needs_a_controller(self) -> None:
        text = prose(titled("docker_exec_form.py"))
        self.assertIn("no tiene efecto si el clúster no tiene un controlador", text, "kubernetes.io, Ingress prerequisites")
        self.assertIn("comparte el núcleo del sistema operativo", text, "a container is not identical on any machine")


class WarningsRun(unittest.TestCase):
    """B8: each technique shows the mistake and its fix, and both outputs are pinned."""

    TITLES = ("object_relational_cache.py", "read_after_write.py", "consistency_lifecycle_backups.py", "queue_event_delivery.py",
              "dedup_ordering_dlq.py", "compute_autoscale_net.py", "docker_exec_form.py", "iam_private_egress.py",
              "declarative_config_envs.py", "cost_quotas_recovery_portability.py")

    def test_every_technique_labels_and_prints_both_halves(self) -> None:
        for title in self.TITLES:
            code = titled(title)["code"]
            with self.subTest(title):
                self.assertIn("# Error", code["code"], f"{title} warns without showing the mistake")
                self.assertIn("# Corrección", code["code"], f"{title} shows no fix")
                self.assertRegex(code["output"], r"(?m)^error:", f"{title}: the mistake must print its effect")
                self.assertRegex(code["output"], r"(?m)^correccion:", f"{title}: the fix must print")

    @needs_content_py
    def test_a_crash_after_recording_the_key_loses_the_report(self) -> None:
        code = titled("dedup_ordering_dlq.py")["code"]
        self.assertIn("error: ['caido', 'dup', 'dup'] reportes 0", code["output"], "recording first loses the work")
        self.assertIn("correccion: ['caido', 'new', 'dup'] reportes 1", code["output"], "one transaction keeps it")
        split = mutated(code["code"], ('        with db:  # si algo falla aquí dentro, SQLite deshace todo\n'
                                       '            db.execute("INSERT INTO vistos VALUES (?)", (key,))\n',
                                       '        with db:\n            db.execute("INSERT INTO vistos VALUES (?)", (key,))\n        with db:\n'))
        self.assertIn("correccion: ['caido', 'dup', 'dup'] reportes 0", stdout_of(split), "two transactions bring the loss back")

    @needs_content_py
    def test_a_late_ack_does_not_stop_the_redelivery(self) -> None:
        code = titled("queue_event_delivery.py")["code"]
        self.assertIn("ack 45 reaparece True", code["output"], "the message was visible again at second 30")
        old = mutated(code["code"], ("ack_s is None or ack_s >= visibility_timeout_s", "ack_s is None"))
        self.assertIn("ack 45 reaparece False", stdout_of(old), "the old rule: any ack counts, however late")

    @needs_content_py
    def test_the_rpo_is_judged_by_the_worst_age(self) -> None:
        code = titled("consistency_lifecycle_backups.py")["code"]["output"]
        self.assertIn("error: ensayo aprobado True\nerror: falla en la hora 23 False", code, "a lucky drill hides the cadence")
        self.assertIn("copia cada 24 h False\ncorreccion: copia cada 4 h True", code, "the full interval decides")

    @needs_content_py
    def test_a_permission_names_the_resource(self) -> None:
        code = titled("iam_private_egress.py")["code"]
        self.assertIn("error: escribir en backups-iqu True\ncorreccion: escribir en backups-iqu False", code["output"],
                      "checking only the action opens the backups bucket")


class TheTextAgreesWithTheCode(unittest.TestCase):
    def test_only_linearizable_covers_every_reader(self) -> None:
        text = prose(titled("read_after_write.py"))
        self.assertIn("**linealizable**", text, "seeing any write at once is linearizability")
        self.assertNotIn("monotónica", text, "monotonic reads only promise not to go back in time")

    def test_figures_use_the_numbers_of_the_lesson(self) -> None:
        data = (ROOT / "src/components/course/figures/data/misc.ts").read_text(encoding="utf-8")
        rto = data[data.index("'S45-rto-vs-rollback'"):][:900]
        self.assertIn("boundaryAt: 30, boundaryLabel: 'RTO 30 min'", rto, "the lesson's RTO is 30 min, the figure said 15")
        self.assertEqual(block("S45-T1-B")["figure"]["id"], "S45-backup-cadence", "the cadence figure sits on backups")
        self.assertEqual(titled("read_after_write.py")["figure"]["id"], "S45-consistency-by-op", "consistency draws consistency")
        self.assertNotIn("figure", block("S45-T1-A"), "the consistency figure was attached to the choice of store")

    def test_the_worker_can_write_what_it_produces(self) -> None:
        """The old policy allowed object:get and queue:ack to a worker whose job was to write a report."""
        for sub in ("S45-T3-B-E1", "S45-T3-B-E2", "S45-T3-B-E3"):
            self.assertIn('("object:put", "reports-iqu")', exercise(sub)["solutionCode"]["code"], f"{sub}: the worker writes")

    def test_a_public_network_is_not_answered_with_backpressure(self) -> None:
        for level in ("E1", "E2", "E3"):
            self.assertNotIn("private", exercise(f"S45-T3-A-{level}")["solutionCode"]["code"], "the network belongs to T3-B")

    def test_instructions_and_words(self) -> None:
        for e in s45()["weDo"]["steps"]:
            self.assertNotIn("debe devolver el PASS del contrato", e["instruction"], f"{e['id']}: false for every E3")
        for text in learner_strings(s45()):
            for word in ("DECLARE_DATA_LOSS_RISK", "breach", "fixture", "side-effect", "Alrededor de veinte horas", "~20 h"):
                with self.subTest(word):
                    self.assertNotIn(word, text, f"{word!r} came back in {text[:70]!r}")
            if "CP-N4-B" in text:
                self.assertIn("«Plataforma de Datos y ML en Producción» que cierras en S47", text, f"a bare id: {text[:80]!r}")

    def test_no_sentence_is_over_32_words(self) -> None:
        for text in learner_strings({k: v for k, v in s45().items() if k != "resources"}):
            for sentence in re.split(r"(?<=[.!?])[*»”)]*\s+|\n", text):
                self.assertLessEqual(len(sentence.split()), 32, f"split it (D1): {sentence!r}")


#: The conditions of each exercise family, as the solution writes them; `{r}` is the record's name.
RULES = {
    "S45-T1-A": ('{r}["blob_store"] == "object"', '{r}["transactions"] == "relational"', 'not {r}["cache_authoritative"]', '{r}["cache_ttl_s"] > 0'),
    "S45-T1-B": ('{r}["consistency"] == "read-after-write"', '{r}["backup_age_h"] <= {r}["rpo_h"]', '{r}["restore_minutes"] <= {r}["rto_minutes"]'),
    "S45-T2-A": ('{r}["delivery"] == "at-least-once"', '{r}["steps"][-1] == "ack"', '{{"save_artifact", "save_status"}} <= set({r}["steps"])',
                 '{r}["idempotency_key"] != ""', '{r}["backoff"]'),
    "S45-T2-B": ('len({r}["effects"]) == len(set({r}["effects"]))', 'set({r}["effects"]) | {r}["dlq_ids"] == set({r}["message_ids"])',
                 '{r}["effects"] == sorted({r}["effects"], key={r}["message_ids"].index)'),
    "S45-T3-A": ('{r}["workers"] <= {r}["quota_workers"]', '{r}["backlog"] <= {r}["workers"] * {r}["target_per_worker"]', '{r}["backpressure"]'),
    "S45-T3-B": ('{r}["requested"] in {r}["allowed"]', '{r}["private_path"]', '{r}["egress_host"] in {r}["egress_allow"]'),
    "S45-T4-A": ('{r}["declared_resources"] == {r}["planned_resources"]', '{r}["environment"] in {{"dev", "staging", "prod"}}',
                 'not {r}["secret_values_in_plan"]', '{r}["destructive_changes"] == 0'),
    "S45-T4-B": ('{r}["forecast_pen"] <= {r}["budget_pen"]', '{r}["quota_used"] <= {r}["quota_limit"]', '{r}["restore_tested"]', '{r}["portable_export"]'),
}

#: (exercise, old, new): plausible wrong answers beyond forgetting a rule.
MUTATIONS = [
    ("S45-T1-A-E1", 'record["cache_ttl_s"] > 0', 'record["cache_ttl_s"] >= 0'),
    ("S45-T1-B-E1", 'record["backup_age_h"] <= record["rpo_h"]', 'record["backup_age_h"] < record["rpo_h"]'),
    ("S45-T1-B-E1", 'record["restore_minutes"] <= record["rto_minutes"]', 'record["restore_minutes"] < record["rto_minutes"]'),
    ("S45-T2-A-E1", 'record["steps"][-1] == "ack"', '"ack" in record["steps"]'),
    ("S45-T2-B-E1", 'len(record["effects"]) == len(set(record["effects"]))', 'len(record["effects"]) <= len(record["message_ids"])'),
    ("S45-T3-A-E1", 'record["workers"] <= record["quota_workers"]', 'record["workers"] < record["quota_workers"]'),
    ("S45-T3-A-E1", 'record["backlog"] <= record["workers"] * record["target_per_worker"]',
     'record["backlog"] / record["workers"] <= record["target_per_worker"]'),
    ("S45-T3-B-E1", 'record["requested"] in record["allowed"]', 'record["requested"][0] in {a for a, _ in record["allowed"]}'),
    ("S45-T4-A-E1", 'record["declared_resources"] == record["planned_resources"]', 'record["declared_resources"] <= record["planned_resources"]'),
    ("S45-T4-B-E1", 'record["forecast_pen"] <= record["budget_pen"]', 'record["forecast_pen"] < record["budget_pen"]'),
    ("S45-T4-B-E1", 'record["quota_used"] <= record["quota_limit"]', 'record["quota_used"] < record["quota_limit"]'),
]


class ExercisesCatchTheUsualMistake(unittest.TestCase):
    def assert_caught(self, ex_id: str, old: str, new: str) -> None:
        code = exercise(ex_id)["solutionCode"]
        with self.subTest(ex_id, wrong=new[:60]):
            self.assertEqual(escaped(code["output"], mutated(code["code"], (old, new))), "",
                             "the planted mistake still prints the pinned output, so the exercise does not detect it. "
                             "Next step: add a case that breaks only the rule this mistake skips.")

    @needs_content_py
    def test_forgetting_any_rule_changes_the_output(self) -> None:
        for family, rules in RULES.items():
            for level, name in (("E1", "record"), ("E2", "record"), ("E3", "r")):
                for rule in rules:
                    self.assert_caught(f"{family}-{level}", rule.format(r=name), "True")

    @needs_content_py
    def test_other_plausible_mistakes_change_the_output(self) -> None:
        for ex_id, old, new in MUTATIONS:
            self.assert_caught(ex_id, old, new)

    @needs_content_py
    def test_none_is_missing_and_false_is_an_answer(self) -> None:
        check = "[campo for campo in CAMPOS if record.get(campo) is None]"
        for family in RULES:
            self.assert_caught(f"{family}-E2", check, "[campo for campo in CAMPOS if campo not in record]")
            if family != "S45-T1-B":  # its fields hold no 0, False or empty value
                self.assert_caught(f"{family}-E2", check, "[campo for campo in CAMPOS if not record.get(campo)]")

    @needs_content_py
    def test_e3_asks_for_broken_rules_before_holes(self) -> None:
        for family in RULES:
            code = exercise(f"{family}-E3")["solutionCode"]["code"]
            broken, hole = re.search(r"(    if any\(rota.*?\n        return \"\w+\"\n)(    if any\(record.*?\n        return \"\w+\"\n)", code).groups()
            self.assert_caught(f"{family}-E3", broken + hole, hole + broken)

    def test_the_verdict_cannot_be_a_constant(self) -> None:
        for e in s45()["weDo"]["steps"]:
            verdicts = Counter(line.split()[-1] for line in e["solutionCode"]["output"].splitlines())
            with self.subTest(e["id"]):
                self.assertGreaterEqual(len(verdicts), 2 if e["id"].endswith("E1") else 3, "a constant answer would pass")
                for token in verdicts:
                    self.assertIn(f"`{token}`", e["preamble"] + e["instruction"] + e["tests"], "the learner is told every token")

    @needs_content_py
    def test_the_planted_mistakes_passed_the_old_fixtures(self) -> None:
        """Negative control: on the records before this round, the same mistakes went unseen."""
        old_cases = [
            "print((4 < 6) == (4 <= 6))",  # the only good drill was far from both limits
            'print("queue" in {"queue"} and "object:get" in {"object:get", "queue:ack"})',  # no resource to get wrong
            'ids, done = ["m1", "m1", "m2"], {"m1", "m2"}\nprint(set(ids) == done and len(done) == 2)',  # `== 2` was the answer
        ]
        for code in old_cases:
            self.assertEqual(stdout_of(code), "True", "the old record could not tell the two answers apart")


#: The learner's work on the You Do, as edits to the starter.
YOUDO_SOLUTION = (
    ('    # Pendiente 1: si attempts llegó a max_attempts, guarda en dlq la clave, los intentos\n'
     '    #   y el motivo, y devuelve SEND_TO_DLQ.\n',
     '    if msg["attempts"] >= max_attempts:\n        with db:\n'
     '            db.execute("INSERT INTO dlq VALUES (?, ?, ?)", (key, msg["attempts"], msg["error"]))\n        return "SEND_TO_DLQ"\n'),
    ('    return "PENDIENTE"\n',
     '    (carpeta / key).write_bytes(msg["artifact_bytes"])\n    with db:\n'
     '        db.execute("INSERT INTO jobs VALUES (?, \'done\')", (key,))\n    return "ACK"\n'),
    ('    return 0\n',
     '    copia = sqlite3.connect(respaldo)\n    db.backup(copia)\n    copia.close()\n    copia = sqlite3.connect(respaldo)\n'
     '    total = copia.execute("SELECT count(*) FROM jobs WHERE status = \'done\'").fetchone()[0]\n    copia.close()\n    return total\n'),
    (', ("iam:admin", "*")}', '}'),
    ('{"api.internal", "unknown.example"}', '{"api.internal"}'),
    ('BACKUP_EVERY_H = 6, 24', 'BACKUP_EVERY_H = 6, 4'),
)


class TheYouDoCanFail(unittest.TestCase):
    def solved(self) -> str:
        return mutated(s45()["youDo"]["starterCode"], *YOUDO_SOLUTION)

    @needs_content_py
    def test_the_starter_is_blocked_and_the_work_approves_it(self) -> None:
        first = stdout_of(s45()["youDo"]["starterCode"]).splitlines()
        self.assertEqual(first[0], "CASO-IQU-045 BLOQUEADO 10", "the starter lists what is left to do")
        self.assertEqual(len(first), 11, "one line per pending check")
        self.assertEqual(stdout_of(self.solved()), "CASO-IQU-045 APROBADO 0", "the taught pieces are enough")

    @needs_content_py
    def test_each_shortcut_is_blocked(self) -> None:
        shortcuts = {
            "ack without the row": ('        db.execute("INSERT INTO jobs VALUES (?, \'done\')", (key,))\n', "        pass\n"),
            "row not committed": ('    with db:\n        db.execute("INSERT INTO jobs', '    if True:\n        db.execute("INSERT INTO jobs'),
            "row without the file": ('    (carpeta / key).write_bytes(msg["artifact_bytes"])\n', ""),
            "poison dropped": ('            db.execute("INSERT INTO dlq VALUES (?, ?, ?)", (key, msg["attempts"], msg["error"]))\n', "            pass\n"),
            "copy never made": ("    db.backup(copia)\n", '    copia.execute("CREATE TABLE jobs (key TEXT, status TEXT)")\n'),
            "admin kept": ('("queue:ack", "jobs")}', '("queue:ack", "jobs"), ("iam:admin", "*")}'),
            "daily backup": ("BACKUP_EVERY_H = 6, 4", "BACKUP_EVERY_H = 6, 24"),
            "no backups at all": ("BACKUP_EVERY_H = 6, 4", "BACKUP_EVERY_H = 6, 0"),
            "empty backup": ("    db.backup(copia)\n    copia.close()\n    copia = sqlite3.connect(respaldo)\n", "    copia.close()\n    return 1\n"),
            "row before the file": ('    (carpeta / key).write_bytes(msg["artifact_bytes"])\n    with db:\n        db.execute("INSERT INTO jobs VALUES (?, \'done\')", (key,))\n',
                                    '    with db:\n        db.execute("INSERT INTO jobs VALUES (?, \'done\')", (key,))\n    (carpeta / key).write_bytes(msg["artifact_bytes"])\n'),
            "ack permission removed": ('("queue:ack", "jobs")}', '("queue:nack", "jobs")}'),
            "spending over budget": ("= 410, 15, 30, 1000", "= 700, 15, 30, 1000"),
        }
        for name, edit in shortcuts.items():
            with self.subTest(name):
                self.assertIn("BLOQUEADO", stdout_of(mutated(self.solved(), edit)), f"{name} was approved")

    def test_requirements_rubric_and_starter_agree(self) -> None:
        yd = s45()["youDo"]
        self.assertEqual(sum(int(r["weight"].rstrip("%")) for r in yd["rubric"]), 100, "the rubric adds to 100")
        reqs = " ".join(yd["requirements"])
        for token in ("ACK", "SKIP_DUP", "SEND_TO_DLQ", "PAUSE_AND_INSPECT"):
            self.assertIn(token, reqs, f"the requirements name {token}")
            self.assertIn(token, yd["starterCode"], f"the starter checks {token}")
        self.assertNotIn("NotImplementedError", yd["starterCode"], "the starter runs and reports instead of raising")


class TheExamTeachesWhatTheSectionDoes(unittest.TestCase):
    CONCEPTS = [c for c in ("object-relational-cache", "consistency-lifecycle-backups", "queue-event-delivery", "dedup-ordering-dlq",
                            "compute-autoscale-net", "iam-private-egress", "declarative-config-envs",
                            "cost-quotas-recovery-portability") for _ in range(3)]
    ABSOLUTE = re.compile(r"\b(siempre|nunca|jam[aá]s|todos?|todas?|ning[uú]n[oa]?|nada|solo|[uú]nicamente)\b", re.I)
    STOP = set("el la los las un una lo al del a con contra de desde en entre hacia hasta para por segun sin sobre "
               "y e o u ni pero que no mas muy como cuando si su sus se es son ser esta este esa ese cual qué".split())
    #: Rewritten earlier for a wrong key (test_proposal16_keys.py) and kept word for word.
    KEPT = "Roles temporales (OIDC) son preferibles a:"

    def bank(self) -> list[dict]:
        return exam_bank.bank_for("iac")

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
        self.assertEqual(dict(places), {0: 6, 1: 6, 2: 6, 3: 6}, "the key was the second option in all 24 items")

    def test_the_key_does_not_echo_the_stem(self) -> None:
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
                if q["question"] != self.KEPT:
                    self.assertFalse(any(self.ABSOLUTE.search(o) for o in q["options"]), "an absolute in an option is a cue")

    def test_the_numbers_in_the_items_are_right(self) -> None:
        keys = {q["question"]: q["options"][q["correctIndex"]] for q in self.bank()}
        forecast = next(k for s, k in keys.items() if "700 PEN" in s)
        self.assertIn(str(round(700 / 15 * 30)), forecast, "700 spent on day 15 projects to 1400")
        self.assertIn(self.KEPT, keys, "the item fixed for its wrong key stays")
        self.assertIn("access key", keys[self.KEPT], "and keeps the fixed key")

    def test_the_jokes_are_gone(self) -> None:
        blob = json.dumps(self.bank(), ensure_ascii=False)
        for gone in ("El humor del equipo", "color del logo", "Implica fraude", "Probar parentesco", "Se logra con print()",
                     "correctIndex del banco", "Test restores.", "Usar solo UDP"):
            self.assertNotIn(gone, blob, f"{gone!r} came back")


if __name__ == "__main__":
    unittest.main()
