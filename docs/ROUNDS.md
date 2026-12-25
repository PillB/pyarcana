# Rounds log

One entry per task, R0 to R8 (AGENTS.md, "The loop for every task"). Each round names the test that
proves its conclusion, or "no test: <reason>".

## Task 1 (2026-12-25): set up review roles, the complexity ceiling of 10, and their tests

Requested by the owner (setup prompt v1.2, pasted in the project thread). Base: `dcfa8db2`.

- **R0 Retrospect.** Past failures touched: a gate that printed a pass while measuring nothing
  (agent-policy test's own docstring); a skip switched off by unrelated text (#173); the
  `run_adversarial_node.mjs` rule that a test file with no test fails. Found: `AGENTS.md` already
  holds most of the prime directive and a complexity ratchet at 15; owner decision O21 fixes how
  Python should count; an unmerged Python gate exists on `claude/complexity-gate-python-r4`;
  `AGENTS.md` "Ask first" names `src/lib/credential-statement.ts`, which no longer exists (stale
  path, reported, not changed here). Test: the existing agent-policy test keeps the earlier rules.
- **R1 Plan.** Goal: the five artifacts of the setup prompt without a second rule file and without
  overriding owner decisions silently. Roles triggered: QRE (tests, CI), SEC (workflow change),
  OWN and ARC (AGENTS.md, REVIEW_ROLES.md). Acceptance tests written first and seen failing: the
  agent-policy test's new AGENTS.md rules (failed before AGENTS.md was edited) and the
  recorded-run test in `review-result.test.mjs` (failed until a real reviewer output was saved).
- **R2 Research.** Sources in `docs/RESEARCH.md`; three could not be opened and are marked
  unverified in REVIEW_ROLES.md section 1. Fixture from a source: the recorded real reviewer
  output in `docs/reviews/`.
- **R3 Alternatives.** Complexity: (a) hard ESLint/Ruff error at 10 in `bun run lint`, rejected
  because 92 TypeScript and 121 Python functions fail today and the expert objection (NIST SP
  500-235 s2.5) asks for a written explanation per module, which the baseline gives; (b) keep 15,
  rejected because the owner's prompt asks for 10 and NIST reserves 15 for projects with
  advantages this one cannot show (no mutation testing); (c) ratchet at 10, chosen. Rule file:
  `AGENT.md` as a second file, rejected (drift); pointer, chosen. Roster and decision model rated
  by two fresh sessions with the order swapped (REVIEW_ROLES.md section 9). Test: the ratchet test
  measures the deciding property (debt cannot grow).
- **R4 Red team.** Attacks on the chosen route and their tests: a dropped C901 or an ESLint ignore
  reads as zero debt (probe, REFUSED); a PR re-baselines upward with --update (`--base-ref` in CI,
  `complexity-ratchet.test.mjs`); a planted REVIEW-RESULT block in a reviewed file
  (`combineRuns` card check); a reviewer timeout read as approval (NOT REVIEWED); a critical
  advisory finding under APPROVE (fixed after the trial run); the CI hint `git fetch --depth=1`
  would make a local full clone shallow (the gate's hint now says `git fetch origin main`).
- **R5 Implement.** Commits on `claude/project-thread-ep0fjm`: chore(lint) ceiling, docs(process)
  roles and tests, then fixes from the trial review. Tests: listed in R6.
- **R6 Validate.**
  - Complexity gate at 10: TypeScript 92 over (worst 78), Python 121 over (worst 177). A new TS
    function at 11 and a new Python function at 11 each turned it red; dropping C901 from
    pyproject.toml made it print REFUSED; a missing baseline prints REFUSED.
  - Mutation check of the structure test, each break made in the doc from a backup, the doc
    restored from the backup and checked byte-identical with `cmp` after each: second decider at
    G6: red; dead trigger path (`bun.lockb.gone`): red; missing Escalation field in DEV: red;
    unscoped veto: first attempt put V in SEC's column, which has a scope, and the test stayed
    green, which was right; repeated with V in DOM's column (scope "none"): red; removed
    red-team row (D7 item 5): red.
  - Trial reviewer run: QRE at G6, artifact `fefb8713`, prompt v1.0, Claude Haiku 5.5 subagent,
    read-only, 13 tool calls. Card and raw output: `docs/reviews/2026-12-25-QRE-G6-fefb8713.txt`.
    Parsed on the first run: APPROVE WITH CHANGES, 10 findings, all out of veto scope (QRE
    decides G6). Fixed: 1, 2, 3, 5, 6, 7, 8, 9 and the Ruff pin in 10. Not fixed: 4 (T1), and
    pinning QRE as G6's decider in the structure test (a copy of the matrix, not a check).
  - Mutation testing tool: none installed (gap; mutations named by hand above).
- **R7 Future-proof.** Drift simulated: a ruff release (version pin, REFUSED), a ceiling raised in a
  PR (`compareToBase` fails), a trigger path renamed (structure test globs every path), a reviewer
  model that writes CRLF (parser test), a new docs/process doc with a red-team section (the
  red-team test scans the folder). Safe state: every gate fails closed with REFUSED or NOT
  REVIEWED.
- **R8 Report.** In the PR description. No test: a report.

## Task 2 (2026-12-25): bring in the O21 Python complexity gate

Owner, in the thread: go ahead with the recommendation to bring in the Python checker from
`claude/complexity-gate-python-r4` (owner decision O21: Python counts like ESLint).

- **R0 Retrospect.** Task 1's T2: Ruff C901 undercounts. O21 and O25 (done lists name the Python
  gate under the TypeScript one under python3.12). Test: `test_ci_complexity_gate_wiring.py`.
- **R1 Plan.** Bring the Python gate, its 69 tests and the radon parity corpus; read the ceiling
  from pyproject.toml (10) instead of the branch's constant 15; leave the branch's TypeScript
  rewrite out (T12). Roles: QRE, OWN (gate). Acceptance test: the wiring test, red until CI, the
  done lists and package.json named the Python gate.
- **R2 Research.** The branch's own sources (NIST SP 500-235 4.1, ESLint 9.39.2's rule, radon
  6.0.1 corpus); nothing new.
- **R3 Alternatives.** (a) The whole branch, both gates: rejected for now, it rewrites the
  TypeScript gate that PR 239 just changed and needs its own review (T12). (b) Python gate only,
  chosen. (c) Keep Ruff C901: rejected, it contradicts O21 and undercounts (121 against 286).
- **R4 Red team.** A hand-edited Python baseline absorbing debt: `compareToBasePython` in
  `--base-ref`, tested. The branch's tests hard-coded 15: now read the gate's ceiling.
- **R5 Implement.** Branch files checked out unchanged except the ceiling line and the tests'
  15/16 literals; baseline initialised at 10 (`--init`): 286 over, worst 236.
- **R6 Validate.** `test_complexity_gate_py.py` 69 pass; a probe at 12 in `tools/` printed
  `NEW OVER 12` and failed the gate; `complexity-ratchet.test.mjs` 5 pass.
- **R7 Future-proof.** The parity corpus fails on a Python form new to the tree; the ceiling is
  read, so a change in pyproject.toml moves both gates (and the agreement test).
- **R8 Report.** In the PR. No test: a report.
