'''Proposal 16 (batch 3), S32: the P1, P2 and P3 findings of the item-by-item review.

S32 teaches feature engineering without leakage: a feature catalog, missing indicators and the
z-score with train statistics, graph features, half-open time windows, transformers with
fit/transform, persisted state, a time-and-entity split, and the leakage, skew and version gate.
The review found four shapes.

First, three P1s that blocked or misled: a We Do starter that already printed `S32-T4-A PASS`
(its sizes were typed by hand), and a You Do whose acceptance asked for 2 events in the window
[2, 5) where a correct count gives 1, and for overlap 0 where a time split leaves E2 on both sides.

Second, a contradiction on the section's own subject: one block called re-estimating mu at serve
time leakage, another said it is skew and not leakage; the dictionary said entity overlap is split
contamination and not leakage, and four blocks called it "leakage de identidad"; the promote
callout mapped skew to REJECT_LEAKAGE.

Third, code that could not fail: `includes_t` filtered `ts < t` and then asked `ts == t`; a mode
that depended on set order; a printed literal `feature_set fs-v2`; We Do checks whose only
discriminator was a flag in the fixture, so a flag-only answer passed.

Fourth, terms used before they were taught (AUC, z-score, skew in the header) and an exam bank
whose key was the longest option in 22 of 24 items.
'''
from __future__ import annotations

import json
import os
import subprocess
import sys
import tempfile
import unittest
from functools import lru_cache
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SECTION = ROOT / "src" / "lib" / "course" / "sections" / "s32-microservices.ts"
sys.path.insert(0, str(ROOT / "scripts"))

import exam_bank  # noqa: E402

VENV_PY = ROOT / ".venv-content/bin/python"
if VENV_PY.exists():
    CONTENT_PY: Path | None = VENV_PY
elif os.environ.get("PYARCANA_PINNED_CONTENT_ENV") == "1":
    CONTENT_PY = Path(sys.executable)
else:
    CONTENT_PY = None
#: The snippets use only the standard library, but their pins are the 3.12 output the runtime audit
#: checks, so they run under the same interpreter and nowhere else.
needs_content_py = unittest.skipUnless(
    CONTENT_PY, "needs the pinned content interpreter (Python 3.12, the interpreter the pins were taken with)")

#: A dynamic import, read from the named export or from `default`: Node 20 (content-gates) exposes
#: a .ts module's exports in this CommonJS package only on `default`. See docs/agents/lessons.md.
DUMP = """
const mod = await import({path!r});
const section = mod.section32 ?? mod.default?.section32;
if (!section) throw new Error('section32 not found in ' + Object.keys(mod).join(','));
console.log(JSON.stringify(section));
"""


@lru_cache(maxsize=None)
def s32() -> dict:
    script = DUMP.format(path=str(SECTION))
    done = subprocess.run(["node", "--import", "tsx", "--input-type=module", "-e", script],
                          cwd=ROOT, capture_output=True, text=True, timeout=300, check=False)
    if done.returncode != 0:
        raise RuntimeError("could not read S32 through tsx: " + done.stderr[-800:])
    return json.loads(done.stdout)


