'''Proposal 16, S31 (graphs and relational evidence): the P2 and P3 findings of the item-by-item review.

S31 builds an evidence graph on top of S30's entity resolution: typed nodes and edges, a temporal
multigraph with provenance, projection from tables, aggregation that keeps the detail, degree,
components and reproducible paths, centrality read with limits, case subgraphs with tests, and a
redacted view with evidence per edge. The review found four shapes.

First, code that contradicted its own prose: a transfer hung from one person to another after the
contract said account to account; a degree that counted distinct neighbours after the text said
edges; a path of bare nodes under a paragraph that says such a path explains nothing; a "test" that
asserted a constant list; a reproducibility check that compared a run with itself on a graph with
one path; flags such as `not_guilt True` and `pii_full False` printed as literals.

Second, exercises a wrong answer passed: fixtures where the usual mistake printed the pinned output
(`>` for `>=`, distinct neighbours for degree, the largest degree as the denominator, `sorted(e)`
per edge, DFS for BFS, a list for a set, `>=` for `>`).

Third, vocabulary: «path», «multigrafo», «provenance», SNAP, «gate» and CP-N3-B used before any
gloss; one disclaimer with two spellings; a pointer to T1-B for what T2-A explains; NetworkX said to
cover "el mismo contrato" though `shortest_path` has no hop limit and returns no evidence.

Fourth, the exam bank: the key was strictly the longest option in 22 of 24 items, one distractor
labelled itself wrong, and one stem carried the internal locale tag es-PE.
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
SECTION = ROOT / "src" / "lib" / "course" / "sections" / "s31-streaming-data.ts"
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
const section = mod.section31 ?? mod.default?.section31;
if (!section) throw new Error('section31 not found in ' + Object.keys(mod).join(','));
console.log(JSON.stringify(section));
"""


@lru_cache(maxsize=None)
def s31() -> dict:
    script = DUMP.format(path=str(SECTION))
    done = subprocess.run(["node", "--import", "tsx", "--input-type=module", "-e", script],
                          cwd=ROOT, capture_output=True, text=True, timeout=300)
    if done.returncode != 0:
        raise RuntimeError("could not read S31 through tsx: " + done.stderr[-800:])
    return json.loads(done.stdout)


def block(subtopic: str) -> dict:
    hits = [b for b in s31()["theory"] if b.get("subtopicId") == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one theory block {subtopic!r}, found {len(hits)}")
    return hits[0]


def prose(subtopic: str) -> str:
    b = block(subtopic)
    return " ".join(b["paragraphs"]) + " " + b.get("callout", {}).get("content", "")


def demo(subtopic: str) -> dict:
    hits = [d for d in s31()["iDo"]["steps"] if d["subtopicId"] == subtopic]
    if len(hits) != 1:
        raise AssertionError(f"expected one demo for {subtopic!r}, found {len(hits)}")
    return hits[0]


def exercise(ex_id: str) -> dict:
    hits = [e for e in s31()["weDo"]["steps"] if e.get("id") == ex_id]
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


def all_code() -> list[tuple[str, str]]:
    out = [(b.get("subtopicId", b["heading"]), b["code"]["code"]) for b in s31()["theory"] if b.get("code")]
    out += [(d["demoId"], d["code"]["code"]) for d in s31()["iDo"]["steps"]]
    for e in s31()["weDo"]["steps"]:
        out += [(e["id"] + " starter", e["starterCode"]["code"]), (e["id"], e["solutionCode"]["code"])]
    out.append(("youDo", s31()["youDo"]["starterCode"]))
    return out


def run_py(source: str, hash_seed: str | None = None) -> subprocess.CompletedProcess:
    """Run a snippet under the content interpreter. With hash_seed, -I is dropped so the seed applies."""
    if CONTENT_PY is None:
        raise unittest.SkipTest("needs the pinned content interpreter")
    env = None
    flags = ["-I"]
    if hash_seed is not None:
        env = {"PYTHONHASHSEED": hash_seed, "PATH": os.environ.get("PATH", "")}
        flags = ["-s"]
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp) / "snippet.py"
        path.write_text(source, encoding="utf-8")
        return subprocess.run([str(CONTENT_PY), *flags, str(path)], capture_output=True,
                              text=True, timeout=120, encoding="utf-8", cwd=tmp, env=env)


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
        snippets = [(b.get("subtopicId") or b["heading"], b["code"]) for b in s31()["theory"]
                    if b.get("code") and b["code"]["language"] == "python"]
        snippets += [(d["demoId"], d["code"]) for d in s31()["iDo"]["steps"]]
        # A floor, not a ceiling: it catches a lost example without blocking an added one.
        self.assertGreaterEqual(len(snippets), 16, f"a theory or demo example was lost: {[n for n, _ in snippets]}")
        for name, code in snippets:
            with self.subTest(name):
                self.assertEqual(stdout_of(code["code"]), code["output"].rstrip("\n"),
                                 f"{name} no longer prints its pin; regenerate it with tools/fixer/sync_declared_output.py")

    @needs_content_py
    def test_every_solution_hits_its_pin_and_no_starter_does(self) -> None:
        for e in s31()["weDo"]["steps"]:
            with self.subTest(e["id"]):
                pin = e["solutionCode"]["output"].rstrip("\n")
                self.assertEqual(stdout_of(e["solutionCode"]["code"]), pin, f"{e['id']} solution misses its pin")
                done = run_py(e["starterCode"]["code"])
                self.assertNotEqual((done.returncode, done.stdout.rstrip("\n")), (0, pin),
                                    f"{e['id']}: the starter already prints the expected output")

    def test_no_code_prints_a_literal_flag(self) -> None:
        """THEORY-08.1, 09.1, IDO-06.1, 08.1, WEDO-10.2, 11.1, 14.1, 22.1, 23.1: a printed constant carried no information."""
        for name, code in all_code():
            with self.subTest(name):
                self.assertNotRegex(code, LITERAL_FLAG, f"{name} prints a literal True/False as if it were a check")
        # Negative control: the old lines match the pattern.
        for old in ('print("not_guilt", True)', 'print("tests_ok", True)', 'print("pii_full", False)',
                    'print("collapsed", True)', 'print("explainable", True)'):
            self.assertRegex(old, LITERAL_FLAG, "the pattern no longer catches the shape it guards")


class TheModelIsOneModel(unittest.TestCase):
    """THEORY-02.1, 04.1, 04.3, 10.2, IDO-01.1, 02.1, 03.1, 04.1."""

    PERSON_TRANSFER = re.compile(r'"src": "E\d+", "dst": "E\d+", "etype": "transfer"|\("E\d+", "E\d+", (?:"transfer", )?[\d.]+, "t\d"\)')

    def test_no_transfer_goes_from_person_to_person(self) -> None:
        for name, code in all_code():
            with self.subTest(name):
                self.assertNotRegex(code, self.PERSON_TRANSFER,
                                    f"{name} hangs a transfer from a person; the contract says account to account")
        # Negative control: the old multigraph example and the old aggregation demo matched.
        self.assertRegex('{"src": "E1", "dst": "E2", "etype": "transfer", "amount": 100.0,', self.PERSON_TRANSFER,
                         "the pattern no longer catches the old person-to-person transfer")
        self.assertRegex('("E1", "E2", 10.0, "t1")', self.PERSON_TRANSFER, "the pattern no longer catches the old demo row")

    def test_the_contract_points_to_the_block_that_explains_contact_nodes(self) -> None:
        contract = " ".join(s31()["theory"][1]["paragraphs"])
        self.assertIn("T2-A explica por qué la diferencia importa", contract, "the pointer must name T2-A")
        self.assertNotIn("T1-B explica", contract, "T1-B is about multigraphs, not contact nodes")
        self.assertIn("Contactos como nodos", json.dumps(block("S31-T2-A"), ensure_ascii=False),
                      "T2-A must still be the block about contact nodes")

    def test_provenance_fields_named_in_the_text_are_in_the_code(self) -> None:
        text = prose("S31-T1-B")
        code = block("S31-T1-B")["code"]["code"]
        for field in ("source", "run_id", "record_id"):
            with self.subTest(field):
                self.assertIn(f"`{field}`", text, f"the text must name {field}")
                self.assertIn(f'"{field}"', code, f"the code must carry {field}")
        self.assertNotIn("source_system", text, "the text named a field the code never uses")

    def test_one_name_for_record_id_and_source(self) -> None:
        dm = demo("S31-T1-B")
        self.assertNotRegex(dm["code"]["code"], r'"(rid|src)": ', "the demo used rid/src for record_id/source")
        self.assertIn("datetime.fromisoformat", dm["code"]["code"], "the demo must say when text dates compare safely")

    def test_the_demo_calls_shared_phone_a_derived_shortcut(self) -> None:
        self.assertIn("el atajo derivado `shared_phone`", demo("S31-T1-A")["preamble"],
                      "the demo called shared_phone part of the minimal contract")
        self.assertIn("has_phone", demo("S31-T2-A")["description"], "the description named an edge the demo does not build")

    def test_the_aggregation_key_carries_the_etype(self) -> None:
        dm = demo("S31-T2-B")
        self.assertIn("k = (a, b, etype)", dm["code"]["code"], "the demo key must include etype")
        self.assertNotIn("cuando el schema lo exija", dm["why"], "the why softened the key rule")


class TheCodeDoesWhatTheProseSays(unittest.TestCase):
    @needs_content_py
    def test_theory_code_shows_what_its_paragraphs_say(self) -> None:
        """THEORY-04.2 (collapse counterexample), 06.1 (ER map), 07.1 (degree), 07.2 (path evidence),
        09.1 (invariants that can fail), 10.2 and 10.3 (storyboard and scale policy)."""
        t1b = block("S31-T1-B")["code"]["output"].splitlines()
        self.assertIn("error {'sum': 150.0} False", t1b, "the collapse counterexample must show the record_id lost")
        self.assertIn("correccion {'sum': 150.0, 'ids': ['tx-1', 'tx-2']}", t1b, "the correction must keep the ids")

        t2b = block("S31-T2-B")["code"]
        self.assertIn("cuentas_de_E1 ['C1', 'C3']", t2b["output"], "the ER map must merge E1b's account into E1")
        no_map = mutated(t2b["code"], ('canon.get(d["src"], d["src"])', 'd["src"]'))
        self.assertIn("cuentas_de_E1 ['C1']", stdout_of(no_map), "without the map E1b's account stays apart")

        t3a = block("S31-T3-A")["code"]
        self.assertIn("deg_B 4 vecinos_B 3", t3a["output"], "degree counts edges; B has 4 edges and 3 neighbours")
        self.assertIn("saltos [('A', 'B', ['r1']), ('B', 'D', ['r5', 'r6'])]", t3a["output"],
                      "the path must carry the record_id of each hop")
        # Negative control: the old degree, len(adj[n]), gives 3 on the same multigraph.
        old_degree = mutated(t3a["code"], ('print("deg_B", degree["B"]', 'print("deg_B", len(adj["B"])'))
        self.assertIn("deg_B 3 vecinos_B 3", stdout_of(old_degree), "the old degree read neighbours, not edges")

        t4a = block("S31-T4-A")["code"]
        self.assertTrue(t4a["output"].endswith("detectado self-loop"),
                        "the invariant block must show its assert catching a self-loop: got " + repr(t4a["output"][-120:]))
        negative = mutated(t4a["code"], ('("C", "D", 0.0)', '("C", "D", -5.0)'))
        self.assertNotEqual(run_py(negative).returncode, 0, "a negative weight must stop the block")
        # Negative control: the old assert checked a constant list and passed with any graph.
        self.assertEqual(run_py("assert all(w >= 0 for w in [1, 2, 0])\nweights = [-5.0]\n").returncode, 0,
                         "the old assert was a constant and could not fail")

        t4b = block("S31-T4-B")["code"]
        self.assertIn("hop E1 ph:900 {'records': ['ctc-0007'], 'ts': '2026-01-05', 'source': 'crm'}", t4b["output"],
                      "the storyboard hop E1 → ph:900 must show records, ts and source")
        tiny = mutated(t4b["code"], ("MAX_RENDER = 500", "MAX_RENDER = 2"))
        self.assertTrue(stdout_of(tiny).endswith("vista summarize"), "the scale policy must be computed, not printed")

    @needs_content_py
    def test_demos_compute_what_they_print(self) -> None:
        """IDO-01.2 (units), 03.1 (shared phone), 05.1 (reproducibility), 06.1 (centrality), 07.1 (assert), 08.1 (labels)."""
        self.assertIn("units {'owns': 'count', 'shared_phone': 'score', 'transfer': 'PEN'}",
                      demo("S31-T1-A")["code"]["output"], "the demo must carry the unit its why requires")

        t2a = demo("S31-T2-A")["code"]["code"]
        unshared = mutated(t2a, ('{"e": "e2", "v": "900"}', '{"e": "e2", "v": "901"}'))
        self.assertTrue(stdout_of(unshared).endswith("shared_phone_value []"), "the shared phone must be detected, not typed")
        # Review on #246: a repeated row of one entity is not a second owner (distinct entities, as in S31-T2-A-E2).
        repeated = mutated(t2a, ('{"e": "e2", "v": "900"}', '{"e": "e2", "v": "901"}, {"e": "e1", "v": "900"}'))
        self.assertTrue(stdout_of(repeated).endswith("shared_phone_value []"),
                        "a phone listed twice for e1 alone must not be shared: count distinct entities, not rows")
        # Negative control: the row-counting version reported it as shared.
        old = ('from collections import Counter\nphones = [{"e": "e1", "v": "900"}, {"e": "e1", "v": "900"}]\n'
               'uses = Counter(p["v"] for p in phones)\nprint([v for v, n in uses.items() if n >= 2])\n')
        self.assertEqual(stdout_of(old), "['900']", "the old counter must count rows, or the control proves nothing")

        t3a = demo("S31-T3-A")["code"]
        lines = t3a["output"].splitlines()
        self.assertEqual(lines[0], "sin_orden ['A', 'C', 'D'] ['A', 'B', 'D']", "without sorted the load order must decide the tie")
        self.assertEqual(lines[1], "con_orden ['A', 'B', 'D'] ['A', 'B', 'D']", "with sorted both loads must agree")
        unsorted = mutated(t3a["code"], ("vecinos = sorted(adj[n]) if ordenar else adj[n]", "vecinos = adj[n]"))
        self.assertIn("con_orden ['A', 'C', 'D'] ['A', 'B', 'D']", stdout_of(unsorted),
                      "dropping sorted must make the two loads disagree")

        self.assertIn("centrality 0.75", demo("S31-T3-B")["code"]["output"], "the demo must compute degree centrality")

        t4a = demo("S31-T4-A")["code"]["code"]
        self.assertIn('assert ego1 == ["A", "B", "S"]', t4a, "the demo must assert what its preamble says")
        self.assertNotEqual(run_py(mutated(t4a, ('ego1 = ego(adj, "S", 1)', 'ego1 = ego(adj, "S", 2)'))).returncode, 0,
                            "a radius that lets C in must stop the demo")

        t4b = demo("S31-T4-B")["code"]
        self.assertTrue(t4b["output"].startswith("labels ['Cliente-Demo-01', '+51****01', 'Cliente-Demo-02']"),
                        "labels must follow the path: entity, phone, entity; got " + repr(t4b["output"][:120]))
        leaky = mutated(t4b["code"], ('"ph": redact_phone(raw_phone)', '"ph": raw_phone'))
        self.assertTrue(stdout_of(leaky).endswith("pii_full True"), "pii_full must be computed from the labels")

    def test_networkx_is_named_as_optional_and_not_as_the_same_contract(self) -> None:
        """THEORY-07.3, IDO-05.2."""
        callout = block("S31-T3-A")["callout"]["content"]
        self.assertIn("el entorno del curso no instala", callout, "say that NetworkX is not in the course runtime")
        self.assertIn("no recibe un límite de saltos ni devuelve la evidencia", callout,
                      "say what shortest_path lacks")
        blob = " ".join(learner_strings(s31())) + " ".join(c for _, c in all_code())
        self.assertNotIn("mismo contrato", blob, "NetworkX's shortest_path does not cover the hop limit or the evidence")
        reqs = (ROOT / "requirements-content.txt").read_text(encoding="utf-8")
        self.assertNotRegex(reqs, r"(?im)^networkx", "if networkx gets pinned, the callout's 'no instala' is false: update both")


#: (exercise, edits): the usual wrong answer, planted in the solution; the pin must catch it.
MUTATIONS = [
    ("S31-T1-A-E2", [("out.get(s, 0.0) + w", "out.get(s, 0.0) + 1")]),
    ("S31-T1-A-E2", [("for s, d, w in edges:", "for d, s, w in edges:")]),
    ("S31-T1-B-E1", [("c = Counter(rows)", "c = Counter(tuple(sorted(r)) for r in rows)")]),
    ("S31-T1-B-E2", [('e["ts"] >= "2026-02-01"', 'e["ts"] > "2026-02-01"')]),
    ("S31-T1-B-E2", [('all("record_id" in e for e in f)', "True")]),
    ("S31-T2-A-E2", [("m = defaultdict(set)", "m = defaultdict(list)"), ("m[v].add(e)", "m[v].append(e)")]),
    ("S31-T2-A-E3", [("set(entities) | set(accounts) | set(contacts)", "entities + accounts + contacts")]),
    ("S31-T2-B-E1", [("dict(Counter(rewritten))", "dict(Counter(ce))")]),
    ("S31-T2-B-E1", [("rewritten = [(canon[a], canon[b]) for a, b in edges]", "rewritten = list(edges)")]),
    ("S31-T2-B-E2", [("agg[k]['records'].append(r['record_id'])", "agg[k]['records'] = [r['record_id']]")]),
    ("S31-T2-B-E2", [("k = (r['src'], r['dst'])", "k = r['src']")]),
    ("S31-T3-A-E1", [("for u, v in edges:", "for u, v in set(edges):")]),
    ("S31-T3-A-E2", [("    if s in seen:\n        continue\n", "")]),
    ("S31-T3-A-E3", [("n, p = q.popleft()", "n, p = q.pop()")]),
    ("S31-T3-B-E1", [("deg[k] / (n - 1)", "deg[k] / max(deg.values())")]),
    ("S31-T4-A-E2", [("e['w'] >= 0", "e['w'] > 0")]),
    ("S31-T4-A-E2", [("e.get('rid')", "'rid' in e")]),
    ("S31-T4-A-E3", [("return sorted(set(edges))", "return sorted(set(tuple(sorted(e)) for e in edges))")]),
    ("S31-T4-B-E1", [("local[:2] if len(local) > 2 else ''", "local[:2]")]),
    ("S31-T4-B-E2", [('print("explainable", all(records))', 'print("explainable", True)')]),
    ("S31-T4-B-E3", [("n > max_n", "n >= max_n")]),
]


class ExercisesCatchTheUsualMistake(unittest.TestCase):
    """WEDO-02.1 to 24.1: a wrong answer passed on the old fixtures."""

    @needs_content_py
    def test_each_planted_mistake_changes_the_output(self) -> None:
        for ex_id, edits in MUTATIONS:
            e = exercise(ex_id)
            sol, pin = e["solutionCode"]["code"], e["solutionCode"]["output"]
            with self.subTest(ex_id, edit=edits[0][0][:40]):
                self.assertEqual(escaped(pin, mutated(sol, *edits)), "",
                    "the planted mistake still prints the pinned output, so the exercise does not detect it. "
                    "Next step: make the fixture reach the branch the mistake changes.")

    @needs_content_py
    def test_unsorted_neighbours_change_the_tie_under_some_hash_seed(self) -> None:
        """WEDO-15.1: the tie A–X–D / A–Y–D makes set order visible across runs (PYTHONHASHSEED)."""
        sol = exercise("S31-T3-A-E3")["solutionCode"]
        unsorted = mutated(sol["code"], ("for m in sorted(adj[n]):", "for m in adj[n]:"))
        paths = {run_py(unsorted, hash_seed=str(seed)).stdout.splitlines()[0] for seed in range(12)}
        self.assertGreater(len(paths), 1, "without sorted, 12 hash seeds gave one path: " + repr(paths))
        self.assertIn(sol["output"].splitlines()[0], {stdout_of(sol["code"]).splitlines()[0]}, "the sorted run must hit the pin")

    @needs_content_py
    def test_the_diagnoses_in_the_feedback_are_true(self) -> None:
        """WEDO-02.1: 'top A' means counting edges, 'top C' means accumulating by dst."""
        e = exercise("S31-T1-A-E2")
        sol = e["solutionCode"]["code"]
        self.assertIn("Si `top` es A, contaste aristas (+1) en vez de sumar pesos; si es C, acumulaste por `dst`.", e["feedback"],
                      "the feedback must name the mistakes that print A and C")
        self.assertTrue(stdout_of(mutated(sol, ("out.get(s, 0.0) + w", "out.get(s, 0.0) + 1"))).startswith("top A"),
                        "counting edges must print top A, as the feedback says")
        self.assertTrue(stdout_of(mutated(sol, ("for s, d, w in edges:", "for d, s, w in edges:"))).startswith("top C"),
                        "accumulating by dst must print top C, as the feedback says")

    @needs_content_py
    def test_the_planted_mistakes_passed_the_old_fixtures(self) -> None:
        """Negative control: on the fixtures before this round, the same mistakes went unseen."""
        old_cases = [
            # > for >=, old window fixture
            ("edges=[{'ts':'2026-01-15','record_id':'a'},{'ts':'2026-02-10','record_id':'b'},{'ts':'2026-03-01','record_id':'c'}]\n"
             "f=[e for e in edges if e['ts'] > '2026-02-01']\nprint(len(f), f[0]['record_id'])", "2 b"),
            # distinct neighbours for degree, old triangle
            ("edges=[('a','b'),('b','c'),('a','c')]\nprint(sorted((n, len({v for e in edges for v in e if n in e} - {n})) for n in 'abc'))",
             "[('a', 2), ('b', 2), ('c', 2)]"),
            # the largest degree as the denominator, old star
            ("deg={'H':3,'A':1,'B':1,'C':1}\nprint(deg['H']/max(deg.values()), deg['H']/(len(deg)-1))", "1.0 1.0"),
            # sorted(e) per edge, old raw
            ("raw=[('a','b'),('b','c')]\nprint(sorted(set(tuple(sorted(e)) for e in raw)) == sorted(set(raw)))", "True"),
            # a list for a set, old contacts
            ("from collections import defaultdict\nm=defaultdict(list)\n"
             "for e,v in [('e1','900'),('e2','900'),('e3','901'),('e1','901')]: m[v].append(e)\n"
             "print(sorted(v for v,es in m.items() if len(es)>=2))", "['900', '901']"),
            # >= for >, old scale test
            ("print(['summarize' if n >= 500 else 'render' for n in (5000, 50)])", "['summarize', 'render']"),
        ]
        for code, pin in old_cases:
            with self.subTest(pin):
                self.assertEqual(stdout_of(code), pin, "the old fixture no longer hides the mistake; recheck the control")


class TheYouDoAgreesWithItsStarter(unittest.TestCase):
    """YOUDO-01.1, 01.2."""

    def test_requirement_names_the_starter_function_and_one_disclaimer(self) -> None:
        yd = s31()["youDo"]
        req = " ".join(yd["requirements"])
        self.assertIn("`bfs_path(adj, src, dst, max_depth)`", req, "the requirement must name the starter's function")
        self.assertIn("def bfs_path(adj: dict, src: str, dst: str, max_depth: int = 4)", yd["starterCode"],
                      "the starter's signature must stay what the requirement names")
        tokens = Counter(re.findall(r'"disclaimer", "([a-z_]+)"', "\n".join(c for _, c in all_code())))
        self.assertEqual(set(tokens), {"centrality_not_guilt"}, f"one disclaimer token, found {dict(tokens)}")
        rubric = " ".join(r["criterion"] for r in yd["rubric"])
        for gone in ("gate obligatorio", "checklist de excelencia", "local-python"):
            self.assertNotIn(gone, rubric, f"the rubric still says {gone!r} without a gloss")
        self.assertIn("requisito eliminatorio: si falla, la entrega no aprueba", rubric, "gloss the gate in the rubric")


class LearnerFacingText(unittest.TestCase):
    GONE = ("T1-B explica", "cubre el mismo contrato", "gate ético", "gate de provenance", "Ese gate",
            "groupby por value", "Union de", "centrality_structure_only_not_guilt", "A escala tipo SNAP",
            "cuando el schema lo exija", "la unica prueba", "la origino")

    def test_removed_words_stay_out(self) -> None:
        """THEORY-02.1, 03.1, 07.3, 10.1, IDO-04.1, WEDO-08.1, 09.1, YOUDO-01.2."""
        blob = " ".join(learner_strings(s31())) + " ".join(c for _, c in all_code())
        for word in self.GONE:
            with self.subTest(word):
                self.assertNotIn(word, blob, f"{word!r} came back")

    def test_terms_are_glossed_where_they_first_appear(self) -> None:
        """HEADER-01.1, THEORY-03.2, 10.1, IDO-01.1."""
        s = s31()
        self.assertIn("(varias aristas entre el mismo par, cada una con su fecha)", s["learningOutcomes"][1]["text"],
                      "gloss multigrafo in the outcome")
        self.assertIn("el origen de cada arista", s["learningOutcomes"][1]["text"], "gloss provenance in the outcome")
        self.assertIn("el camino (*path*)", prose("S31-T1-A"), "gloss path at its first use")
        self.assertIn("Stanford Network Analysis Project", prose("S31-T4-B"), "expand SNAP")
        first = " ".join(s["theory"][0]["paragraphs"])
        self.assertIn("**CP-N3-B**, el proyecto integrador «Mesa de trabajo de investigación de relaciones»", first,
                      "introduce CP-N3-B before the demos name it")

    def test_sentences_named_by_the_review_are_split(self) -> None:
        """HEADER-01.2, THEORY-01.1, 02.2, 05.1: no sentence of those strings is over 32 words."""
        s = s31()
        targets = {"jobRelevance": s["jobRelevance"],
                   "theory[0]": s["theory"][0]["paragraphs"][1],
                   "contract": s["theory"][1]["paragraphs"][2],
                   "T2-A": " ".join(block("S31-T2-A")["paragraphs"]),
                   # Not named by the review; the prose audit found them after the edits (D1).
                   "theory[0] question": s["theory"][0]["paragraphs"][4],
                   "T3-A": " ".join(block("S31-T3-A")["paragraphs"])}
        for name, text in targets.items():
            for sentence in re.split(r"(?<=[.!?])\s+|\n+", text):
                with self.subTest(name, sentence=sentence[:40]):
                    self.assertLessEqual(len(sentence.split()), 32, f"{name}: {sentence!r}")


class TheExamTeachesWhatTheSectionDoes(unittest.TestCase):
    CONCEPTS = (["nodes-edges-direction-weight"] * 3 + ["multigraph-time-provenance"] * 3
                + ["entities-tx-contacts"] * 3 + ["dedup-agg-keep-detail"] * 3 + ["degree-components-paths"] * 3
                + ["centrality-limited-interp"] * 3 + ["subgraphs-tests"] * 3 + ["viz-scale-privacy-edge-evidence"] * 3)

    def bank(self) -> list[dict]:
        return exam_bank.bank_for("streaming-data")

    def test_the_key_is_not_found_by_length(self) -> None:
        """EXAM-01 to 24 (length cue): the key's length rank is spread 6/6/6/6."""
        ranks = Counter()
        for q in self.bank():
            lengths = [len(o) for o in q["options"]]
            key = lengths[q["correctIndex"]]
            ranks[1 + sum(1 for i, n in enumerate(lengths) if i != q["correctIndex"] and n >= key)] += 1
        self.assertEqual(dict(ranks), {1: 6, 2: 6, 3: 6, 4: 6}, "key length ranks, 1 = longest")
        # Negative control: the bank before this round had the key strictly longest in 22 of 24.
        old = [[53, 30, 36, 33], [33, 34, 67, 42]]
        self.assertEqual([max(o) == o[k] for o, k in zip(old, (0, 2))], [True, True], "the control lost its shape")

    def test_concepts_and_size_are_kept(self) -> None:
        self.assertEqual([q["concept"] for q in self.bank()], self.CONCEPTS, "each item keeps its concept slot")

    def test_no_distractor_labels_itself_wrong_and_no_locale_tag(self) -> None:
        """EXAM-14.1, EXAM-22.2."""
        for q in self.bank():
            with self.subTest(q["question"][:40]):
                self.assertNotIn("no es la definición canónica", " ".join(q["options"]), "a self-refuting distractor")
                self.assertNotIn("es-PE", q["question"], "an internal locale tag in a stem")

    def test_degree_items_match_the_section(self) -> None:
        bank = self.bank()
        cent = [q for q in bank if q["question"].startswith("Degree centrality estándar")]
        self.assertEqual(len(cent), 1, "one degree-centrality item")
        self.assertEqual(cent[0]["options"][cent[0]["correctIndex"]], "deg(v) / (n − 1)", "the NetworkX definition")
        deg = [q for q in bank if "diez transferencias" in q["question"]]
        self.assertEqual(len(deg), 1, "one multigraph degree item")
        self.assertTrue(deg[0]["options"][deg[0]["correctIndex"]].startswith("10"),
                        "the section defines degree as edges: ten transfers give degree 10")

    def test_no_explanation_calls_a_cut_vertex_betweenness(self) -> None:
        """Review on #246: whether removing a node splits the graph is an articulation-point question;
        in a 4-cycle every node has positive betweenness and removing one leaves the graph connected."""
        for q in self.bank():
            with self.subTest(q["question"][:40]):
                self.assertNotIn("la de betweenness", q["explanation"], "a split graph is not what betweenness measures")
        hits = [q for q in self.bank() if "quedaría partido" in " ".join(q["options"])]
        self.assertEqual(len(hits), 1, "one item has the split-graph distractor")
        self.assertIn("punto de articulación", hits[0]["explanation"], "name the right concept for that distractor")


if __name__ == "__main__":
    unittest.main()
