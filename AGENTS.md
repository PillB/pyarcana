# AGENTS.md — PyArcana

Binds automated agents and humans working with them. **Preservation comes first.**
Rules are constraints; the reasons and incidents behind them are in
[`docs/agents/lessons.md`](docs/agents/lessons.md). Content rules for lesson files:
[`src/lib/course/sections/AGENTS.md`](src/lib/course/sections/AGENTS.md). Lesson writing, the
explain-and-exemplify standard and how to use the dependency graphs (concept map, glossary, track
graphs): [`docs/agents/lesson-writing.md`](docs/agents/lesson-writing.md).

## Prime directive (the owner's rules, verbatim)

Path: `/AGENTS.md` at the repository root (`AGENT.md` only points here). `CLAUDE.md` points here.
If this file is missing, recreate it from git history before doing any work.

> are all features perfect and prod ready? For every feature and For every decision, research online and ask what the
>     best expert in that field would do (supported by evidence or prepornderance of research or authoritative resources)
>     and why they would reject your current choice; if you can name that reason, don't make the choice. Optimize for what
>     that expert would judge correct (validating against the evidence based benchmark or feasible ideal), never for what
>     satisfies the stated constraints most cheaply. Every trade-off you take must be stated to the user, never absorbed. give particular focus to methodological and sicentific correctness and sota techniques and practices and usability and intuitiveness of the user flow and QOL features.
>
> Tautological tests considered harmful. test must be falsifiable and you must be able to first identify the goal of the correct behaviour and wrong behaviour and model both in the test so not on ly it passes if no issue but it alerts if the issue reoccurs.
>
> if a error fix hypothesis fails once, research the error online to find how others have solved a similar issue