def block(subtopic: str) -> dict:
    hits = [b for b in s32()["theory"] if b.get("subtopicId") == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one theory block {subtopic!r}, found {len(hits)}")
    return hits[0]


def prose(subtopic: str) -> str:
    b = block(subtopic)
    return " ".join(b["paragraphs"]) + " " + b.get("callout", {}).get("content", "")


def demo(subtopic: str) -> dict:
    hits = [d for d in s32()["iDo"]["steps"] if d["subtopicId"] == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one demo for {subtopic!r}, found {len(hits)}")
    return hits[0]


def exercise(ex_id: str) -> dict:
    hits = [e for e in s32()["weDo"]["steps"] if e.get("id") == ex_id]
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


def owned_prose() -> str:
    """Learner prose this round owns: everything but the self-check, which another thread owns."""
    owned = {k: v for k, v in s32().items() if k != "selfCheck"}
    return " ".join(learner_strings(owned))


def run_py(source: str) -> subprocess.CompletedProcess:
    if CONTENT_PY is None:
        raise unittest.SkipTest("needs the pinned content interpreter")
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp) / "snippet.py"
        path.write_text(source, encoding="utf-8")
        return subprocess.run([str(CONTENT_PY), "-I", str(path)], capture_output=True,
                              text=True, timeout=120, encoding="utf-8", cwd=tmp, check=False)


def run_with_hash_seed(source: str, seed: int) -> str:
    """Run without -I so PYTHONHASHSEED applies: the set-order defect depends on it."""
    if CONTENT_PY is None:
        raise unittest.SkipTest("needs the pinned content interpreter")
    env = {"PYTHONHASHSEED": str(seed), "PATH": os.environ.get("PATH", "")}
    done = subprocess.run([str(CONTENT_PY), "-c", source], capture_output=True, text=True,
                          timeout=60, env=env, check=False)
    return done.stdout.strip()


def stdout_of(source: str) -> str:
    done = run_py(source)
    if done.returncode != 0:
        raise AssertionError("snippet raised: " + done.stderr[-600:])
    return done.stdout.rstrip("\n")


def escaped(solution: str, pinned: str, mutated_code: str) -> str:
    """Empty when the planted mistake shows (the run fails or the output differs from the pin).

    Otherwise it is what the mutant printed, so a failure says which behaviour survived."""
    if mutated_code == solution:
        raise AssertionError("the mutation did not change the code")
    done = run_py(mutated_code)
    if done.returncode != 0 or done.stdout.rstrip("\n") != pinned.rstrip("\n"):
        return ""
    return "exit 0 and the pinned output:\n" + done.stdout[-400:]


def mutated(code: str, old: str, new: str) -> str:
    if code.count(old) != 1:
        raise AssertionError(f"mutation anchor found {code.count(old)} times: {old!r}")
    return code.replace(old, new)


def all_code() -> list[tuple[str, str]]:
    out = [(b.get("subtopicId", b["heading"]), b["code"]["code"]) for b in s32()["theory"] if b.get("code")]
    out += [(d["demoId"], d["code"]["code"]) for d in s32()["iDo"]["steps"]]
    for e in s32()["weDo"]["steps"]:
        out += [(e["id"] + " starter", e["starterCode"]["code"]), (e["id"], e["solutionCode"]["code"])]
    out.append(("youDo", s32()["youDo"]["starterCode"]))
    return out


class EveryPinRuns(unittest.TestCase):
    @needs_content_py
    def test_theory_and_demo_code_prints_its_pinned_output(self) -> None:
        snippets = [(b.get("subtopicId") or b["heading"], b["code"]) for b in s32()["theory"] if b.get("code")]
        snippets += [(d["demoId"], d["code"]) for d in s32()["iDo"]["steps"]]
        self.assertGreaterEqual(len(snippets), 16, f"a theory or demo example was lost: {[n for n, _ in snippets]}")
        for name, code in snippets:
            with self.subTest(name):
                self.assertEqual(stdout_of(code["code"]), code["output"].rstrip("\n"))

    @needs_content_py
    def test_every_solution_hits_its_pin_and_no_starter_does(self) -> None:
        """WEDO-19.1 (P1): the S32-T4-A-E1 starter printed the success line."""
        for e in s32()["weDo"]["steps"]:
            with self.subTest(e["id"]):
                pin = e["solutionCode"]["output"].rstrip("\n")
                self.assertEqual(stdout_of(e["solutionCode"]["code"]), pin)
                done = run_py(e["starterCode"]["code"])
                self.assertNotEqual((done.returncode, done.stdout.rstrip("\n")), (0, pin),
                                    "the starter already prints the expected output")

    @needs_content_py
    def test_the_old_t4a_starter_printed_the_answer(self) -> None:
        """Negative control for WEDO-19.1: the hand-typed sizes passed the old gate."""
        old = ('n_train, n_test, overlap = 1, 1, 0\nmeets = n_train >= 1 and n_test >= 1 and overlap == 0\n'
               'print("S32-T4-A", "PASS" if meets else "REJECT_ENTITY_OVERLAP")\n')
        self.assertEqual(stdout_of(old), "S32-T4-A PASS")

    def test_no_code_prints_a_literal(self) -> None:
        """THEORY-11.1, IDO-08.1: `print("feature_set", "fs-v2")` and `print("fitted", True)` carried no information."""
        for name, code in all_code():
            with self.subTest(name):
                self.assertNotRegex(code, r'print\(\s*"[a-z_]+",\s*(True|False|"fs-v\d")\s*\)')


class TheCodeDoesWhatTheProseSays(unittest.TestCase):
    @needs_content_py
    def test_includes_t_runs_the_counting_function_on_an_event_at_t(self) -> None:
        """THEORY-07.1, IDO-04.1: the check now fails when the window counts t."""
        th = block("S32-T2-B")["code"]
        self.assertIn("window_count([t], t, w) > 0", th["code"])
        broken = mutated(th["code"], "return sum(1 for ts in events if t - w <= ts < t)  # bien: half-open",
                         "return sum(1 for ts in events if t - w <= ts <= t)")
        self.assertIn("includes_t True", stdout_of(broken), "a closed window must flip includes_t")
        dm = demo("S32-T2-B")["code"]["code"]
        broken_demo = mutated(dm, "    return sum(1 for ts in events if t - w <= ts < t)",
                              "    return sum(1 for ts in events if t - w <= ts <= t)")
        self.assertIn("includes_t True", stdout_of(broken_demo))
        # Negative control: the old expression filtered ts < t, so it was False with a closed count.
        old = ("events, t, w = [1, 2, 3, 5], 5, 3\n"
               "count = sum(1 for ts in events if t - w <= ts <= t)\n"
               "print(count, any(ts == t for ts in events if t - w <= ts < t))\n")
        self.assertEqual(stdout_of(old), "3 False")

    @needs_content_py
    def test_the_mode_is_the_same_in_every_process(self) -> None:
        """THEORY-08.1, IDO-05.1: the tie and the None-majority cases."""
        code = block("S32-T3-A")["code"]["code"]
        runs = {run_with_hash_seed(code, seed) for seed in range(8)}
        self.assertEqual(len(runs), 1, f"the theory output changed with the hash seed: {runs}")
        self.assertIn("empate web", runs.pop())
        # Negative control: the old mode depended on set order and learned None.
        old = 'xs = ["web", "app"]\nprint(max(set(xs), key=xs.count))\n'
        self.assertGreater(len({run_with_hash_seed(old, seed) for seed in range(16)}), 1,
                           "the old max(set) mode was expected to change with the hash seed")
        self.assertEqual(stdout_of('xs = ["app", None, None]\nprint(max(set(xs), key=xs.count))\n'), "None")

    def test_the_z_score_is_defined_and_its_stats_come_from_train(self) -> None:
        """THEORY-05.2, 05.3, IDO-02.1."""
        self.assertIn("z = (x − μ) / σ", prose("S32-T1-B"))
        out = block("S32-T1-B")["code"]["output"].splitlines()
        self.assertEqual(out[0], "train {'fill': 2.0, 'mu': 2.0, 'sd': 2.0}")
        self.assertNotEqual(out[2].split(" ", 1)[1], out[4].split(" ", 1)[1],
                            "the refit counterexample must give other z values")
        self.assertIn("[0, 0, 4, 4]", demo("S32-T1-B")["preamble"])

    def test_leakage_and_skew_are_two_names_for_two_failures(self) -> None:
        """THEORY-05.1, THEORY-11.2: re-estimating at serve time is skew, and skew has its own code."""
        p = prose("S32-T1-B")
        self.assertNotIn("reestimarlos en serve es leakage o skew", p)
        self.assertNotIn("exactamente la fuga que la sección persigue", p)
        self.assertIn("eso es skew", p)
        self.assertIn("`REJECT_SKEW`", block("S32-T4-B")["callout"]["content"])
        self.assertNotIn("Si hay leaky o skew: `REJECT_LEAKAGE`", block("S32-T4-B")["callout"]["content"])
        self.assertEqual(block("S32-T4-B")["code"]["output"].splitlines()[2:],
                         ["REJECT_LEAKAGE", "REJECT_SKEW", "PROMOTE fs-v2"])

    def test_entity_overlap_is_called_split_contamination(self) -> None:
        """THEORY-03.1, THEORY-10.2, IDO-07.1 (selfCheck[2] is reported to its owner, not edited)."""
        text = owned_prose()
        self.assertNotIn("leakage de identidad", text)
        self.assertNotIn("group leakage", text)
        self.assertIn("contaminación del split", prose("S32-T4-A"))

    def test_the_split_block_shows_the_entity_exclusion(self) -> None:
        """THEORY-10.1, IDO-07.1, HEADER-01.2: the time-only split leaves overlap 1; the fix gives 0."""
        self.assertEqual(block("S32-T4-A")["code"]["output"].splitlines(), [
            "solo_tiempo n_train 2 n_test 2 overlap 1",
            "tiempo_y_entidad n_train 2 n_test 1 overlap 0 descartadas 1"])
        self.assertEqual(demo("S32-T4-A")["code"]["output"].splitlines()[0], "solo_tiempo overlap 1")
        self.assertIn("GroupKFold", prose("S32-T4-A"))

    def test_the_unknown_feature_is_rejected_on_screen(self) -> None:
        """IDO-01.1, THEORY-04.1."""
        self.assertTrue(block("S32-T1-A")["code"]["output"].endswith("serve REJECT_UNKNOWN_FEATURE ['unknown_feat']"),
                        "the theory catalog block must run the unknown-feature case")
        self.assertTrue(demo("S32-T1-A")["code"]["output"].endswith("serve REJECT_UNKNOWN_FEATURE ['unknown_feat']"),
                        "the catalog demo must run the unknown-feature case")
        self.assertNotIn("no son el string crudo", prose("S32-T1-A"))

    def test_the_pickle_warning_and_the_path_default_are_explained(self) -> None:
        """THEORY-09.1, THEORY-06.1, IDO-03.1."""
        self.assertIn("ejecuta código", prose("S32-T3-B"))
        self.assertIn("0 aristas significa que E1 y E9 son el mismo nodo", prose("S32-T2-A"))
        self.assertIn("0 aristas significa", demo("S32-T2-A")["why"])

    def test_each_figure_sits_on_its_topic(self) -> None:
        """THEORY-04.2: the fit/split figure goes with T1-B and the window figure with T2-B."""
        self.assertNotIn("figure", block("S32-T1-A"))
        self.assertEqual(block("S32-T1-B")["figure"]["id"], "S32-feature-pipeline")
        self.assertEqual(block("S32-T2-B")["figure"]["id"], "S32-leakage")


#: (exercise, old, new): the usual wrong answer, planted in the solution; the pin must catch it.
MUTATIONS = [
    ("S32-T1-A-E1", "catalog_ok = len(unknown) == 0", "catalog_ok = len(unknown) != 0"),
    ("S32-T1-A-E1", "[k for k in row if k not in known]", "[k for k in known if k not in row]"),
    ("S32-T1-B-E1", "z = [(x - mu) / sd for x in filled]", "z = [-0.5, 0.0, 0.5]"),
    ("S32-T2-A-E1", 'path_e2 = paths.get("E1-E2", 99)\npath_e9 = paths.get("E1-E9", 99)', "path_e2 = path_e9 = 99"),
    ("S32-T2-A-E2", '"label" in c or "decision" in c', '"label" in c'),
    ("S32-T2-A-E3", '"label" in c or "decision" in c', '"label" in c'),
    ("S32-T2-B-E1", "t - w <= ts < t", "t - w <= ts <= t"),
    ("S32-T2-B-E1", "t - w <= ts < t", "t - w < ts < t"),
    ("S32-T2-B-E2", 'record["count"] == half_open', 'record["count"] == 2'),
    ("S32-T2-B-E3", 'record["count"] == half_open', 'record["count"] == 2'),
    ("S32-T3-A-E1", "self.mode = mode([x for x in xs if x is not None])", 'self.mode = "app"'),
    ("S32-T3-A-E1", '        if self.mode is None:\n            raise RuntimeError("not fitted")\n', ""),
    ("S32-T3-A-E2", "m = mode(seen)", 'm = "app"'),
    ("S32-T3-A-E3", "m = mode(seen)", 'm = "app"'),
    ("S32-T3-B-E1", 'out = [loaded["median"] if x is None else x for x in batch]', "out = [2 if x is None else x for x in batch]"),
    ("S32-T3-B-E2", 'ver.startswith("fs-v") and loaded.get("version") == ver', 'ver.startswith("fs-v")'),
    ("S32-T3-B-E3", 'ver.startswith("fs-v") and loaded.get("version") == ver', 'ver.startswith("fs-v")'),
    ("S32-T4-A-E1", 'test = [r for r in rows if r["ts"] >= cut]', 'test = [r for r in rows if r["ts"] > cut]'),
    ("S32-T4-A-E1", 'overlap = len({r["entity"] for r in train} & {r["entity"] for r in test})', "overlap = 0"),
    ("S32-T4-B-E1", '    if not str(feature_set).startswith("fs-v"):\n        return "REQUEST_FEATURE_SET_ID"\n', ""),
    ("S32-T4-B-E2", '    if skew:\n        return "REJECT_SKEW"\n', ""),
    ("S32-T4-B-E2", 'return "REJECT_SKEW"', 'return "REJECT_LEAKAGE"'),
    ("S32-T4-B-E3", '    if skew:\n        return "REJECT_SKEW"\n', ""),
]

#: Old fixtures with the same mistakes planted, and what they printed: the success line each time.
OLD_CASES = [
    # WEDO-01: the reverse difference on the old single valid row
    (('schema = {"numeric": ["amount_7d"], "categorical": ["canal"], "text": []}\nrow = {"amount_7d": 1.0, "canal": "app"}\n'
      'known = set(schema["numeric"] + schema["categorical"] + schema["text"])\n'
      'print("S32-T1-A", "PASS" if not [k for k in known if k not in row] else "REJECT")'), "S32-T1-A PASS"),
    # WEDO-04: a copied z on the old single series
    ('z = [0.5, 1.0, 1.5]\nprint("S32-T1-B", "PASS" if z == [0.5, 1.0, 1.5] else "REJECT")', "S32-T1-B PASS"),
    # WEDO-07: only the flag fixed, path left at 99
    ('path = 99\nuses_label = False\nprint("S32-T2-A", "PASS" if path == 99 and uses_label is False else "REJECT")', "S32-T2-A PASS"),
    # WEDO-11: a flag-only assess
    ('rs = [{"f": False}, {"f": True}]\nprint(*["PASS" if r["f"] is False else "REJECT_FUTURE_TS" for r in rs], "MISSING:w")',
     "PASS REJECT_FUTURE_TS MISSING:w"),
    # WEDO-13: "app" typed in transform, old single train with mode app
    ('out = ["app" if x is None else x for x in [None, "web"]]\nprint("S32-T3-A", "PASS" if out == ["app", "web"] else "REJECT")',
     "S32-T3-A PASS"),
    # WEDO-23: skew ignored, the old adverse broke both rules
    (('names, s = ["amount_7d", "label_decision"], 0.8\nleaky = [n for n in names if "label" in n]\n'
      'print("REJECT_LEAKAGE" if leaky else "PASS")'), "REJECT_LEAKAGE"),
]


class ExercisesCatchTheUsualMistake(unittest.TestCase):
    """WEDO-01.1 to WEDO-24.1: a wrong answer passed on the old fixtures."""

    @needs_content_py
    def test_each_planted_mistake_changes_the_output(self) -> None:
        for ex_id, old, new in MUTATIONS:
            e = exercise(ex_id)
            sol, pin = e["solutionCode"]["code"], e["solutionCode"]["output"]
            with self.subTest(ex_id, old=old[:40]):
                self.assertEqual(escaped(sol, pin, mutated(sol, old, new)), "",
                    "the planted mistake still prints the pinned output, so the exercise does not detect it. "
                    "Next step: make the fixture reach the branch the mistake changes.")

    @needs_content_py
    def test_the_planted_mistakes_pass_the_old_fixtures(self) -> None:
        """Negative control: on the fixtures before this round, the same mistakes went unseen."""
        for code, pin in OLD_CASES:
            with self.subTest(pin):
                self.assertEqual(stdout_of(code), pin)

    def test_no_exercise_decides_on_a_flag_in_the_fixture(self) -> None:
        """WEDO-08 to 15: the flags uses_label, includes_t and try_before_fit are gone from the records."""
        for ex_id in ("S32-T2-A-E2", "S32-T2-A-E3", "S32-T2-B-E2", "S32-T2-B-E3", "S32-T3-A-E2", "S32-T3-A-E3"):
            code = exercise(ex_id)["solutionCode"]["code"]
            with self.subTest(ex_id):
                for flag in ('"uses_label"', '"includes_t"', '"try_before_fit"'):
                    self.assertNotIn(flag, code)

    def test_edge_cases_are_cases(self) -> None:
        """WEDO-01.2: the synthetic-data reminder is not an edge case."""
        for e in s32()["weDo"]["steps"]:
            with self.subTest(e["id"]):
                self.assertNotIn("Caso sintético Red Andina (sin PII real)", e["edgeCases"])


REFERENCE = '''
def window_count(entity_events, t, w):
    return sum(1 for e in entity_events if t - w <= e["ts"] < t)


def fit_median(train_amounts):
    xs = sorted(train_amounts)
    if not xs:
        return None
    mid = len(xs) // 2
    return xs[mid] if len(xs) % 2 else (xs[mid - 1] + xs[mid]) / 2


def time_group_split(rows, cut_ts):
    train = [r for r in rows if r["ts"] < cut_ts]
    seen = {r["entity"] for r in train}
    test = [r for r in rows if r["ts"] >= cut_ts and r["entity"] not in seen]
    return train, test, len(seen & {r["entity"] for r in test})


def leak_scan(names):
    return [n for n in names if "label" in n or "decision" in n]
'''


def youdo_with(reference: str) -> str:
    """The You Do starter with the functions implemented and the acceptance asserts switched on."""
    starter = s32()["youDo"]["starterCode"]
    body = starter.split('\nif __name__ == "__main__":')[1]
    body = body.replace("    # assert ", "    assert ")
    head = starter.split("\ndef window_count")[0]
    return head + "\n" + reference + '\nif __name__ == "__main__":' + body


class TheYouDoCanBeDone(unittest.TestCase):
    """YOUDO-01.1, 01.2 (P1), 01.3, 01.4."""

    @needs_content_py
    def test_a_correct_implementation_passes_the_acceptance_checks(self) -> None:
        out = stdout_of(youdo_with(REFERENCE)).splitlines()
        self.assertEqual(out[1:3], ["n_events_E1 1", "n_train 3 n_test 1 overlap 0"])

    @needs_content_py
    def test_the_wrong_window_and_the_time_only_split_fail_it(self) -> None:
        """Negative control: the two answers the old acceptance pushed a learner towards now fail."""
        wide = REFERENCE.replace('t - w <= e["ts"] < t', 't - w - 1 <= e["ts"] < t')
        time_only = REFERENCE.replace(' and r["entity"] not in seen]', ']')
        for name, ref in (("window widened to reach 2", wide), ("time-only split", time_only)):
            with self.subTest(name):
                self.assertNotEqual(run_py(youdo_with(ref)).returncode, 0,
                                    "the acceptance asserts accepted a wrong implementation")

    def test_the_deliverable_asks_only_for_what_the_section_teaches(self) -> None:
        yd = s32()["youDo"]
        self.assertNotIn("schema hash", yd["context"] + yd["portfolioNote"])
        bonus = [r for r in yd["rubric"] if r["weight"] == "bonus"]
        self.assertEqual(len(bonus), 1)
        self.assertIn("fuera del 100 %", bonus[0]["criterion"])
        self.assertEqual(sum(int(r["weight"].rstrip("%")) for r in yd["rubric"] if r["weight"] != "bonus"), 100)


#: Words the review removed from learner-facing text (self-check excluded: another thread owns it).
GONE = ("Lima–Arequipa ficticio", "Bloque de referencia.", "volverás a usarlo en secciones posteriores",
        "Gate features", "train≡serve, sin futuro ni labels de decisión", "schema hash",
        "max(set, key=count)")


class LearnerFacingText(unittest.TestCase):
    def test_removed_words_stay_out(self) -> None:
        """HEADER-01.1, THEORY-01.2, 02.1, 03.2, 06.1, YOUDO-01.3."""
        text = owned_prose()
        for word in GONE:
            with self.subTest(word):
                self.assertNotIn(word, text)

    def test_terms_are_glossed_where_they_first_appear(self) -> None:
        """HEADER-01.1, THEORY-01.1."""
        s = s32()
        self.assertIn("ordena los casos positivos por encima de los negativos", s["theory"][0]["paragraphs"][0])
        outcomes = " ".join(o["text"] for o in s["learningOutcomes"])
        self.assertIn("(x − μ) / σ", outcomes)
        self.assertIn("excluyen el instante t", outcomes)
        self.assertIn("otra distribución en producción", outcomes)
        self.assertIn("excluir del test las entidades", outcomes)


#: Terms no imported section S01-S32 teaches, which the old bank used in stems and keys.
UNTAUGHT = ("i.i.d", "GridSearch", "get_params", "handle_unknown", "StandardScaler", "embedding",
            "zona horaria", "walk-forward", "target con cuidado", "leakage de identidad")


class TheExamTeachesWhatTheSectionDoes(unittest.TestCase):
    def test_the_key_is_not_the_longest_option_by_habit(self) -> None:
        """EXAM-01.1 to 24.1: the key was strictly longest in 22 of 24; now at most 6."""
        bank = exam_bank.bank_for("microservices")
        self.assertEqual(len(bank), 24)
        longest = [q["question"][:50] for q in bank
                   if all(len(q["options"][q["correctIndex"]]) > len(o)
                          for i, o in enumerate(q["options"]) if i != q["correctIndex"])]
        self.assertLessEqual(len(longest), 6, f"key strictly longest in {len(longest)} items: {longest}")

    def test_the_bank_uses_only_taught_terms(self) -> None:
        """EXAM-02.2, 03.2, 05.1, 06.2, 09.2, 11.2, 14.2, 20.2, 21.2, 19.1."""
        text = exam_bank.learner_text(exam_bank.bank_for("microservices"))
        for term in UNTAUGHT:
            with self.subTest(term):
                self.assertNotIn(term, text)

    def test_the_concepts_keep_their_three_items_each(self) -> None:
        concepts = [q["concept"] for q in exam_bank.bank_for("microservices")]
        expected = ["num-cat-text-features", "missing-scale-encode", "shared-contact-distance",
                    "windows-frequency", "columntransformer-custom", "fit-transform-persist",
                    "entity-group-time-split", "leakage-skew-versioning"]
        self.assertEqual(concepts, [c for c in expected for _ in range(3)])

    def test_a_skew_item_is_keyed_to_reject_skew(self) -> None:
        """The leakage/skew split taught in the section, checked in the exam."""
        items = [q for q in exam_bank.bank_for("microservices") if "REJECT_SKEW" in q["options"]]
        self.assertEqual(len(items), 1)
        q = items[0]
        self.assertEqual(q["options"][q["correctIndex"]], "REJECT_SKEW")
        self.assertIn("REJECT_LEAKAGE", q["options"], "REJECT_LEAKAGE must stay a distractor")


if __name__ == "__main__":
    unittest.main()