(Owner, project goal; kept with the owner's spelling. The sections below are how this repository applies it.)

**When instructions conflict:** 1 safety and authorization · 2 explicit human requirements
in the current task · 3 preservation invariants here · 4 approved specs · 5 existing behaviour.

## Done means these pass

```bash
npm run lint && npx tsc --noEmit
npm run test:v3
npm run test:adversarial:node && npm run test:adversarial:py   # both halves, always
npm run test:python-content      # under .venv-content; refuses a verdict otherwise
npm run test:python-strict       # every declared output line equals what the code prints
npm run test:ux-gates            # glossary, first-use, identifiers, a11y, contrast
npm run test:course-complete
node scripts/preservation_sentinel.mjs   # approved deletions: audit/safe-agent/deletion-allowlist.json
node scripts/complexity_gate.mjs # cyclomatic ceiling 10, ratchet (TypeScript; checks both ceilings agree)
python3.12 scripts/complexity_gate_py.py # the same ceiling for Python, per function, counted as ESLint counts (O21)
python3 tools/fixer/ledger.py --check
npm run test:static-journeys     # when a change touches what a page renders: CI's browser journeys
```

Read results case-insensitively. A grep for `adversarial` hid `ADVERSARIAL(py) FAILED` for
four rounds. A gate that could not run did not pass.

## The loop for every task (R0 to R8)

Each round writes a short entry in [`docs/ROUNDS.md`](docs/ROUNDS.md) and ships at least one test that
would fail if the round's conclusion were wrong. Never skip a round silently. If a round does not
apply, write why in docs/ROUNDS.md. A round that reaches a conclusion about behaviour ships a test;
R0 with no past failures and R8 write "no test: <reason>" instead. The rounds index the rules above
(pre-execution, red team, retrospective, drift); they do not replace them.

| Round | What you do | The test that proves it |
|---|---|---|
| R0 Retrospect | Read docs/ROUNDS.md, `docs/agents/lessons.md`, `docs/SECURITY_REDTEAM_REPORT.md` and open issues and PRs; list past failures that touch this task | A regression test for each past failure touched |
| R1 Preamble and plan | Goal, constraints, definition of done, and the review roles this change triggers (`docs/process/REVIEW_ROLES.md` section 5) | An acceptance test written first, failing at first |
| R2 Research | Authoritative sources; URLs in [`docs/RESEARCH.md`](docs/RESEARCH.md) | Fixtures taken from the source, with the URL in the fixture |
| R3 Alternatives (pre-execution) | At least two routes; for each, the reason the best expert would reject it; prototype the risky part of each; keep the one with no nameable rejection | A test measuring the deciding property |
| R4 Red team | How would an attacker, a privacy reviewer, an assistive-technology user, a slow device, or a future platform version break it? Five ways per decision | One test per attack or edge case |
| R5 Implement | Smallest change that passes; pure logic apart from platform glue | Unit tests on logic, integration or e2e tests on glue |
| R6 Validate | Lint, unit, e2e (those that exist; mutation testing is a listed gap); compare against the benchmark from R2/R3, not against "tests pass" | The PR names the mutation that turned each new test red; documented metrics match computed ones |
| R7 Future-proof | Simulate drift: renamed APIs, changed formats, removed features, new browser versions, new attacker behaviour, a provider change, a platform shipping the same feature; root-cause anything found | Drift tests: the system degrades to the safe state in `docs/process/REVIEW_ROLES.md` section 0, never silently |
| R8 Report | What was done, every trade-off, what is not verified, each review role's verdict or "not reviewed by <role>" | no test: a report |

## Decision red team

For every decision: two alternatives, and five ways it could be wrong, limited or improved, each
resolved with one label: `Fixed:` (a fix with a failing-first test), `Does not apply:` (with the
evidence or a test showing it does not apply), `Trade-off T<n>:` (its number in
[`docs/TRADEOFFS.md`](docs/TRADEOFFS.md)) or `Gap:` (stated). Record them under a "Decision red team"
heading in the task's doc. `tests/adversarial/decision-red-team.test.mjs` checks every such section
under `docs/process/`.

## Review roles

Roles: OWN (owner), ARC (architect), DEV (developer), QRE (quality, release and operations), SEC
(security and supply chain), ADV (abuse red team), DOM (pedagogy and subject matter), DSV (statistics
and measurement), UXA (learner UX, accessibility and Spanish writing), PRL (privacy, legal and
platform policy), CXR (product research). Who decides, vetoes or approves at each gate, the triggers,
how an AI reviewer is run and the reviewer prompt: [`docs/process/REVIEW_ROLES.md`](docs/process/REVIEW_ROLES.md).
Three rules:
- List the triggered roles at R1.
- The author never reviews its own change: a reviewer is a fresh session given the artifact and the criteria, never the author's argument.
- A veto counts only inside its written scope, and only the owner overrides it.

Reviewer output ends with a REVIEW-RESULT v1 block; `node scripts/review_result.mjs` parses and
combines runs, and a missing or malformed block is "not reviewed", never approval.

## Tests that are rejected, and what is required

A test is rejected if it would still pass with the behaviour broken. Reject: a constant compared
with itself; the expected value computed by the code under test; synthetic data made with the code's
own thresholds or imports; snapshots nobody reads. Require: fixtures from outside the code (the
fixture file does not import from the source tree), positive and negative cases including hard
negatives, held-out evaluation for anything tuned, mutation testing where a tool exists (none is
installed yet: a gap, so name the mutation by hand in the PR), property tests where a law exists,
and "synthetic" labels on synthetic results.

## chore(lint): cyclomatic complexity ceiling

Ceiling **10** (McCabe 1976; NIST SP 500-235 section 2.5: limit to 10, or "provide a written
explanation of why the limit was exceeded"). One number per language, which must agree:
`COMPLEXITY_CEILING` exported from `eslint.config.mjs` (ESLint `complexity`, TypeScript) and
`[tool.ruff.lint.mccabe] max-complexity` in `pyproject.toml` (Python; Ruff's `C901` also reads it,
as an editor warning). `node scripts/complexity_gate.mjs` enforces it on TypeScript as a ratchet:
existing debt is listed in `audit/fixer/complexity_baseline.json` (the written explanation), and
the count over the ceiling and the worst score may fall and may not rise; it lints a probe one
branch over the ceiling first and says REFUSED if the probe passes. `python3.12
scripts/complexity_gate_py.py` enforces it on Python per function, counting as ESLint counts
(`and`/`or`, conditional expressions, comprehension `if`s and parameter defaults each add 1; owner
decision O21), with its baseline in `audit/fixer/complexity_baseline_py.json`. In CI,
`--base-ref` checks that neither baseline is looser than the target branch's. Tests that prove
it bites: `tests/adversarial/agent-policy.test.mjs`, `tests/adversarial/complexity-ratchet.test.mjs`,
`tests/adversarial/test_complexity_gate_py.py` and `tests/adversarial/test_complexity_ceiling_py.py`
(a function at the ceiling passes, one more branch fails).
- Lint-only commits use `chore(lint): ...`.
- Raising the ceiling needs a written justification and the owner's approval.
- Never dodge it with an inline disable; split the function instead.

## Trade-off ledger

Every trade-off goes in [`docs/TRADEOFFS.md`](docs/TRADEOFFS.md), numbered, and in the PR description.
An absorbed trade-off is a review failure.

## Definition of done

The commands under "Done means these pass" pass; the rounds are recorded in docs/ROUNDS.md; the
trade-offs are listed; anything unverified is listed as not verified; each triggered review role's
verdict, or "not reviewed by <role>", is in the PR.

## When fixing a section

The reviewer-fixer round. Goal and definition of done: [`audit/fixer/GOAL.md`](audit/fixer/GOAL.md).
Ledger: [`audit/fixer/LEDGER.md`](audit/fixer/LEDGER.md), every box computed, never hand-ticked;
per-section state in `audit/fixer/cycles/SXX.json`.
Re-read GOAL, decisions and LEDGER before each stage. When a round teaches something that
should change how **every** section is handled, append it to `audit/fixer/LEDGER_NOTES.md`,
dated and attributed to the section that taught it — every prompt reads that file.

```bash
python3 tools/fixer/preflight.py            # refuses to start on bad preconditions
tools/fixer/run_round.sh SXX --apply        # findings
tools/fixer/run_redaction.sh SXX            # grammar and redaction
tools/fixer/run_concepts.sh SXX             # concepts: remove, rephrase, gloss, teach, defer
tools/fixer/run_spanish.sh SXX              # English in the Spanish, decided word by word
```

Order, never skipped silently — anything unfinished goes to `audit/fixer/OPEN_QUESTIONS.md`:
**findings → redaction → concepts → figures → vocab → ids → runtime.**

- Learner-facing words are authored by Codex, or by Claude when the owner approves each
  proposed change first: the passage, its replacement and the reasoning (owner, 2026-11-09).
  Tooling applies and verifies. Prose follows `audit/fixer/writing_rules.md`, including
  §I (machine-prose tropes, read against Zinsser's *On Writing Well*).
- The same rules cover every learner-facing string: button and status labels, figure titles,
  captions, long descriptions and step texts, glossary entries and error messages (owner,
  2026-12-11). Before proposing any of it, read it against D1, D13 and §I and remove the
  giveaways of machine-written prose, above all runs of short staccato sentences, the reflex
  «no es X, sino Y» contrast and titles built on counted symmetry. Record each change with the
  rule it answers, so the owner reviews the passage, the replacement and the reason together.
- Every concept, idea and technique not taught before is explained where it first appears; a
  technique is also exemplified by a runnable example, an exercise or walked script, or a figure
  (owner, 2026-11-25). Standard, failure modes and graph workflow: `docs/agents/lesson-writing.md`.
- Codex critiques each passage before returning it; unresolved concerns return twice, then
  go to a human.
- Research what the registry does not settle from several expert perspectives (STORM),
  synthesise, critique for what none raised.
- Fan out across sections; never within one. A definition in T1 changes what T3 may assume.
- `gpt-5.6-sol` medium for authoring; `gpt-6-astra` low only for agentic multi-file work.
- Converge at two quiet rounds, or five.
- A round that closes every finding and worsens the prose has regressed.

## When changing tests

- Never skip, delete or weaken a failing test to get green CI.
- A test must be able to fail. Prove it: break what it guards and watch it report.
- Model both behaviours. Before writing a test, name the correct behaviour and the defect it
  guards; the test passes on the first and goes red on the second. A test that only checks the
  happy path cannot alert when the issue comes back. Tautological tests are considered harmful.
- Every task and every round ships with such a test, and the PR names the mutation that turned
  it red.
- A skip is not a pass. A test that skips itself must skip on a condition that can only mean
  "this guard no longer applies", never on text another change can add. 21 Nov 2026: a guard
  skipped when any build script contained "prisma generate", and an unrelated error message
  that named the command turned it off while CI stayed green (#173). Count skips in the report.
- Counts are floors that catch loss, not ceilings on teaching (D6). Convert one only after
  probing that it actually blocks added content — most exact counts match canonical ids
  and already tolerate extras.
- Re-pin a prose snapshot only after checking the teaching move survived.
- Never update visual snapshots because CI failed.
- An unexplained change in a test count is evidence, not noise.

## When shipping

- Ship through a pull request. `main` has a PR rule; pushing past it is not a shortcut.
- Deploy only the exact tested SHA. Stage explicit paths; inspect `git diff --name-status`.
- "Shipped" means live: `python3 scripts/deployment_parity_audit.py`, then check the
  content itself at the deployed SHA with `git show "${SHA}:path"` — brace the variable.
- Never use `git merge-base --is-ancestor` as proof; squash-merge breaks it both ways.
- Scan commits for secrets. One commit per requirement; no mass reformat mixed in.

## Always

- Record `git rev-parse HEAD` and `git status` before edits; note others' uncommitted work.
- Establish a preservation baseline before substantial changes:
  `scripts/generate_preservation_manifest.mjs` → `audit/safe-agent/preservation-manifest-*.json`.
- Inspect the diff after every mutation; stop on an unexpected deletion or removed ID.
- Small patches. TDD for material defects: red → green → refactor → re-run → sentinel.
- Validate untrusted input at boundaries; fail closed; never invent missing values.
- State every trade-off. Name work left undone.
- Report every stub, placeholder, stand-in or fake, in code or tests, to the owner as a **MUST**
  item: where it is, why it exists, what it hides, and the decision needed. None is kept without
  the owner's decision. Find the root cause first: a stand-in is never the fix for an
  environment problem that can be solved for real (owner rule, 5 Oct 2026).
- Record a decision that binds later rounds in `audit/fixer/decisions.md`.
- When delegating to Claude subagents, follow [`docs/agents/model-ladder.md`](docs/agents/model-ladder.md):
  Haiku first; only verified failure hands up; limits, aborts and empty results stop; verify one level up.

## Ask first

- Deleting anything tracked. Default deletion budget is **zero**; a deletion needs a
  `DestructiveChangeRequest` (`audit/safe-agent/destructive-change-register.json`) with
  paths, reason, obsolescence evidence, alternatives, user-data impact, rollback, tests,
  and human plus verifier approval.
- Changing what a credential claims (`badge_catalog.json`, or the signed statement in
  `src/lib/credential-statement.ts`), or relaxing a gate threshold.
- Restructuring a practice layer or moving a project between sections.
- Changing a protected path.
- Changing a renumber guard input: the section manifest (`src/lib/eligibility/section_manifest.json`,
  the badge-identity file, not the preservation manifest), every other file under
  `src/lib/eligibility/`, including `src/lib/eligibility/skill_node_terms.json` and
  `src/lib/eligibility/claim_digests.json`,
  `audit/fixer/numbering_epoch.json`, `curriculum55_window.json`, `renumber_epoch.json`,
  `renumber_edit_ledger.json` or `authoring_pending.json`.
- Changing `audit/fixer/OWNER_DECISIONS.md`, the owner's decision record, which the exercise-meaning
  guard reads at the base. Recording an answer the owner has just given in chat, in the owner's own
  words, does not need asking first, because agents record those answers as a normal step (O27 101-Q2).

## Never

- Destructive git without explicit authorization: `git clean -f*`, `git reset --hard`,
  `git checkout -- .`, `git restore .`, force-push, history rewrite, mass branch deletion.
- Reset, clean, overwrite or stash unrelated work, or commit a file that was already dirty
  before your round started.
- Commit secrets, credentials, keys or real learner PII.
- Present mocks or placeholders as production features.
- Claim local tests prove production or live deployment.
- Rewrite broad areas or regenerate hand-written curriculum without scope.
- Clear localStorage or progress as a migration fix.
- Report a gate whose preconditions failed. Refuse instead.
- Edit `run_round.sh`, `run_chain.sh` or `run_concepts.sh` while a chain runs.
- Wait on a process with `pgrep -f` on a pattern the waiter itself contains.

## When stuck

- **One failed hypothesis, then research.** Read the real error, the source, the issue
  tracker. A second guess is not evidence.
- **A blocked dependency is a stop, not a retry.** At the first refusal on quota, rate
  limit, auth or outage: stop, say what it blocked and what is undone, label any weaker
  fallback as weaker, and never report the blocked work as complete.
- Never delete files to make an error go away.
- **Reconsider the approach after 3 failed rounds.** Three rounds on one problem that each fail
  (a red gate, a reverted fix, a review that reopens it) mean the route is wrong, not unlucky.
  Stop patching, write down why each round failed, and choose a different route in a new
  pre-execution round before a fourth attempt.

## Expert standard

For every non-trivial decision, name the expert and the published benchmark they would use.
If you can say why they would reject your choice, it is already wrong — change it. Prefer
the feasible ideal over the cheap satisfier. Research before deciding, not after being
challenged: look it up (official docs, standards, papers, the issue tracker) and cite the source in
the PR. Weight methodological correctness, current practice, usability of the actual
path a person takes, and quality-of-life. Full text: `docs/agents/lessons.md`.

- **Ask of every feature: is it correct and production-ready?** Research it online before
  deciding. Name the authoritative source (a standard, the library's documentation, a
  peer-reviewed paper, or the weight of published practice) and cite it in the PR. Prefer what
  that source supports over what satisfies the stated constraints most cheaply. Weight
  scientific and methodological correctness first, then current state-of-the-art practice,
  then the usability and quality-of-life of the learner's or maintainer's actual path.
- **Retrospective and plan for every round.** Before a round, read the wiki
  (`docs/agents/lessons.md`) for the class of issue at hand and write the plan: routes, risks,
  the tests that will prove it. After the round, record what failed, its root cause and the
  guard that stops it recurring, so the next round does not re-diagnose it.

- **Pre-execution round.** Before building, name at least two routes, try each at the smallest
  scale that can tell them apart (a spike, a probe, a measurement), and choose against the
  expert's benchmark. The PR names the routes rejected and why.
- **Preamble and retrospective.** Open a round by reading the last rounds' lessons and the issues
  they left (`docs/agents/lessons.md`, open PRs); close it by recording what failed, its root cause,
  and the guard that now catches it.
- **Red-team before shipping.** Attack the chosen route as a hostile reviewer would: edge cases,
  bad input, the path a confused person takes, and every other place that shares the root cause.
  Fix the class, not the instance.
- **Flag similar bugs together.** When a defect is found, search for every other place with the
  same root cause before reporting, and report them as one group: the shared cause, each place
  (file:line), which ones this change fixes and which it leaves, and why.
- **Focus subsequent reviews on newly modified code.** A review after the first one reads the
  diff since the last review first and hardest (new code is where new defects are), then checks
  that the earlier findings stayed fixed; it does not re-litigate settled, unchanged code.
- **Simulate the platform's budgets.** Code that runs under a per-invocation or per-day limit
  (Workers subrequests, D1 queries and rows written, CPU time) counts what it spends against the
  documented limit in a test, at the size the data will reach, and stops cleanly with a logged
  reason before the platform stops it. 11 Dec 2026: reconciliation spent about 10 + 7
  subrequests per Mercado Pago charge against Free's 50, and each refused rate-limit hit was a
  billable row write (`workers/billing/src/budget.mjs`, `tests/reconcile.test.mjs`).

- **Simulate drift.** Code that reads lesson content, or a value another file owns, gets a
  test that applies the edits a future round will make (insert, retitle, untag, delete, a new
  id format, a changed constant) and states what must survive. A value kept in two files gets
  a test that reads both. An operator runbook is such a reader: every script line it quotes,
  path it names and version it pins is tested against the scripts, and every dashboard step
  cites the official doc it was checked against, with the date
  (`workers/billing/tests/redeploy-runbook.test.mjs`).
- **Simulate the platform, not only the content.** A local stack that behaves differently from
  production on an undocumented point is not evidence for that point. Name the assumption (rule
  order, header merging, caching), make the code correct under every plausible behaviour, and
  test all of them. 24 Nov 2026: `wrangler dev` applied `_headers` rules in file order and
  pyarcana.dev did not, so "/" got two CSPs and never hydrated while every local check passed
  (`src/lib/cloud/headers.ts` verifyHeadersFile, `scripts/serve_out_rule_order.mjs`).

## Fail loudly

Every test, gate and script fails verbose, with a diagnosis a stranger can act on: what failed,
where (file:line, id or URL), expected against actual, and the likely cause or next step.
An assertion carries a message naming the defect it guards. A gate that cannot run prints
`REFUSED` and why, and exits non-zero. A silent fallback, a bare `assert x`, or an exception
swallowed on a claimed path is a defect.

## Invariants

- 52 active sections, unique stable IDs; exercise IDs `Sxx-Ty-Z-En` stay present.
- Progress serialises round-trip; migrations are idempotent and never destroy completed work;
  invalid persisted state fails safe.
- Progress keys: storage `python-ds-progress`; fields `completedSections`,
  `completedSubSteps`, `quizScores`, `lastVisited`, `bookmarks`, `startDate`,
  `isHydratedFromServer`.
- Additive media never alters completion state.

## Protected paths

`src/lib/course/sections/` · `src/lib/course/index.ts` · `src/lib/progress-store.ts` ·
`src/lib/progress-sanitize.ts` · `prisma/migrations/` · `public/` · `tests/` ·
`scripts/*regression*` · `scripts/static_public.spec.ts` · `learning_roadmap_52_V3.md` ·
`.github/workflows/` · `CODEOWNERS` · `docs/process/REVIEW_ROLES.md` · this file.
Inactive legacy files are `INACTIVE_PRESERVED`: excluded from manifests, never deleted.

## Testing layers

STATIC lint, `tsc`, both builds, secret scan · UNIT/CONTRACT adversarial suite, V3,
preservation · E2E Playwright against the built app, traces and media retained on failure ·
LIVE post-deploy smoke on Pages, content compared at the SHA. Don't use E2E where a unit
test localises better, or a unit test as proof of a user journey.

Learner prose follows `docs/policies/HANDCRAFTED_WRITING_PROTOCOL.md` (canonical; the
`.docx` is a generated copy), distilled in `audit/fixer/writing_rules.md`.
