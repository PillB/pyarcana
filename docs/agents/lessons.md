# Agent lessons and rationale

Moved verbatim from `AGENTS.md` on 2026-09-14 so the root file can stay short and
command-first. The root keeps every rule as a one-line constraint; this file keeps the
reasoning and the incidents behind them, because a rule without its reason gets argued
away the first time it is inconvenient.

Read the relevant section when a root rule seems wrong for your situation. It is probably
here for a reason that already cost something.

## Delegating to subagents: the model ladder

Any session that hands work to Claude subagents follows [`model-ladder.md`](model-ladder.md):
start on Haiku, hand a task up to Sonnet and then Opus only on verified failure, stop (never hand
up) on a usage limit, an abort or an empty result, and verify one level above the drafter. Its
reusable workflow script, recreation tests and ledger are in [`model-ladder/`](model-ladder/).

## Expert standard (binds every feature and every decision)

The bar is not "meets the stated constraints". The bar is what the best
practitioner in the relevant field would judge correct, measured against
evidence: peer-reviewed results, the preponderance of published research,
standards bodies, or the authoritative reference for that domain.

For each non-trivial decision:

1. **Name the expert and the benchmark.** Who would review this — an
   accessibility specialist, a psychometrician, a statistician, a distributed
   systems engineer, a Spanish-language editor — and against what published
   standard or result?
2. **State why they would reject the current choice.** If you can articulate
   that reason, the choice is already wrong. Do not ship it and note the
   objection; change it.
3. **Prefer the feasible ideal over the cheap satisfier.** A gate that passes
   because it measures nothing, a selector that resolves because it names
   `body`, a definition that restates its own label — these satisfy the
   constraint and fail the expert. Optimising for the constraint is how a
   codebase accumulates work that looks done.
4. **Research before deciding, not after being challenged.** Where a field has
   a settled answer — WCAG thresholds, reading-rate meta-analyses, Mayer's
   multimedia principles, item-writing guidelines for assessment — find it and
   use it. Where it does not, say so rather than inventing authority.

**Every trade-off is stated to the user, never absorbed.** If the ideal was not
reached, the report says what was traded, why, and what the expert would still
object to. Silence about a known gap is a false claim of completeness. The
same applies to scope: work left undone is named, not omitted.

Particular weight goes to:

- **Methodological and scientific correctness.** Claims about statistics,
  measurement, ML, security or systems behaviour must be true as an expert in
  that field would state them, not merely defensible to a beginner. A worked
  example whose narrative and output disagree is a defect regardless of whether
  any test caught it.
- **State of the art.** Prefer current accepted practice over what merely
  works. Where the repository's existing pattern is behind the field, say so.
- **Usability and intuitiveness of the flow.** A feature a user cannot find,
  cannot reach by keyboard, or reaches only by accident is not finished.
  Walk the actual path a person takes, at the sizes and on the devices they
  use, before calling it done.
- **Quality-of-life.** Defaults that spare a person work, states that survive
  a detour, controls placed where the hand already is. These are part of the
  feature, not polish to be deferred.

**Verification follows the same standard.** A passing gate is evidence only if
it can fail: demonstrate it by breaking the thing it guards and watching it
report. Empty findings prove nothing on their own.

### Pre-execution and red-team rounds

Design by comparison, not by the first idea that works. Before building, write
down at least two routes and run each at the smallest scale that separates
them: a spike, a probe against the real page, a measurement on real content.
Judge them against the expert benchmark above, choose, and record the routes
rejected with the reason, so the next reader does not re-litigate them.

Then attack the choice before it ships: hostile and malformed input, the path a
confused learner takes, small screens and keyboard-only use, and every other
place in the repository that shares the same root cause. A finding that recurs
elsewhere is fixed as a class. (Worked example: PR #169 compared per-block,
per-topic and per-subtopic theory checkpoints, and a browser walk then found
three defects the unit tests could not see.)

### Simulate drift before it happens (retrospective, PR #169)

Every defect found in PR #169 after its first push had the same shape: the new
code was right for today's content and today's files, and something else moved.

| What happened | Root cause | What now prevents the class |
|---|---|---|
| CI's static journeys failed twice after every gate in "Done means" had passed | The browser journeys ran only in CI; nothing local could run them without `playwright install` | `npm run test:static-journeys` (same build, server and specs as CI), `PW_CHROMIUM_PATH`, listed in "Done means" |
| A second `[data-section-id]` element made QA reports ambiguous | A consumer selected by a generic attribute, not by the element it meant | `QAFooterBridge` selects the section root by name; a test forbids the attribute elsewhere |
| The URL effect rewrote `#S05` to the slug | A "normalising" write changed a value another feature captures | The effect writes only the tab suffix; the journey spec guards it |
| The ← button covered «Recursos» | The sidebar width lived in `page.tsx` and its offset in another file | A test reads both and fails with both numbers |
| An inserted lead-in would have renamed a part (`…#2`) and orphaned its checkpoint | Grouping depended on block adjacency, which content rounds change weekly | Found by simulation, fixed, and the simulation is kept |
| A tag in a new format made the checkpoint button a silent no-op | A validator pinned to today's id format, failing closed without a word | Any plain token is accepted; a refused key logs which key and section |
| Two older tests pinned source text and broke on a refactor | Tests asserting how the code is written | Listed under tautological forms: "Restating the implementation" |
| `e2e_max/13` had been failing before it reached its subject, and `e2e_max/02` failed on all 52 sections | A spec no CI job runs rots unnoticed: a first-visit modal took every click | The four specs that run on the static build are a CI step (`npm run test:lesson-e2e`); the modal is dismissed once, in the suite's config |
| The storage list a learner reads did not name the checkpoint record | The test that guards the list scans two folders, and the new key lived in a third | The key is listed, and its own test fails if it leaves the list |

The rule: when code reads lesson content or a value owned elsewhere, write the
simulation with the feature. Take the real 52 sections, apply the edits a
future round will make with a seeded generator (so a failure reproduces), and
assert what must survive: nothing lost, nothing invented, saved learner state
still meaningful. `src/lib/course/lesson-navigation-drift.test.ts` is the
worked example; it found two defects in code whose unit tests were green.

Still undone, named: the other `scripts/e2e_max/` specs (exhaustive shards,
admin and student flows) need the dynamic app and its accounts and are run by
no CI job.

### Fail loudly, with a diagnosis

A failure is only useful if the person reading it can act without re-running
anything. Every test, gate and script reports:

- **what** failed, in the words of the defect it guards ("the sanitizer drops
  S01-T1-B#2"), not just "assertion failed";
- **where**: file and line, id, URL or section;
- **expected against actual**, both printed;
- **the likely cause or next step**, when known.

A gate whose preconditions do not hold prints `REFUSED` with the reason and
exits non-zero; it never reports a pass it did not measure. Silent fallbacks,
bare `assert x`, `catch {}` on a claimed path, and logs that say "error" with
no subject are defects in their own right.

### One failed hypothesis, then research

The first guess about an error is a hypothesis. **If it turns out wrong, stop
guessing and go find out how the error is actually caused and solved** — the
library's issue tracker, its source, the spec, the standard, or the accounts of
people who hit the same message. A second guess costs another edit, another
build and another test cycle, and lands no closer than the first.

The tell is the shape of the reasoning: "it must be X" followed by "then it must
be Y". Each is a fresh story fitted to the same symptom, and neither is evidence.
Prefer the diagnostic that names the cause outright — read the actual error
context, print the real state, dump the element the tool says is intercepting.

Record what the cause turned out to be in the commit message. An error explained
once should not have to be diagnosed twice.

### A blocked dependency is a stop, not a retry

If a task or gate needs another service, agent or API and that resource is
unavailable, unstable, rate-limited or out of quota, **stop and tell the user**.
Do not keep calling it, do not work around it silently, and do not let a batch
run to completion against a resource that already refused the first request.

Retrying a blocked resource costs time and quota and produces nothing. Worse, it
buries the real news — that the work cannot be finished right now — under a wall
of identical failures the user has to read to discover it.

What to do instead:

1. **Stop at the first refusal** that is clearly about availability rather than
   about the request: quota, rate limit, auth failure, service down, timeout on
   every call. One retry to rule out a transient blip is fine; a second is not.
2. **Say what is blocked, what it blocked, and what remains undone.** Name the
   sections, files or checks that did not get their answer.
3. **Do not substitute a weaker signal without saying so.** Falling back to an
   older report, a cached result or your own judgement is sometimes right, but
   it is a different kind of evidence and must be labelled as one.
4. **Never report the blocked work as complete.** A gate that could not run is
   not a gate that passed. Counts drawn from a partially-refreshed dataset are
   stale in the parts that were refused, and saying so is mandatory.

This has already gone wrong here: a review batch hit `usage limit` on its first
call and was allowed to run through eleven more identical failures, and the
finding totals were briefly reported as if all sections had been re-reviewed
when twelve still carried data from an earlier run.

### "Shipped" means the content is live, and SHAs do not prove it

Before reporting work as shipped, confirm the change itself is at the deployed
SHA. Check the content, not the commit:

```sh
# Brace the variable. In zsh, "$SHA:AGENTS.md" is not what you wrote:
# ':A' is a parameter modifier meaning "absolute path", so the argument
# becomes <abspath>GENTS.md, git errors, and a piped `grep -c` prints 0 --
# a missing-content result produced by the shell, not by the repository.
git show "${DEPLOYED_SHA}:path/to/file" | grep -q '<the thing you added>'
```

Check the exit status or read the output. A `grep -c` on an empty pipe returns
0 whether the content is absent or the command failed, so a bare count is not
evidence of absence until you have seen `git show` succeed.

Do **not** use `git merge-base --is-ancestor <your-commit> main`. Squash-merge
rewrites history: the branch commit is never an ancestor of the squashed result,
so that check reports "not in main" for work that is plainly there. It fails
open in the other direction too -- an ancestor commit whose change was later
reverted still passes.

This is not hypothetical in either direction. A commit here was pushed to a
branch whose PR had already merged, sat orphaned, and was reported as shipped;
its tooltips and tutorial steps were on no branch anyone would deploy. The
ancestor check was then written as the fix, shipped, and immediately reported
"NOT in main" for the recovered commit that had just been squash-merged. The
first version of a verification is not automatically better than no
verification -- test the check itself against a case whose answer you know.

A second signal is worth naming: **an unexplained change in a test count is
evidence, not noise.** The node suite went 237 to 236 between two runs here.
The preservation sentinel showed no deletions, so it was written off as a
misread. The real cause was that the branch under test no longer contained the
commit that added the missing test -- the orphan, visible an hour before it was
found.

### Tautological tests considered harmful

A test that cannot fail is worse than no test, because it converts an unchecked
area into one that looks checked. Delete or fix them on sight; never add one to
raise a count.

Recognisable forms, all of which have shipped in this repository:

- **Comparing a value to itself.** `digest_a = f"deps:{h}"` next to
  `digest_b = f"deps:{h}"`, then asserting they match — it proves the language
  is deterministic, not that two builds agree.
- **Asserting the shape of a pass.** A probe branch that returns
  `{clipped: [], overlaps: []}` without measuring anything.
- **Matching nothing.** A parser looking for `rgb()` against an `oklch` theme,
  or a term scan whose regex never fires: zero findings reported as zero
  defects.
- **Restating the implementation.** Asserting a helper is called by name rather
  than asserting the guarantee it exists to provide; the test then breaks on
  renames and passes through behaviour changes.
- **A satisfiable-by-degenerate-answer check.** `body` matches exactly one
  element and is an ancestor of everything, so an element-selector test that
  only checks uniqueness and ancestry accepts the useless answer.
- **A copy of the code under test.** A test that re-implements the function so
  it can run in isolation tests the copy; the original changed and the copy kept
  passing.
- **Vacuous truth.** `all()` over an empty list, a subset check against an
  empty allowlist, a loop whose body never executes.

The check to apply before committing any test: **name the change to production
code that would make this fail.** If you cannot, it is tautological. Where the
cost is low, prove it — break the thing, watch the test go red, restore it, and
say so in the commit message.

---

## Release readiness (READY)

Do **not** report READY if any of:

- unapproved deletion  
- learner progress can be lost  
- tests weakened  
- build/type failures ignored  
- mocks on claimed production paths  
- critical E2E flaky  
- live deploy differs from tested SHA  
- core feature has only local evidence  
- a decision fails the expert standard above and the objection has not been
  stated to the user  
- a known gap, unfixed finding, or unmet target is absent from the report  
- work is reported as shipped without confirming the **content** is present at
  the deployed SHA  

---

Changes to this policy require independent human or verifier review
(CODEOWNERS).

---

## chore(lint): cyclomatic complexity ceiling

**Ceiling: 15.** Enforced by `node scripts/complexity_gate.mjs`.

McCabe's original guidance puts 10 at the edge of what one reader holds in mind at
once; most TypeScript/React codebases settle at 15. This repository's worst function
scores 90, so a hard ceiling applied today would block every change and be switched
off within a week — which is how complexity limits usually die.

So the ceiling is real and the enforcement is directional. The number of functions
above 15, and the worst score, may fall and may not rise:

```bash
node scripts/complexity_gate.mjs            # fails if complexity grew
node scripts/complexity_gate.mjs --update   # re-baseline after reducing debt
```

Baseline lives in `audit/fixer/complexity_baseline.json`. At the time of writing: 34
functions above the ceiling, worst 90 (`components/course/Dashboard.tsx`).

**New code meets 15.** A function that would exceed it gets split before it lands —
not silenced with a disable comment. When a change pushes the count up, the fix is to
split the new function or reduce debt elsewhere first, and the gate says which
functions are worst so the choice is informed.

**The trade-off, stated:** a ratchet tolerates existing debt indefinitely if nobody
touches it. It buys enforceability at the cost of never forcing the 90 down. Reducing
`Dashboard.tsx` is real work that this gate schedules but does not do.

## Traps of the Claude Code cloud sandbox, and how to avoid them (Sesión 0, 5–6 Oct 2026)

Each one cost at least one failed attempt while building `/empezar`; several recurred. Root cause
first, then the fix that worked.

- **`bun install` fails with 403 on every tarball.** `bun.lock` pins tarball URLs to
  `registry.npmjs.com`. The sandbox proxy lets `registry.npmjs.org` through and refuses the `.com`
  alias. Fix: back up `bun.lock`, rewrite `registry.npmjs.com` to `registry.npmjs.org` in it, run
  `BUN_CONFIG_REGISTRY=https://registry.npmjs.org bun install --frozen-lockfile`, then copy the
  backup back. Check `git status` shows `bun.lock` unchanged. Never commit the rewritten lockfile.
- **`pkill -f <pattern>` kills your own shell** when the pattern also appears in the command line
  that runs it (AGENTS.md already warns about `pgrep -f`). It struck again with
  `pkill -f serve.mjs`, and the background job died with exit 144. Fix: keep the PID when you start
  a process (`cmd & echo $! > pid`) and `kill "$(cat pid)"`.
- **Top-level `await` in a `.mjs` script breaks the unit tests that import it.** `node --import
  tsx` loads an imported `.mjs` as CommonJS, and esbuild refuses top-level await in CJS. `npx tsx -e`
  evals are CJS too. It struck twice (`scripts/setup_screenshots.mjs`, the prose-audit dump). Fix:
  end a script with `main().catch(…)` behind an "am I the entry point" check, and use static
  imports in `tsx -e` code.
- **A scratch script outside the repo cannot import `playwright`.** Node resolves packages from the
  script's own directory upwards, and the scratchpad has no `node_modules`. It struck three times.
  Fix: write throwaway scripts into the repo (`scripts/.name.mjs`, deleted after use), or run them
  with the repo as the working directory and an absolute import path.
- **Images from `raw.githubusercontent.com` can be 130-byte text files.** Repositories that keep
  images in Git LFS (`microsoft/vscode-docs`) serve a pointer there. Fix: fetch
  `https://media.githubusercontent.com/media/<owner>/<repo>/<branch>/<path>`, and check every
  download with `file` before using it.
- **Most documentation websites are blocked, their source repositories are not.** python.org,
  docs.github.com, learn.microsoft.com, code.visualstudio.com and git-scm.com refused the proxy
  CONNECT; `git clone`, raw GitHub and the LFS media host worked. Read the docs and the programs'
  own strings (installer `.wxl`, `gh` Go sources, Git's `po/es.po`) from GitHub instead of
  guessing, and mark anything read only from a search snippet as such.
- **A bare `npx tsc --noEmit` does not know `import x from './a.png'`.** Next's image module types
  come from `next-env.d.ts`, which is generated and gitignored. Fix: `src/types/next-image-types.d.ts`
  references `next/image-types/global`.
- **A chained gate hides everything after its first failure.** `npm run test:ux-gates` stops at
  `test:first-use-all`, which fails before any change of yours. Run the rest one by one before
  reporting, and compare each failure with a clean worktree of the base commit before calling it
  pre-existing.
- **A ratchet gate that is already red stops being read.** `complexity_gate.mjs` failed from 5 Oct
  (34 against a baseline of 33), and every later round reported it as "pre-existing". Root cause,
  found by diffing the offender lists at the baseline commit and at HEAD: `QATour` reached 18 in
  `ac4f4ad`. When a gate is red at base, name the function and the commit, so the red gets fixed
  instead of inherited.
- **`npx playwright test` reports every test failed when Playwright cannot find its own Chromium
  build.** The repo's `@playwright/test` wants `chromium_headless_shell-<rev>`, which the sandbox
  does not have. Fix: a throwaway config that spreads `playwright.config.ts` and sets
  `use.launchOptions.executablePath: '/opt/pw-browsers/chromium'`. Read the first error before
  counting failures: "11 failed" was 11 launch errors and zero findings.
- **Codex in the cloud sandbox: device sign-in, once the hosts are allowed.** `npm i -g
  @openai/codex` works, because the npm registry is reachable. A sandbox has no browser for the
  default `codex login` and its `localhost` callback, so use `codex login --device-auth`: it
  prints a URL and a one-time code, and the owner approves on any device. The alternative is
  `printenv OPENAI_API_KEY | codex login --with-api-key`, with the key stored as an environment
  secret and never pasted into chat. Both need `auth.openai.com`, `api.openai.com` and
  `chatgpt.com` in the environment's allowed domains. On 6 Oct 2026 they were refused
  ("error sending request for url (https://auth.openai.com/api/accounts/deviceauth/usercode)").
  Codex then runs under the same network policy as Claude, so it can fetch only what the sandbox
  can reach.
- **A network allowlist change is not instant, and it belongs in the environment.** The
  claude.ai account setting (Settings → Capabilities → Domain allowlist) does not govern Claude
  Code cloud sessions; the environment's own Network access setting does. After the environment
  changed, curl passed within minutes while Chromium still got "Host not in allowlist" once. Retry
  a refused capture once before calling it blocked. GitHub separately serves a bot-protection page
  to automated browsers; capture GitHub's own pages by hand rather than working around it.

## Proposal 10 section fixes: errors met and how they were closed (S04–S13, 17–19 Nov 2026)

Each entry gives the symptom, the root cause, the fix, and the guard that stops it from coming
back. Read this list before a section round; every item cost at least one failed run.

- **An exercise passes the wrong answer it exists to correct.** Symptom: 13 S07 We Do exercises
  printed the expected output with `lower` where `casefold` is taught, with `search` where
  `fullmatch` is taught, without `\b`, or without NFC. Root cause: each exercise checked only
  the easy input, so its expected output did not separate the right answer from the wrong one.
  This is a weak test oracle: the test runs the code but checks too little to notice a fault.
  Mutation testing measures exactly this ([Schuler & Zeller, ICST 2011, "Assessing oracle
  quality with checked coverage"](https://www.st.cs.uni-saarland.de/publications/files/schuler-icst-2011.pdf)).
  Fix: add the input where the two answers differ (`straße`/`STRASSE`, `LIMA`, a ten-digit run,
  `lim-02`, an NFD pair, an empty side, `Ana Ana`/`Ana` scored 1.0). Guard: for every
  exercise, plant the wrong answer in the reference solution and require the pinned output to
  change (`MUTANTS` in `tests/adversarial/test_proposal10_s07.py`). Also confirm each starter
  prints something other than the pin.
- **`repr` hides the bug a Unicode exercise teaches.** `repr('José')` and `repr('José')`
  both print `'José'`, so the learner cannot see why `==` fails. Fix: print `ascii()`, which
  escapes non-ASCII characters (`'Jos\xe9'` versus `'José'`); see the
  [`ascii` built-in](https://docs.python.org/3/library/functions.html#ascii). Guard: a mutation
  that drops NFC must change the output.
- **A local fix created a contradiction elsewhere.** Patching the S07 particle counterexample to
  "accept exactly three tokens" contradicted T1-B, where `María del Carmen Quispe Ríos` is ok.
  Root cause: the finding was fixed inside one block without searching the section, the We Do
  and the exam bank for the same rule. Fix: one rule everywhere (fewer than three tokens, or a
  particle among the last two, goes to review). Guard: `test_two_tokens_go_to_review_everywhere`
  reads the theory, the We Do and the bank together. Before you change a rule, grep for every
  place that states or runs it.
- **"Earlier sections use it" is not evidence that a construct is taught.** S02 contains
  `__name__` 51 times, yet `test_forward_dependencies` (D9) holds the entrypoint idiom until S10
  teaches modules. Those S02 hits are owed debt in the ratchet, not teaching. Adding
  `if __name__ == "__main__":` to the S07 You Do broke D9. Beginners find this idiom confusing
  before they import their own modules (see the [python-dev discussion of a beginner-friendly
  alternative](https://discuss.python.org/t/built-in-is-main-function-as-a-more-beginner-friendly-alternative-to-if-name-main/18570)).
  Fix: tests are plain `assert` lines at the end of the file. Guard: before you introduce an
  idiom, check `D9_OWED`/`D10_OWED` in `tests/adversarial/test_forward_dependencies.py`.
- **A rewritten retrospective lost its required shape.** `test_s07_text_first_quality` requires
  each We Do retrospective to name a cause (`porque`, `causa`, …) and a transfer (`transfiere`,
  `aplica`, …). A clearer rewrite dropped both words. Fix: keep one causal clause and one
  transfer sentence. Guard: run the section's own quality tests after any retrospective edit.
- **A docstring rewrite broke an exact-string test.** `test_you_do_places_review_state_in_the_return_contract`
  asserts the one-line docstring `"""→ {raw, normalized, transforms, status, review_reasons}."""`.
  Fix: keep that line and put extra guidance in comments. Guard: `grep -rn` the old text in
  `tests/` before you change any starter line.
- **Anchors schema field guessed instead of read.** The ledger script used `['fingerprint']`; the
  anchors file stores `['sha256']`. Fix: read one record before writing code against it.
- **A hint that is a prefix of a `hints` entry matched twice.** `P.rep` asserts an exact count,
  so the patch stopped. Fix: replace `hint:` first, or anchor on the full line.
- **A mutation test that changes nothing proves nothing.** An S06 test used an input where both
  answers agreed. Fix: `caught()` raises on a no-op mutation, and each suite has an irrelevant
  edit that must not be caught.
- **Ledger conflicts on every merge.** Each section PR appends rows to the same JSON list. Fix:
  after `git merge origin/main`, rebuild the rows with the renumber script (main's rows, then
  this branch's new rows from main's max). Never hand-edit row numbers.
- **The strict output audit runs longer than a default 120 s tool timeout.** It is not stuck.
  Run it with a 590 s timeout and read its summary line.
- **Codex review is rate-limited.** On #162 the Codex bot reported "usage limits" and no review.
  This is a blocked dependency: report it, do not retry it, and do not treat it as a pass.
- **S08: a step-bounds helper matched the wrong exercise when `id` came before `subtopicId`.**
  The patch helper `rex()` located an exercise by searching backwards for `subtopicId:`, but
  half of the S08 We Do steps list `id` first, so the window covered the previous exercise and
  the replacement found nothing. Root cause: the helper assumed a key order that TypeScript
  object literals do not guarantee. Fix: bound a step by the object braces (`\n      {\n` to
  the next one or the closing `],`). Guard: the helper asserts an exact count, so a wrong
  window stops the patch instead of editing a neighbour.
- **S08: `tell()` works on `io.StringIO` but fails on an open file inside a `for` loop.** The
  theory recovers `raw` with `stream.tell()` on a `StringIO`. A learner who copies it to
  `open(path)` gets `OSError: telling position disabled by next() call`. Root cause:
  `TextIOWrapper` disables `tell()` while it iterates by line, because its read-ahead buffer
  makes the position ambiguous ([bpo-37036](https://bugs.python.org/issue37036),
  [Stack Overflow 49785865](https://stackoverflow.com/questions/49785865)). Fix: the theory and
  the You Do say to read the file with `read_text` and walk the text with `StringIO`. Guard:
  `test_proposal10_s08.test_the_tell_trap_is_real` runs the failing case, so the warning stays
  true.
- **S08: an mtime check can pass by accident on a coarse clock.** Comparing `st_mtime_ns` of a
  file and its `write_bytes` copy can be equal when both writes land in the same kernel clock
  tick (Linux file timestamps use a coarse clock). Fix: the fixture sets a fixed past mtime
  with `os.utime(..., ns=...)` before the copy, so only `shutil.copy2` keeps it. Guard: the
  `write_bytes` and `shutil.copy` mutants in `test_proposal10_s08` must be caught.
- **S08: "never trim the key".** EXAM-04's finding suggested shortening the keyed option, but
  `test_exam_length_cue` says to lengthen the distractors instead, and a trimmed key stayed the
  longest anyway. Fix: keep the key's wording, lengthen the three distractors with plausible
  wrong reasons, and lower `LONGEST_IS_CORRECT_OWED` by one. Guard: read the ratchet's message
  before following a finding's suggested fix.
- **S08: an exit-1 demo that the inputs cannot produce.** With correct loaders, `n_in` always
  equals `n_clean + n_quarantine`, so the You Do's "broken counts → exit 1" could not be shown,
  and `try/except` is held until S09 (D10). Fix: a `DEMO_RECONCILE_ROTO` flag passes a
  hand-written broken source to `build_manifest`; the uncaught `ValueError` makes Python exit
  with code 1, which S01 teaches the learner to read with `echo $?`. Guard:
  `test_the_exit_1_demo_exits_1_before_running`, with the flag-off run as the negative control.

- **S09: a rewritten option list moved the answer away from `correctIndex`.** Symptom: self-check
  q7 ("¿Por qué es dañino un `except:` bare?") marked "se salte el bloque finally" correct.
  Root cause: the old options ended with the key at index 3; the rewrite kept the key text but
  put a new distractor after it, and `correctIndex: 3` was not touched. The length-cue test
  caught it only by luck (the wrong "key" was longest). A miskeyed item is the first flaw item
  writing guides check for ([Haladyna, Downing & Rodriguez 2002, "A review of multiple-choice
  item-writing guidelines"](https://doi.org/10.1207/S15324818AME1503_5); the [RSC item-writing
  flaws instrument](https://pubs.rsc.org/en/content/articlehtml/2019/rp/c8rp00262b)). Fix: put
  the key back at its index. Guard: `test_rewritten_options_keep_the_answer_key` pins every
  rewritten question's key text, and a diff script compares each key with `origin/main`'s key
  (only intended rewrites may differ). Run that diff for the self-check and the exam bank after
  any option edit.
- **S09: a key and a distractor tied for longest.** Lengthening distractors to beat the length
  cue can land exactly on the key's length; `assertLess` treats a tie as a cue. Fix: lengthen the
  distractor further. Guard: the per-question `assertLess` in the section test.
- **S09: a count in the instructions went stale after the output grew.** T4-A-E3 gained three
  cases but its `tests` text still said "4 líneas". Root cause: the output changed and only the
  preamble was updated. Fix: "7 líneas". Guard: run every We Do and I Do solution and compare
  each "N líneas"/"seis líneas" claim with the real stdout line count before committing
  (read the context: "tres … y tres" is six).
- **S09: the prose baseline in `course-state/prose_quality_report.json` on main was stale.** It
  showed 6,395 words for S09; a fresh run on `origin/main` gives 7,686 and 16 long sentences.
  Comparing against the stale file hides or invents regressions. Fix: regenerate the baseline in
  a detached `origin/main` worktree (`course_event_extractor` then `prose_quality_audit.py S09`)
  and compare against that. When a split puts a `snake_case` identifier at the start of a
  sentence, lead with a noun ("Los casos una_fila_data…"); never capitalise the identifier.

- **S10: one config contract told two ways.** Symptom: the theory said `ingest` needs
  `input_path`, while the `validar_tarde` demo failed with `KeyError: 'manifest_path'` on
  `ingest`. Root cause: the demo was written for a different subcommand and the error text was
  never checked against the contract paragraph. Fix: the demo now runs `report`, so the contract
  is single (`ingest` → `input_path`, `report` → `manifest_path`). Guard:
  `test_one_contract_per_command` requires the same command-to-key mapping in all three blocks
  that state it, and the demo's output to name `report`.
- **S10: a You Do whose invariants had no test.** The brief asked for exit 2 on a bad flag and
  for an import that prints nothing, but the shipped suite tested neither, so a package that
  printed on import passed. Fix: `InvariantTests` in starter and solution. Guard: the section
  test builds a package that prints on import and requires the suite to fail on it (negative
  control), and requires it to pass on the clean solution.
- **S10: demos used an API the course had not taught.** `redirect_stdout`/`redirect_stderr`
  appeared in three demos with no explanation. Fix: a one-sentence gloss at each first use in a
  block, because a learner may open any block first. Guard: before adding a stdlib helper to a
  demo, grep the earlier sections for it; if absent, gloss it where it is used.
- **S10: patch anchors matched the wrong copy.** New preambles quoted the demo's output, so an
  anchor like the output string matched twice, and a bare `"feature"` inside a TS
  double-quoted string broke the parse. Fix: anchor outputs with the `output: ` prefix, write
  quotes as `\"` (in a Python patch source, `\\"`), and let the patch helper assert the count.
- **S10: `meta_leaks` counts the Spanish word "todo".** `prose_quality_audit.py` compiles its
  leak pattern with `re.I`, so "si todo sale bien" scores as a `TODO` leak; S10 went from 6 to 8
  this way, with no real leak. Not fixed here (the audit is outside the section's scope). Guard:
  when `meta_leaks` rises, list the matches before rewording; never reword correct Spanish to
  satisfy a false positive. The fix, when scheduled, is to drop `re.I` for `TODO|FIXME`.
- **S10: a correct gloss moved three concept ratchets.** Naming `contextlib` in the S10 demos
  matched an alias of `context-manager`, which then reached three sections (S09, S10, S38) and
  became load-bearing: figure target +4, figure debt +4, one more D3 offender, and one fewer
  unexemplified concept. Root cause: not a regression; the dependency was real and had been
  invisible. Fix: raise `FIGURES_OWED`, `FIGURE_TARGET_FLOOR` and `D3_SUBTOPIC_OWED` with a dated
  line, and lower `UNEXEMPLIFIED_CONCEPTS_OWED`, on the proposal 05 `f-string` precedent. Guard:
  when a ratchet in `test_concept_depth_ratchets` moves, diff `build_concepts` output between
  `origin/main` and the branch before deciding; never drop the term to make the count fall back.

- **S11: one class name, three shapes.** `Transaction` had four fields in the We Do and the You
  Do, three in a theory counterexample and in T1-B-E1; `ResolvedEntity` had one, two or a
  document field depending on the block. A learner who copied one block and called it as another
  got a `TypeError`. Root cause: each block was written on its own, and nothing compared class
  definitions across a section. Fix: one field list per class (the date exercise T2-A-E2 is
  exempt and named). Guard: `test_one_shape_per_class` parses every `class X` body in theory,
  demos, starters, solutions and the You Do starter.
- **S11: a warning about a failure the default code does not produce.** The theory warned that
  a mutable entity's hash "changes" in a dict; a plain `@dataclass` (eq by fields, not frozen)
  has `__hash__ = None`, so the learner meets `TypeError: unhashable type` instead
  ([Python docs, dataclasses: `unsafe_hash` and `eq`](https://docs.python.org/3/library/dataclasses.html#dataclasses.dataclass)).
  Fix: the block runs the plain dataclass first and prints the real error; the changing hash is
  named only for a hand-written `__hash__`. Guard: run the warning's own case before writing it.
- **S11: an oracle that says "solo si todo está correcto" and is not.** The You Do `test_domain`
  printed `tests_pass` for six variants that break stated requirements (blank ids with spaces,
  three decimals, the same id on both sides, exclusive bounds, `is_fraud` on a class). Fix:
  cases for each. Guard: `YouDoOracleIsHonest` builds a reference from the starter's TODOs,
  requires it to pass, and requires each of the six mutants to fail.
- **S11: an exam item on a technique no lesson showed.** EXAM-23 asks how to make a test
  deterministic when a service needs the time and a new id; the theory only said "sin reloj de
  red". Fix: a counterexample block (`reloj_inyectado.py`) that injects the clock and the id
  generator, after S09's injected clock. Guard: when an exam item's key names a technique, grep
  the section's theory and demos for it before closing the bank.
- **S11: splitting long sentences after the main baseline showed 0.** Main had no sentence over
  32 words in S11; the glosses this round added nine. Fix: split them before the PR (0 again).
  Guard: compare against a fresh baseline every round, even for a section that was clean.
- **S10/S11: "never the longest" moved the length cue instead of removing it.** The S10 round
  gave every item a distractor longer than the key, so the key became second-longest on 17 of
  24; the strategy simulation showed "pick the second-longest" passing that bank for 100% of
  simulated learners (S11's first pass: 36.5%). It went unseen because S10 was already on the
  owed list for that strategy. Root cause: the fix targeted one strategy, not the cue. The
  item-writing guideline is homogeneous option length, which means no rank the key prefers
  (Haladyna, Downing & Rodriguez 2002, "A review of multiple-choice item-writing guidelines",
  guideline on option length). Fix: spread the key's length rank (S10 now 3/7/7/7, S11 4/6/7/7,
  no rank above 7 of 24, no ties), with three S10 keys longest again on purpose. Guard: the
  section tests assert the spread, not "never longest", and the owed lists in
  `exam-strategy-simulation.test.ts` are re-read after every bank change; a bank leaving an owed
  list must not join another.
- **S11: `*args` in a test loop tripped the first-use gate.** `RelationshipEvidence(*args)`
  inside `test_invalid_evidence_is_rejected` is the `args-y-kwargs` concept, which the course
  teaches later, so `test:ux-gates` reported a first use without gloss. Fix: unpack in the loop
  header (`for left_id, right_id, score in ...`) and pass the three names. Guard: in a demo, call
  with named values; reach for `*` only after the section that teaches it.
- **S12 (P1): a sentence that credited `executemany` with the rollback.** The theory said
  `executemany` with `BEGIN`/`COMMIT` makes a batch atomic and a broken `UNIQUE` gives
  `COUNT(*)==0`. In fact the rows before the failing one stay in the open transaction; only the
  explicit `rollback()` removes them, and the count returns to the count before the batch, not
  to 0 ([Python docs, sqlite3: transaction control](https://docs.python.org/3/library/sqlite3.html#transaction-control)).
  Root cause: the demo's table started empty, so "0" and "the count before" looked the same.
  Fix: the block now runs the batch with and without `rollback()` and prints `2` for the second;
  the self-check key says "conteo previo al lote". Guard: when a lesson states a guarantee, run
  the case where the guarantee's cause is removed and print what happens.
- **S12: a constant printed as if it were measured.** `print("token_logged", False)` and
  `print("pages_fetched", 3, ...)` showed a security property and a count that no code checked.
  Fix: compute both (`token in linea`, a page counter). Guard: the section test plants the leak
  (the token in the manifest) and the missing counter, and requires the output to change.
- **S12: "a hash dumps no PII".** A 12-hex SHA-256 of `{"entity_id": "C001", ...}` was reversed
  by trying 999 ids and three signal lists. Hashing a low-entropy value is pseudonymisation, not
  anonymisation ([FTC, "No, hashing still doesn't make your data anonymous", July 2024](https://www.ftc.gov/policy/advocacy-research/tech-at-ftc/2024/07/no-hashing-still-doesnt-make-your-data-anonymous)).
  Fix: the demo says the hash proves integrity only. Guard: before calling a hash anonymous, count
  the possible inputs; if they can be listed, so can the hashes.
- **S12: two names and three shapes for one contract.** The geo signal key was `verdict` in a
  demo and `kinship_verdict` elsewhere; the geocoder contract was `{lat, lon, label}`,
  `{lat, lon, provider}` and `{lat, lon}`; the provider was `mock` and `authorized_mock`; the
  synthetic cities were Lima/Quito in code and Quito/Santiago in titles. Root cause: the same
  failure as S11's "one class, three shapes", at the level of dict keys. Fix: one name each.
  Guard: `test_one_contract_one_key_one_provider` and `test_one_city_list`.
- **S12: money stored as `REAL`.** The case join used `amount REAL`, the float S02 warns
  against. First fix was integer cents; the owner asked (2026-11-19) whether `Decimal` is taught
  by then. It is: S02 teaches it for soles and S11 reuses it, so S12 stores the amount as `TEXT`,
  writes `str(Decimal(...))` and reads it back with `Decimal(text)`. SQLite has no decimal type,
  and `SUM` over a `TEXT` column converts to float, so the sum runs in Python
  ([SQLite: datatypes](https://www.sqlite.org/datatype3.html)). A counterexample block shows all
  three lines. Guard: before choosing a representation, grep the earlier sections for the type
  the course already uses, and keep it; name the alternative (integer cents) in one sentence.
- **S12: exercises that printed only the cases a wrong answer also passes** (16 of 24). The
  pattern is the one S10 and S11 met: the Límites named a rule (no 500 retry, empty token fails,
  NOT NULL, exact index column) and no printed case exercised it. Guard: for each Límites line,
  name the printed case that fails without it; if none, add one, and plant the mutant in the
  section test.
- **S13: two contracts for one missing input.** A pair with no document got `None` in
  `er_rules.py` ("falta evidencia"), 0.0 in the counterexample and 0.0 in the exercise. The two
  answers mean different things: 0.0 says "different people" and sends the pair to `abstain`;
  `None` says "no data", and `decide_ops_status` sets it apart as `invalid_input`. Root cause:
  each block was written to pass its own output, and nothing compared the blocks. Fix: `None`
  everywhere, with a fourth printed case (A-E) in the exercise. Guard: before changing a
  contract, grep every block of the section for the same input, and add the case to the exercise
  that teaches it. The same check found `auto_fraud False` printed by the theory while the next
  exercise deleted the key; the forbidden keys are now absent and asserted absent.
- **S13: a signal named for what it was meant to measure.** `surname_jaccard` computed the
  Jaccard of the full name, so a learner who built the surname-only score got 1/3 where the text
  said 0.2. Fix: rename to `name_jaccard` in theory, exercises and the You Do. Guard: name a
  value after its input, and test that the old name is gone (`test_one_name_for_the_name_signal`).
- **S13: a test harness that prepended code before `from __future__ import annotations`.** The
  You Do now reads `--synthetic` with argparse, and the probe runs code under `python -c`, where
  `sys.argv` is `['-c']`. Prepending `sys.argv = [...]` gave `SyntaxError`, because a future
  statement must be the first statement of a module
  ([Python reference: future statements](https://docs.python.org/3/reference/simple_stmts.html#future)).
  Without the flag, argparse exits with status 2 by raising `SystemExit`, which derives from
  `BaseException`, so the probe's `except Exception` did not catch it and the probe process died
  ([argparse: exiting methods](https://docs.python.org/3/library/argparse.html#exiting-methods),
  [SystemExit](https://docs.python.org/3/library/exceptions.html#SystemExit)). Fix: insert the
  argv line right after the future import; the new section test runs the file the way the
  runbook says (`python -m demo_n1_dashboard --synthetic` in a temporary directory) and checks
  exit code 2 without the flag. Guard: inject into a module after its `__future__` line, never
  before; test a CLI as a subprocess, not through `exec`.
- **S13: the length-cue ratchet and the per-rank cap pull against each other.** The bank had
  ties and 9 of 24 keys at rank 4. Spreading them first put 6 at rank 1, and
  `test_exam_length_cue` failed: the course-wide "key is longest" count may fall but never
  grow (1018 → 1022). With rank 1 held at 2, the other ranks carry 22 keys, so one holds 8.
  Fix: plan rank 1 first, then spread the rest (2, 7, 8, 7); the section test allows 8 and says
  why. Guard: run `test_exam_length_cue` right after any bank rebalance, before the full gates.
- **S13: a test that parsed the starter up to a named function.** `test_proposal10_p1` read
  `PAIR_CASES` up to `"\ndef main"`; adding `parse_args` between them broke `literal_eval`.
  Fix: cut at the next top-level `def`. Guard: parse a literal up to the next top-level
  statement, not up to a function that happens to follow it today.
- **S13: a rewritten self-check moved a key out of its position cycle.** Each section's
  self-check keys follow a fixed position cycle (`scripts/rebalance_selfcheck_positions.mjs`,
  checked by `test_selfcheck_position_bias`); S13 expects `0, 2, 3, 1` repeating, so question 9
  must keep its key at index 0. Writing new options put it at 2. A new outcome also wrote
  "(ER)", an alias of the glossary term `entity-resolution`, before the theory defines it, and
  `test_surprising_uses_ratchet` caught it. Guard: after rewriting a self-check, keep each
  `correctIndex` as it was and reorder the options around it; after editing outcomes, run
  `test:ux-gates` and grep the glossary aliases (`src/lib/glossary/terms.ts`) for any
  abbreviation you added.

## Proposal 11: capstones and badges, errors met and how they were closed (21 Nov 2026)

- **A generator that is re-run undoes hand fixes.** Symptom: re-running
  `course-state/capstones/_generate_formal_packages.py` replaced CP-N1-A's `demo.py` with the
  pre-#141 version (155 diff lines). Measured on a copy, the two generators together change 2 to 9
  committed files in every other package too. Root cause: #141 marked CP-N1-A as hand-maintained
  in only one of the two generators (`scripts/enrich_capstone_packages.py`), and nothing compared
  generator output with the tree. Packages were edited by hand after the last generation, so the
  generator stopped being the source without anyone saying so. Fix: one shared list,
  `course-state/capstones/HAND_MAINTAINED.json`, read by both scripts; both refuse to run without
  `--overwrite-hand-edits`; `tests/adversarial/test_capstone_generators_hand_maintained.py` runs
  them on a copy and asserts the listed packages are byte-identical. Guard: when you hand-edit a
  generated file, add its package to the list in the same commit, or delete the generator path for it.
- **A green execution record without evidence.** `execution.json` said `tests_pass: true` for
  CP-N1-B and CP-N1-C, whose tests were five `assert True  # placeholder` and a demo exit check.
  Root cause: the record ran the suite and trusted its exit code, and a placeholder cannot fail.
  Fix: `execution_record` counts placeholder bodies and records `tests_pass: false` while any
  remain; `INDEX.json` follows the record. Guard: a check that cannot fail is a failed check;
  count placeholders, and prove each suite red on a mutant.
- **Moving a learner file can silently narrow a scan.** Symptom: none, which is the danger.
  `test_forward_dependencies.py` scans capstone starters at `STARTER/*.py`; proposal 11 moved
  CP-N1-A's starter to the package root, and the scan would have stopped reading it while still
  reporting clean. Its own coverage test (`test_every_capstone_starter_is_scanned`) compares the
  scan with the same glob, so it would have agreed. The move also tripped the preservation
  sentinel: `git diff --diff-filter=D` reports a rename as a deletion when the new content is
  under git's 50% similarity threshold (an 8-line stub became a 96-line scaffold). Fix: the
  learner's file stays at `STARTER/cp_n1_a.py`; only the reference moved. Guard: before moving a
  file, `git grep` its directory name in `tests/` and `scripts/`, check every glob that names it,
  and run `npm run test:preservation` after committing (it diffs commits, not the index).
- **A test suite that imports the answer by default certifies no work.** CP-N1-A's tests
  defaulted to `demo.py` (the reference) and its starter README said "run the tests", so an
  untouched starter passed 11 of 11. Root cause: the default served the maintainer, who runs the
  reference, rather than the learner. Fix: the default target is the learner's `cp_n1_a.py`;
  `CAPSTONE_TARGET=reference` selects the reference; the execution record and CI both require the
  untouched starter to fail. Guard: for any starter, run its checks with no work done and expect
  red.
- **A design written from the capstone's files can contradict the section it closes.** Proposal
  11 gave CP-N1-B a schema (`id,name,email`; `tx_id,...,date`) taken from its old brief. S08's
  You Do already specifies CP-N1-B in full: `id,nombre,monto`, `id,client_id,monto`,
  `{raw, record_number, reason}`, a manifest reconciled per source, and a `uuid4` `run_id` per run.
  Following the proposal literally would have made the capstone disagree with the lesson the
  learner just finished. Root cause: the proposal read the package, not the section. Fix: the
  rebuild follows S08 and the PR names the deviation. Guard: before designing a capstone, read
  the You Do of its closing section (`grep -n "cierre CP-" src/lib/course/sections/`).
- **"Idempotent" and a per-run id pull in opposite directions.** The old brief wanted "rerun →
  same manifest hash"; S08 wants a new `run_id` on every run, inside the manifest. Both hold once
  idempotency is stated over the outputs and `sources` (hashes and counts), with `run_id` set
  aside; the brief now answers "¿por qué cambia el manifest si los datos no cambiaron?".
- **Served copies drift silently.** `public/capstones/CP-N1-A_RUBRIC.json` (served to learners
  by `CapstonesPage.tsx`) had differed from the package rubric since #141; only the brief copy
  had been updated. Fix: each CP-N1 contract test asserts both public copies equal the package
  files. Guard: `ls public/capstones/` lists every served copy; update all of them.
- **A meta-test regex that drops digits.** `impl\.([a-zA-Z_]+)` read `impl.sha256_file` as
  `sha`, so "the starter declares every function" failed for the wrong reason (it would also
  have passed wrongly on a name that is a prefix). Use `[A-Za-z0-9_]+` for identifiers.
- **Look for an existing ratchet before adding a guard.** `test_suite_hygiene.py` already holds
  a placeholder-assert allowlist that must shrink with each fix; step 1 added a second detector
  to `execution_record`. Both now agree, and CP-N1-B left the allowlist in the same commit.
- **`@dataclass` in a module loaded with `spec_from_file_location` crashes** with
  `AttributeError: 'NoneType' object has no attribute '__dict__'` in `dataclasses._is_type`. The
  module uses `from __future__ import annotations`, so field types are strings, and dataclasses
  looks them up through `sys.modules[cls.__module__]`, which `module_from_spec` does not fill.
  Fix: `sys.modules[name] = module` before `exec_module`, the importlib docs recipe "Importing a
  source file directly" (also CPython issue gh-89831 for the same traceback). Guard: every
  `load()` helper in a contract test registers the module first.
- **A refresh can write a stale version where the file check cannot see it.** The enrich
  generator re-measured hand-maintained `execution.json` with the version in its own `SPECS`
  (still 2.0.0 for every CP-N1), so running it with the flag would have rolled CP-N1-A and
  CP-N1-B back to 2.0.0. The "no file changed" test missed it because `digests()` skips
  `execution.json` (its date changes on every run). Fix: the refresh reads the version from the
  package's `RUBRIC.json`, and a new test compares each refreshed record with the committed one,
  `verified_at` aside. Guard: when a check excludes a file, add a narrower check for that file.
- **Follow the section's states, even where the proposal named others.** Proposal 11 gave
  CP-N1-C the statuses `needs_review`, `abstain` and `no_signal`, and "abstain when evidence is
  missing". S13 teaches four (`invalid_input`, `abstain`, `needs_review`, `accept_pair`), sends a
  `None` ER to `invalid_input`, and keeps `accept_pair` for the same document and block, the
  "match" of the Fellegi–Sunter three-way rule (match, possible match for clerical review,
  non-match). The rebuild follows S13, and the brief answers "¿`accept_pair` no es una decisión
  automática?". Root cause: same as CP-N1-B, the design read the package before the section.
- **Cite the subtopic from its `subtopicId`, not from memory.** The first CP-N1-C brief put
  blocking in T1-B and the privacy sheet in T4-A; S13 has them in T1-A and T4-B. Guard:
  `grep -n 'heading:\|subtopicId:' src/lib/course/sections/sNN-*.ts` before writing "(T…)".
- **A test that the brief documents every output key finds real gaps.** For CP-N1-C it found
  that `case_id` and `rules_version` were in the packet but not in the brief. The check reads
  the keys from a real `review()` and `apply_correction()` run, so it cannot fall behind the code.
- **A reimplementation of a contract drifts; a call to it cannot.** CP-FINAL kept its own copies
  of the three level-1 contracts (`intake_cli.run`, `etl.run(batch)`, `familiarity.review` with
  `signals`), still at 2.0.0 after all three packages moved to 3.0.0, and every CP-FINAL test was
  green because the tests checked the copies. Fix: `integration/upstream.py` loads each CP-N1
  package's published interface, the platform translates the shared scenario into each package's
  shape in one place (`_build_subsystem_inputs`), and a test asserts each adapter returns exactly
  what the package returns on the same input. The honesty test that said "the twelve runners do
  not import the packages" was updated with the docs, and now also checks the code. Guard: when a
  contract changes version, grep every consumer for the old field names (`n_ok`, `manifest_hash`,
  `decision_evidence`), not only the copies of the signature.
- **A catalog field the engine never reads is a promise nobody keeps.** Symptom: the progress
  badges listed `required_projects` (13 capstones for the journey, three per phase) and the journey
  description said "all 13 capstones", but `engine.ts` returns from `finalizeProgress` before the
  project gate, so no capstone was ever checked. The phase 0 claim named the self-check, which the
  catalog never listed. The first draft of the claim test made the same mistake: it counted a
  progress badge's `required_projects` as a capstone requirement and so passed the old journey
  text. Root cause: claims and tests were written from the catalog data, not from the path the
  engine runs. Fix (proposal 11, §5.1 and §5.2): the progress lists are empty, self-checks are
  `required_activities`, and `tests/adversarial/test_badge_claims_match_engine.py` derives what is
  required from the engine's rules (activities for every required section; capstones only past
  the progress path). Guard: before a badge text names a piece of work, find the gate in
  `engine.ts` that blocks without it, and show the test failing on the old catalog.
- **Every badge version is pinned by hand in the credential tests.** Bumping the capstone
  credentials for the self-check change broke 12 node tests with `SPEC_VERSION_MISMATCH`:
  `credential-blockers.test.ts` (`VERSION`) and `credential-issue-gates.test.ts`
  (`SPEC_VERSION`, which defaulted to the catalog's top-level `1.0.0`) write each version out so
  the test does not read the value it checks. That is the intended design, not drift. Guard: a
  catalog version bump updates both maps in the same commit, and K4 now also refuses the version a
  badge had before the bump.
- **A positional tuple read one field off.** `generate_capstone_validation.py` built each CAPSTONE
  row as a 12-item tuple and read `c[10]` (critical failures) as the interface, so all 12 upstream
  entries in `final_integration_contracts.json` held a list where a signature belongs. Proposal 11
  fixed CP-N1-A's entry by hand, and the next regeneration would have undone it (Codex on #175).
  Root cause: indexes into an unnamed tuple, and no test compared the generator's output with the
  committed file. Fix: `final_contracts()` names what it reads and emits `criticalFailures`; the
  committed file is its output, and `test_regenerating_keeps_the_final_contracts` checks it, and
  checks that every interface is a string with `->`. Guard: when you hand-fix a generated file, fix
  the generator in the same commit and add a regenerate-and-compare test.
- **A new input rule broke a caller two packages away.** CP-N1-B's `run` began refusing a `run_id`
  that is not ASCII letters and digits, to keep `backups/{run_id}` inside `out_dir` (Codex on #176).
  CP-FINAL passes its batch id, `syn-batch-001`, and 15 CP-FINAL tests went red; the package's own
  suite stayed green. Root cause: the rule was written from the attack (`../x`) and checked only
  against the package's own tests. Fix: allow `-` and `_`, keep refusing `/` and `.`. Guard: before
  tightening an interface, `git grep` its callers (here `upstream.load("CP-N1-B")`) and run their
  suites on the stack's tip, not only the branch you changed.
- **Bare asserts in a learner suite hide the defect.** All three CP-N1 suites had message-less
  asserts; the runner printed the test's docstring and an empty `AssertionError`, so a learner could
  not tell which of seven checks failed. Codex found it in CP-N1-B and CP-N1-C; CP-N1-A had 21 more.
  Fix: an `igual(obtenido, esperado, que)` helper (with `is` for None and booleans), the runner
  prints the failing line, and each package's adversarial test refuses a bare assert (`ast`).
  Guard: when a finding names one file, grep the sibling packages for the same pattern.

## Proposal 12, first PR: wrong keys and starters that print the answer (21 Nov 2026)

- **The starter gate covered S01–S13 only, so ten S14–S27 starters printed the answer.**
  Root cause: `test_starter_is_not_the_answer` was written for batch 1 with a fixed stem list,
  and `scripts/planted_defect_audit.py`, which saw most of them, is wired into no gate. Fix: the
  gate now also runs `BATCH_2` (S14–S27, 336 exercises, about 60 s) with no owed list. Guard:
  when a gate names a batch, add the next batch's stems the day that batch is reviewed.
- **A starter that passes only some runs.** S22-T3-B-E1 printed `list(set(xs))`; string hashes
  are salted per process (`PYTHONHASHSEED`, see the `object.__hash__` note in the Python data
  model docs), so set order changes between runs and the starter matched the answer in about
  half of them. The first scan missed it and the gate caught it. Fix: a starter whose output
  is always wrong (`sorted(set(xs))` on `b, a, b`). Guard: never make a starter's defect depend
  on set or dict-of-set order; if it must, run the gate twice.
- **pandas 3 removed the defect an exercise taught.** S15-T2-B-E2 asked for `.copy()` before
  writing to a subset. Under Copy-on-Write (default in pandas 3.0) the subset is already
  independent, so the starter without `.copy()` printed the answer. What pandas 3 still gets
  wrong is the chained write: `df[mask]['ok'] = True` leaves `df` unchanged and raises a
  `ChainedAssignmentError` warning (pandas user guide, "Copy-on-Write", section "Chained
  assignment"). Guard: when a pinned library changes major version, rerun every starter of the
  sections that teach it, not only the solutions.
- **Rewording an instruction removed the defect marker.** The planted-defect audit only runs
  exercises whose text says `bug`, `defect` or `Error:`. Rewriting S22-T3-B-E1's step 1 dropped
  "(bug de orden)", and the audit's count fell from 698 to 697 with no failure. Guard: compare
  the audit's `checked` count before and after a content edit; a drop is a lost exercise.
- **A fixed key can trip the length ratchets.** Moving three keys to the right option changed
  which option is the key, so `test_exam_key_odd_feature` reported a repaired bank (the old
  S27 key was the only option with "todos") and asked for a lower count. The distractors were
  jokes ("Cambiar el logo del producto"), so they were rewritten as real misconceptions at least
  as long as the key. Guard: a key fix is a distractor fix; run `test_exam_length_cue` and
  `test_exam_key_odd_feature` right after it.
- **A starter-only edit needs no ledger row.** The exercise-meaning fingerprint covers the
  title, tests, solution code and output, not the starter, so S14-T4-A-E3 kept its anchor.
  Guard: build the ledger rows from the anchor diff (`exercise_fingerprints.mts --write`), not
  from the list of edited exercises.
- **A test class that skips without the content interpreter breaks the adversarial CI job.**
  `BatchTwoStartersAreNotTheAnswer` passed locally, where `.venv-content` exists, and failed CI's
  "Adversarial unit suite": that job has no pinned content environment, so the class skips, and
  `scripts/run_adversarial_py.py` fails every skip that `tests/adversarial/skip_allowlist.json`
  does not name. Root cause: the local runner never skipped, so it could not show the problem.
  Fix: allowlist each skipped test with the job where it really runs (content-gates). Guard: run
  the runner once from a fresh worktree without `.venv-content`
  (`git worktree add`, symlink `node_modules`) before pushing a test that uses `CONTENT_PY`, and
  make sure the content-gates job runs that file.

## Proposal 12, S14: errors met and how they were closed (21 Nov 2026)

- **The prose audit can measure a stale copy of the course.** `scripts/prose_quality_audit.py`
  reads `.fixer/events.json` if it exists and only regenerates it when it is missing, so a
  measure taken after an edit can describe the text before it. Fix: delete the cache, then
  rerun. Guard: `rm .fixer/events.json` before every prose measurement in a round.
- **Glosses made sentences long.** Adding the definitions the review asked for ("time.time, el
  reloj de pared, que puede saltar...") inside existing sentences raised S14's sentences over
  32 words from 5 to 12, though every finding was closed. Fix: give each gloss its own sentence
  (5 → 3). Guard: list the over-32 sentences of the section (the audit's `sentences()` and the
  32-word rule) after the content edits and before the commit.
- **A bank rewrite pays four ratchets at once.** Rewriting the S14 distractors lowered
  `LONGEST_IS_CORRECT_OWED` (1018 → 1000), removed `security` from `PERFECT_CUE_BANKS_OWED` and
  from the strategy simulation's "longest" list, and cleared the bank's thin explanations
  (`THIN_RATIONALES_OWED` 508 → 506). Each ratchet fails until it is lowered by hand. Guard: after
  a bank rewrite, run `test_exam_length_cue`, `test_exam_key_odd_feature`,
  `exam-strategy-simulation.test.ts` and `exam-rationale-depth.test.ts` together, and lower what
  they report in the same commit.
- **Plan the key's length rank first, then write the distractors.** Writing each distractor to a
  target rank (6 questions each at ranks 1 to 4) gave an even spread on the first run. Writing
  them first and fixing ranks afterwards is how S13 ended with one rank at 8.

## Proposal 12, S15: errors met and how they were closed (21 Nov 2026)

- **A `\n` inside Python code in a TS template literal becomes a real newline.** The S15 hash
  examples gained `lineterminator="\n"`. Written into the section's template literal as `\n`, the
  TS string held a line break, so the pinned code read `lineterminator="` + newline + `"` and
  three snippets failed with `SyntaxError: unterminated string literal`. Root cause: a template
  literal processes escapes like any JS string; `\n` there is the newline, not two characters.
  Fix: write `\\n` in the `.ts` file (the Python source then shows `\n`). Double-quoted prose
  strings in the section need the same `\\n`. Guard: after any edit to lesson code, run every
  snippet of the section against its pin before anything else (the scratch `s15check.py` loop
  or `npm run test:python-content`); a syntax error shows at once.
- **pandas 3 renamed the copy warning, and old prose keeps the old name.** The pinned pandas is
  3.0.5. There Copy-on-Write is the default, a chained write never reaches the parent, and the
  warning is `ChainedAssignmentError` (a `Warning` subclass: the script continues, catch it with
  `warnings.catch_warnings(record=True)`). `SettingWithCopyWarning` is the pandas 2.x name and
  2.x sometimes wrote through. Writing in an uncopied subset (`sub = df[mask]; sub['x'] = 1`)
  raises nothing in pandas 3 and leaves the parent unchanged. Source: the pandas Copy-on-Write
  user guide (pandas.pydata.org/docs/user_guide/copy_on_write.html). Guard:
  `test_proposal12_s15` fails when "SettingWithCopy" appears in S15 or its bank without
  "pandas 2.x" beside it. Expect the same name in later sections that use pandas.
- **The dtype of a mixed column depends on where it came from.** In pandas 3, a CSV column that
  mixes numbers and text reads as `str`; a Python list `[1, 'a']` and an Excel column with mixed
  cells give `object`. S15 said "mixed means object" in four places, which the learner's own CSV
  contradicted. Guard: before stating a dtype rule, run the read the learner will run (CSV, Excel
  and list) under `.venv-content`.
- **An exercise check passes the usual wrong answer when the fixture makes two answers agree.**
  Twelve S15 checks did: label and position matched, a RangeIndex made `loc` and `iloc` agree, no
  prior null made the delta equal the total, `> 0` held for any frame. Fix: change the fixture so
  the two answers differ, or print a second value that only the right answer gets. Guard: plant
  the wrong answer in the solution and confirm the pinned output catches it (the `MUTATIONS`
  table in `test_proposal12_s15`).
- **Two guards reach outside the file a round edits.** Trimming a sentence broke
  `concept-definition-detector.test.mjs`, which keeps the phrase "bloques de filas llamados
  **row groups**" as its real-course example of a definition. Adding category outputs
  (`['Lima']`) pushed S15 to 57 Peruvian city tokens, over the cap of 55 in
  `test_over_localized_language`. Fix: keep the guarded phrase; describe the categories without
  repeating the city. Guard: before rewording a sentence, `grep -rn` a distinctive part of it in
  `tests/` and `scripts/`; count city tokens when an edit adds fixture text.

## Proposal 12, S16: errors met and how they were closed (21 Nov 2026)

- **Two sets that must partition the input were built by two different operations.** S16 built
  `clean` with `drop_duplicates(key, keep='first')` and `quarantine` with
  `duplicated(key, keep=False)`, so the surviving row of a conflicting key sat in both. Two blocks
  later, the metrics and the You Do computed `rows_clean = rows_in - rows_quarantine`, which only
  holds for a partition: the learner got two counts for the same data (the review's P1). Root
  cause: each block stated its own rule and none stated the invariant between them. Fix: one
  rule for the whole section (exact copies leave one row in clean and the rest as `dup_exact`;
  every row of a conflicting key goes to quarantine as `dup_conflict`; schema drift holds the
  whole batch), the identity `rows_in == rows_clean + rows_quarantine` stated in prose, and
  demos that print the sum. Guard: when two sections of a lesson split or count the same rows,
  run the demos and assert the identity (`OnePartition` in `test_proposal12_s16`), with the old
  split as a negative control.
- **Peruvian money is written with a comma for thousands and a dot for decimals.**
  `Intl.NumberFormat('es-PE', {style: 'currency', currency: 'PEN'})` prints `S/ 1,250.50` (CLDR
  es-PE: group ",", decimal "."). The S16 parser took "if both, the dot is thousands" from the
  es-ES habit and read that receipt as 1.2505, 1000 times too small. Fix: the separator that
  appears last is the decimal; a single separator followed by exactly three digits (`1,250`) is
  ambiguous and raises `ValueError` so the row goes to quarantine. Guard: the test feeds the
  parser the string Node prints for es-PE, so a rule written from another locale fails.
- **Trying date formats until one parses is a silent guess.** A loop over `%d/%m/%Y`, `%Y-%m-%d`,
  ... accepts the first format that does not raise, so a month-first source with day <= 12
  (`03/04/2024`) parses as day-first with no error. pandas documents the same trap for
  `dayfirst`, which is not strict (pandas `to_datetime` reference; pandas-dev/pandas#12585), and
  recommends an explicit `format`. Fix: one documented format per separator and per source; a
  value that does not match becomes `NaT` and is reviewed. Guard: the theory fixture keeps a
  month-first date that must pin as `NaT`.
- **One fixture and one printed value is a check a hardcoded print passes.** All 24 S16 We Do
  exercises compared one output on one fixture. Fix: each solution is a small function run on two
  fixtures with different answers, or on one fixture that separates the usual mistake (a rate equal
  to the cap for `>` vs `>=`, a 0.0 for `< 0` vs `<= 0`, `fin == inicio` for `<` vs `<=`, mean and
  median that differ). Guard: the `MUTATIONS` table plants each usual wrong answer and the pin
  must catch it; a test also requires every pin to hold more than one result.
- **A guard at its cap leaves no room for a substitution.** S16 already had 55 Peruvian city
  tokens, the cap of `test_over_localized_language`. Replacing "Madrid" with any city in that
  guard's list would have failed it. Puno and Ica are real Peruvian regions outside the list.
  Guard: count city tokens before choosing a replacement place name.
- **`skip_allowlist.json` has two lists.** The first list in the file is `_doc`, the prose
  header; the entries live in `allowed`. A script that appended to "the first list" wrote the
  entries into the header. Guard: address the key by name (`d["allowed"]`) and read the diff,
  which should show additions only.
- **Browser Regression failed twice on trees that had passed (#175, #176).** Symptoms:
  `exercise-feedback` count 24 vs 0 in `revealSolutions`, and `section-root` not found after a
  hash change. Both re-runs on the same tree passed. The job starts `bun run dev` and waits a fixed
  15 s; the spec already gives the first navigation 30 s for the dev server's cold compile, but
  later section switches keep the 5 s default. Leading hypothesis, not yet confirmed (CI traces
  cannot be downloaded through the proxy): a section's chunk compiles on demand and a click lands
  before React hydrates it, so the click does nothing. Next step if it recurs: wait for a hydration
  signal before clicking, or run the job against `next build && next start`.
- **It recurred on #180 and on main (4abf8058), three runs in a row, and the hydration hypothesis
  is wrong.** The failure is on S02's We Do: 24 buttons clicked, 0 solutions shown. The spec
  reproduces it locally on a cold `next dev` and passes on a warm one (three runs). Two
  hypotheses were ruled out by experiment:
  - The 3 s first call to `/api/auth/session` is not it. Delaying that route by 3 s on a warm
    server still passes.
  - A plain Fast Refresh is not it. Touching `s02-basics.ts` after revealing the solutions keeps
    all 24 open.

  What the cold run does show is that the first visits compile chunks on demand:
  `[Fast Refresh] rebuilding` at 13.9 s, `done in 4644ms`, then a server refresh
  (`GET /?_rsc=…`) at 19.7 s. Both land inside the S01–S03 walk. The tab is in the URL hash
  (`#basics/wedo`), so anything that remounts the page keeps the tab and drops the We Do's local
  `showSolutions` state. That is the symptom.

  Production has no hot reload, so learners never see this. The cause is that the job tests
  `next dev`. Fixes, in order of fidelity:
  - run the job against `next build && next start`, as Playwright's docs recommend for CI;
  - make `revealSolutions` re-click until every solution shows, and re-check the count before
    reading the code blocks, so a remount can't shrink what the spec compares.

  A green run does not close it: #180 at e6625c86 passed the same job an hour after main failed
  it. In CI it depends on where the rebuild lands in the walk. Locally on a cold server it failed
  once in one try, and on a warm server it passed three times.
- **The Proposal 12 section tests failed the first time CI ran them (#181, 22–23 Nov 2026).**
  The stacked PRs target other branches, so CI never ran on them. Their content-gates step first
  ran when #181 was retargeted to main, and it failed twice:
  - First, `ERR_MODULE_NOT_FOUND`: the job installed Python packages but no Node packages, and
    the tests read each section through `tsx`. Fix: the job runs `ci_bun_install.sh` first.
  - Then, `does not provide an export named 'section14'`. `tsx` loads a `.ts` file in this
    CommonJS package as CommonJS. Node 22 exposes its named exports to ESM, but Node 20, which
    this job pins, puts them only on `default`. Locally (Node 22) the test passed.

  Fix: read with `const mod = await import(path)` and `mod.sectionNN ?? mod.default?.sectionNN`.
  It was reproduced on Node 20.20.2 (`npm i --no-save node@20` in the scratchpad) with the pinned
  environment: the old read gave 44 errors and the new one passes. Guard: before pushing a test
  that shells out to `node`, run it under the Node version of the job that will run it, and
  remember that a stacked PR's CI only runs once it targets main.
- **A review fix pushed a section over the city-name cap (#184, 23 Nov 2026).** The fixture added
  for Codex's finding used Lima and Cusco. The cap in `test_over_localized_language` counts city
  tokens in code as well as prose, so S16 went from 52 to 62 (cap 55). Before pushing, only the
  section's own tests and the meaning ledger had run. Root cause: a follow-up fix was treated as
  too small for the full suite. Guard: every push runs `scripts/run_adversarial_py.py` and the
  Node suite, and new fixture values come from regions outside the cap list (Puno, Ica).
- **A pinned output read the clock (S14 timing demos, 25 Nov 2026).** The S14 benchmark demo
  printed `ratio_gt_1 True` and `print_infla_el_tiempo True`, booleans computed from live
  `perf_counter` readings, and the runtime audit compares stdout exactly. On a loaded CI runner the
  2,000-iteration print comparison can flip, and CI went red once on it. Root cause: a pin is a
  promise that the same code prints the same text, and a benchmark result is not reproducible by
  design (the `timeit` docs make the same point about run-to-run variation,
  [timeit](https://docs.python.org/3/library/timeit.html)). Fix: the demos still measure the
  learner's own times, but the fixed output is computed from a recorded reference run (median
  against mean, with one slow repetition) and from a count of the print calls inside the timed
  region, which is the lesson's actual point. Guard: `test_proposal12_s14.TimingIsHonest` runs
  both snippets with `perf_counter` replaced by a random clock and expects the pin unchanged; its
  negative control shows a live comparison does move under that clock. Not yet done: the same
  check over every section that reads the clock (S07, S09, S11, S12, S37).
- **A one-line header edit used a term before anything defined it (proposal 12 S17, 25 Nov 2026).**
  The review asked that a learning outcome stop calling `concat` a reshape tool. The rewrite named
  `melt` and `pivot_table`. The outcomes come before the theory, and the section defines
  `pivot_table` only in its T2-A block, so `test_surprising_uses_ratchet` (held at 0 since
  2026-10-02) failed: `S17 packaging.outcome[2] pivot-table`. The section's own test and the
  sentence-length check passed; only the full Python suite saw it. Root cause: a header was
  treated as a summary, when the detector reads it as the learner's first contact with every term
  in it. Fix: the outcome says «`melt` y su operación inversa». Guard: a term added to a tagline,
  job-relevance line or outcome must be one an earlier section taught, or be glossed in place;
  and the full suites run before every push, as the city-cap entry above already says.
- **A symmetric fixture let the named mistake pass (proposal 12 S18, 25 Nov 2026).** WEDO-09 asks
  for the worst coverage bias, `max(|count/n − share|)`, and its limits say «no devuelvas el
  mínimo». Its fixture had two regions against a 50/50 population: 9 Lima and 1 Madrid. With two
  regions the two shares sum to 1, so both biases are 0.4 and `min` prints the same answer as
  `max`. The section test's mutation `max` → `min` reported «the planted mistake prints the pinned
  answer». The exercise's own check could not fail on the mistake it warns about. Root cause: with
  two categories every bias has the same absolute value, so no aggregate (max, min or mean) tells
  them apart. Fix: three regions against 50/30/20, with 8 Lima, 2 Madrid and no Bogota rows. That
  gives max 0.3, min 0.1 and mean 0.2, and `counts[k]` raises on the missing region. Guard: an
  exercise whose limits name a wrong answer gets a fixture where that wrong answer prints
  something else, and the section test plants that mistake and checks the output changes.
- **A rewritten code comment removed a concept's only worked example (proposal 12 S18, 25 Nov
  2026).** The Spearman demo's comment «monótona creciente → correlación de rangos = 1.0» was
  replaced by a note on ties. `concept_map.py` counts a concept as exemplified when its name
  appears in a theory code block, and that comment was the only place `correlación` did. The
  concept fell from L2 to L1 and stopped being load-bearing. Three ratchets in
  `test_concept_depth_ratchets` moved together: the figure target fell from 320 to 316, the
  unexemplified count rose from 32 to 33, and D3 fell from 30 to 29. The D3 drop looked like a
  repair, but it was a loss. Root cause: a comment was read as decoration, when the concept map
  reads it as teaching. Fix: the original comment is back, and the note on ties is a second line.
  Guard: when two concept ratchets move in opposite directions in one round, diff
  `build_concepts(fresh_events())` against the base before lowering any constant.
- **A section already at the city-name cap went over on consistency fixes (proposal 12 S18, 25 Nov
  2026).** S18 had exactly 55 `Lima` tokens at the cap of 55. Making titles match the code
  («Proporción de Lima», «Tasa de flags solo en Lima»), and the new three-region fixture, added
  12. The fix kept every `Lima` that a title, fixture or output needs. It replaced the repeats in
  prose, hints and starter comments with «la región pedida» or «esa región», which gives 54.
  Guard: before editing a section, count its city tokens (`test_over_localized_language`). If the
  count is at the cap, budget every added name against a repeat you remove.
- **A distractor that states a true fact (Codex on #189, 25 Nov 2026; the same check then found
  three in S18).** The S17 named-aggregation item asked what `agg(total=..., n=('monto',
  'count'))` is for. One distractor said it keeps NaN out of `n`, which `count` does anyway. A
  learner who picked a true statement was marked wrong. The length and odd-feature ratchets cannot
  see this, because they measure the form of an option and not whether it is true. Rereading the
  S18 bank with that question found three more:
  - a trimmed mean «resiste» an outlier;
  - a median above the mean does signal a dragging tail;
  - listing the non-significant tests is the practice the lesson teaches.

  Root cause: a distractor was written as «a plausible wrong practice». Several of them were bad
  practice only because of a detail, not false as an answer to the question asked. Fix: each
  distractor now makes a claim that the lesson or a run refutes, and the S17 one is checked by
  running pandas. Guard: before a bank ships, read each distractor alone and ask whether it is a
  true answer to the question as worded. When the claim is about code behaviour, run it.
- **One chart, two sets of numbers (proposal 12 S19, 25 Nov 2026).** S19 draws the same synthetic
  chart in eight places. Lima was 28.0 with n=40 in the bar demo and 24.0 with n=28 in the tooltip
  demo, and Madrid had the reverse. Two P1s came from it. The lookup exercise told the learner to
  filter Lima in rows that had no Lima, which raises StopIteration. The You Do example alt said
  Madrid leads with 28 PEN and n=40, which the starter's data contradicts. Each block was right
  alone. Root cause: every demo typed its own literals, and nothing compared them. Fix: the
  section has one dataset, Lima 28.0 (n=40), Madrid 24.0 (n=28) and Bogota 22.5 (n=32). The
  section test reads every region and value pair in code, pins and prose, and fails on any value
  that differs. Guard: a section that repeats a chart across blocks declares its dataset once in
  its test, and every new block is checked against it. The same review found three checks that
  could not fail: a parity test that compared a dict with its own copy, and export metadata and
  claim verdicts typed by hand. Their tests now change the input and expect the output to move.
- **A new pandas test passed locally and failed CI as an unlisted skip (#189, 25 Nov 2026).**
  The Codex fix added `ExamBank.test_the_named_aggregation_nan_distractor_is_false` behind
  `@needs_pandas`. Here `.venv-content` exists, so the test ran and passed. The adversarial CI job
  has no pandas, so it skipped, and `run_adversarial_py.py` failed the job because
  `skip_allowlist.json` did not name that skip. Root cause: the allowlist is checked against the
  skips that happen, and which skips happen depends on the machine. A missing entry is invisible
  on every machine where a change is written: a check that reads the run can only see what this
  run did. Fix: the entry was added. Guard:
  `tests/adversarial/test_content_skips_are_allowlisted.py` reads the decorators with `ast`
  instead of the run. Any module-level `unittest.skipUnless/skipIf` whose reason names the pinned
  content interpreter marks a content skip, and every test it decorates must have an allowlist
  entry, on any machine. Before the entry it failed on exactly this test; with it, it passes.
- **Checks that compared a value with itself, in the section that teaches checks (proposal 12 S20,
  25 Nov 2026).** Three P1s had one shape. `master_intact` came from `master.exists()`, which is True
  after a save over the master. The You Do reconciled the total it had just written into `Salida`
  with itself. Its idempotence flag compared a sorted digest of the rows with the digest of the same
  rows reversed, which is equal for any list. Root cause: each flag was written to print True on the
  happy path, and nothing ever ran the unhappy one. Fix: every flag now reads a second source (the
  master's bytes before the run, the total the VP typed in the template, the rows read back after a
  second run), and `tests/adversarial/test_proposal12_s20.py` plants the failure each flag guards and
  expects it to flip. Guard: a flag that calls itself evidence ships with a test that breaks the
  thing and sees False. Two facts found on the way. First, a saved xlsx is not byte-stable:
  openpyxl writes the save time into `docProps/core.xml`, so two saves of the same workbook a second
  apart hash differently. Compare a file's bytes within one run (before and after), and pin digests
  of the cell values, never of the file. Second, openpyxl 3.1.5 behaviours the lesson now states were
  each run before they were written: a formula it saved reads as None with `data_only=True`; writing
  to a merged non-anchor cell raises `AttributeError`; `merge_cells` drops the non-anchor values; it
  writes into a protected sheet; it does not move a defined name when the script inserts rows.
- **A section's dependency was taught and never declared, so its pins were never checked (proposal
  12 S21, 25 Nov 2026).** S21 told learners to `pip install reportlab`, but
  `requirements-content.txt` did not pin it. The runtime audit skipped every PDF snippet as
  `missing_dependency`, and `MISSING_DEPENDENCY_OWED` carried them as debt. Two findings hid behind
  the skip: `import fitz` prints a deprecation line on stdout that no pin showed, and the parity,
  `has_h1`, checklist and `ready` gates could not fail. Root cause: a skip reads like a pass in a
  summary. Fix: reportlab is pinned at 5.1.0 (5.1.1 requires pillow>=13, which would move the
  Pillow pin), every import is `import pymupdf`, and the ratchet fell 6 -> 1. Guard:
  `tests/adversarial/test_proposal12_s21.py` runs every S21 pin under the pinned interpreter and
  breaks each gate to see it flip. Facts found on the way. Python `round()` rounds ties to even
  (`round(28.25, 1)` is 28.2); Excel `ROUND` rounds them away from zero (28.3), so a report that
  must match a workbook uses `Decimal(str(x)).quantize(..., rounding=ROUND_HALF_UP)`
  ([Mito, Excel ROUND in Python](https://www.trymito.io/excel-to-python/functions/math/ROUND)).
  DOCX and PDF bytes change on every save (zip entry times, PDF creation date and ID), so a pin
  never prints their hash; pin the check, not the digest. Jinja's `'%.2f'|format(None)` raises
  `TypeError`, so the `is not none` branch goes before the filter.
- **The pin helper wrote lesson artifacts into the repository root (S21, 25 Nov 2026).** The scratch
  helper that computes `output:` pins ran each snippet with the worktree as its working directory,
  and the S21 snippets write `informe.docx`, `manifest.json` and others next to themselves. Nine
  untracked files appeared in the tree. Root cause: lesson code writes relative paths by design,
  and the helper inherited the caller's directory. Fix: the helper runs every snippet in a fresh
  `TemporaryDirectory`, as `run_py` in the section tests already did. Related slip: undoing a failed
  scripted edit with `git checkout -- file` also discarded the earlier scripted edits on that file;
  they were replayed because each edit was a script. Keep section edits as replayable scripts and
  check what a restore will discard before running it.
- **A demo that shows only the passing case cannot teach its check (proposal 12 S22, 25 Nov
  2026).** The least-privilege demo filtered through a policy that was already strict, so
  `least_ok` could only print True. The expiry demo never created an expired draft, and the state
  machine exercise said `approve` from `draft` was invalid without running it. Root cause: the
  demos were written to show the happy path, and a check with one input is a constant. Fix: each
  demo now runs the case that breaks it (a lax policy, a draft created already expired, the invalid
  transition inside `try`). Guard: `tests/adversarial/test_proposal12_s22.py` plants the learner's
  mistake and expects the output to move. Related trap: `exp < now` and `exp <= now` print the same
  pins on inputs a minute away from the boundary, so a mutation test cannot see the difference. The
  boundary is tested as its own case (`exp == now` must print `refresh`), matching JWT's rule that
  a token is valid only while the current time is before `exp`
  ([RFC 7519, 4.1.4](https://www.rfc-editor.org/rfc/rfc7519#section-4.1.4)). Python fact checked
  before it was written: `MIMEText(text, 'plain')` without a charset picks us-ascii for ASCII text
  and utf-8 otherwise ([email.mime docs](https://docs.python.org/3/library/email.mime.html)).
- **A negative-control copy of the whole tree filled the disk (S22, 25 Nov 2026).** To run a section
  test against the base files, `git archive HEAD | tar -x` extracted the full repository, including
  `course-state/`, into the scratchpad, and the volume ran out of space. Root cause: the test needs
  four files, not the repository. Fix: copy `src/`, `scripts/exam_bank.py`, `package.json` and
  `tsconfig.json`, take the section and `prisma/seed.ts` from `git show HEAD:`, and symlink
  `node_modules` and `.venv-content`. Check `df` before any extract.
- **A lab model that is stricter than the real API teaches the wrong habit (proposal 12 S23, 25 Nov
  2026).** The S23 lab compared a locator's `name` with `==`. Playwright's `get_by_role` matches
  `name` as a case-insensitive substring unless `exact=True` is passed, so `name="Enviar"` also
  finds «Enviar y guardar», and because locators are strict the click then fails
  ([Playwright, get_by_role](https://playwright.dev/python/docs/api/class-page#page-get-by-role)).
  Root cause: the dict model was written from the intent of the API, not its documented default.
  Fix: the theory demo models both behaviours and prints both counts; the sketch passes
  `exact=True`. A second API fact found on the way: a download's temporary file is deleted when the
  browser context that produced it closes, so the sketch calls `download.save_as()` before
  `browser.close()` instead of returning `download.path()`, which is a `Path` and not a `str`
  ([Playwright, Download](https://playwright.dev/python/docs/api/class-download)). Guard:
  `tests/adversarial/test_proposal12_s23.py`. Check a modelled API against its reference page,
  default arguments first, before writing the model.
- **Removing the length cue can create a word-overlap cue (S23, 25 Nov 2026).** After the S23 bank
  reached key-length ranks 6/6/6/6, the "clang" strategy (pick the option sharing the most content
  words with the stem) passed it for 8.0% of simulated learners, because on four items the key was
  the only option that repeated a stem word. Root cause: the keys were reworded to answer the stem,
  and the distractors were lengthened without reusing its words. Fix: one stem word moved into a
  distractor on each of those items. Guard: `exam-strategy-simulation.test.ts` holds the owed list;
  run it on a rewritten bank before calling the bank done, not only the length ratchets.
- **A rule fixed in one section survived in another (proposal 12 S24, 25 Nov 2026).** S16 had
  already been corrected to the es-PE money rule above, and S24 still taught the inverted one
  ("coma decimal": `1,150.00` → 1.15 with no error, `S/ 1,150.50` → a crash on the symbol). Root
  cause: the S16 fix searched S16, not the course; the two sections each carried their own parser.
  Fix: S24 uses the S16 rule verbatim (the last separator is the decimal; a lone separator before
  exactly three digits raises and the document goes to review as `total_unparsed`), and strips
  `S/` and `PEN`. Guard: `test_proposal12_s24.PeruvianAmounts` parses the string Node prints for
  `Intl.NumberFormat('es-PE', {style: 'currency', currency: 'PEN'})` and runs the old rule as a
  negative control. When a fact about a locale, an API default or a unit is corrected, grep every
  section for the old statement and the old code before closing the finding.
- **A quality gate that can be met by editing the number teaches the opposite of the gate (S24,
  25 Nov 2026).** The S24 prose said an upscale from 96 to 200 DPI recovers nothing, and the code
  then did `dpi = max(dpi, 200)`, so the "dpi >= 200" check passed on every capture. Root cause:
  the gate read a field the pipeline itself wrote. Fix: the gate reads the captured value and sets
  `rescan_needed`; the value is never raised. The metadata key stays `dpi` because Pillow stores a
  file's resolution as `img.info["dpi"]` even though, for a captured image, it measures pixels per
  inch ([Pillow, image file formats](https://pillow.readthedocs.io/en/stable/handbook/image-file-formats.html)).
  Guard: no lesson code in S24 may match `max(...dpi`, and the theory test plants the upscale and
  sees the gate pass.
- **A contract written in prose drifted from the code that enforces it (proposal 12 S25, 25 Nov
  2026).** S25's contract block named five narrative keys (hallazgo, n, mediana, evidence_ids,
  model). The prompt, the demo gate and three exercises checked four, with `limite` in place of
  evidence_ids and model, so the gate a learner copies accepted a draft with no evidence. Root
  cause: each snippet typed its own `REQUIRED` literal; nothing tied them to the prose. Fix: one
  set, written the same way in every snippet and the You Do (`SCHEMA_KEYS`). Guard:
  `test_proposal12_s25.OneNarrativeContract` reads every `REQUIRED`/`SCHEMA_KEYS` literal that holds
  hallazgo or mediana and compares it with the contract, and runs the old four-key set as a
  negative control (it accepts the draft without evidence). When a section states a schema, find
  every literal that restates it before closing the finding.
- **A sentence boundary hidden by Markdown is not a boundary for the prose audit (S25, 25 Nov
  2026).** `prose_quality_audit.sentences` splits after `.`, `!` or `?` followed by whitespace, so
  `**¿...no?** La respuesta...` is one sentence: the `?` is followed by `**`. A 35-word "sentence"
  was two short ones on screen. Fix: end the question outside the bold run or start the next
  sentence after a full stop. Writing `?**.` to force a split leaves a stray full stop the learner
  sees; reword instead.
- **A word search is not a key search (S25, 25 Nov 2026).** The test for one metadata key first
  searched `\bauto_fraud\b` and failed on the starter's `'policy': 'auto_fraud'`, a value the
  exercise asks the learner to fix, not a second key. Root cause: the anchor matched the word, not
  the syntax that makes it a key. Fix: match `'auto_fraud':` or `auto_fraud =` only. Anchor a
  check on the structure it is about.
- **A function whose output is a literal cannot be evidence (proposal 12 S26, 25 Nov 2026).** The
  S26 E2E function took no input and returned `"success"` for every step and
  `"n2_regression": "pass"`, with a comment saying "re-run real"; the demo printed the same
  literals and the You Do starter shipped them, so a failing step could not change the defence
  package. The same section's warning ("todo success hardcodeado" is the classic error) described
  the code. Root cause: the example was written to print the target state instead of computing it.
  Fix: `e2e_vp(run_state, audit, regression_log)` derives every value, and `n2_regression` is
  `pass` only when a log of commands exists and every exit code is 0 (`not_run` otherwise). Guard:
  `test_proposal12_s26` forbids any `n2_regression` literal `pass` in lesson code and runs the E2E
  with a failed step. When a value is called evidence, check that some input can change it.
- **A guard the prose promises must be in the code that the prose describes (S26, 25 Nov 2026).**
  The DAG block said a cycle stops the pipeline; Kahn's algorithm returns a shorter order on a
  cycle, with no error, so a runner trusting it skips steps. Root cause: the guard is a separate
  line after the loop that the example left out. Fix: compare the length of the order with the
  number of nodes and raise `ValueError` naming the nodes left out (the standard check:
  [Kahn 1962](https://doi.org/10.1145/368996.369025); Python's `graphlib.TopologicalSorter` raises
  `CycleError` the same way, [docs](https://docs.python.org/3/library/graphlib.html)). Guard: the
  test removes the check and sees the cycle return `[]` without an error.
- **`str.isdigit()` and `\d` are not "the digits 0 to 9" (proposal 12 S27, 25 Nov 2026).** The S27
  RUC validator checked `s.isdigit() and len(s) == 11` for an "11 digits" contract, and accepted
  `2012345678²`. Root cause: `isdigit()` is true for every character with a Unicode digit value,
  "such as the compatibility superscript digits"
  ([str.isdigit](https://docs.python.org/3/library/stdtypes.html#str.isdigit)); `isdecimal()`
  rejects `²` but accepts Arabic-Indic digits, and so does `re` `\d` unless `re.ASCII` is set
  ([re syntax](https://docs.python.org/3/library/re.html#regular-expression-syntax)). Checked under 3.12:
  `'٢٠١٢٣٤٥٦٧٨٩'` passes `isdigit()`, `isdecimal()` and `\d{11}`. Fix: `re.fullmatch(r"[0-9]{11}", s)`,
  with the superscript case in the negative table. When a format means ASCII digits, write the class.
- **A mutation that breaks two tests cannot show which one guards the code (S27, 25 Nov 2026).**
  The S27 test broke `normalize_name` and expected the demo to stop, to prove the email test now
  calls it. The base demo stopped too, on the other test, so the check passed on the code it was
  meant to reject. Root cause: the mutation was observed at the level of the whole script. Fix:
  find the email test by name, check its body calls `normalize_name(`, and run that test alone with
  the broken function. The negative control (the test run on the base files) is what showed it: a
  check that passes on the old code is not testing the fix.
- **A tool's name in a code comment is a worked example to the concept map (S27, 25 Nov 2026).**
  The S27 band counter carried the comment "esto no es cobertura de código (eso lo mide
  coverage.py)". `scripts/concept_map.py` matches glossary aliases in code, so the comment counted
  as a worked example of `coverage`: the concept went from L1 to L2, became load-bearing (3
  sections) and raised the figure and D3 ratchets, while the code still exemplifies nothing about
  coverage. Root cause: the warning that a block is *not* X used X's alias. Fix: the comment says
  the count does not measure the real code, and coverage.py is named only in the prose. A ratchet
  that rises after an edit is a measurement to read, not a constant to raise.
- **A guard that read before it awaited (billing ledger, 25 Nov 2026).** `applyChange` checked that
  a webhook was not older than the stored row and that `canceled` was terminal, then awaited
  more reads and wrote without checking again. A cancel at +300 s and an older past_due at +200 s
  racing left the row past_due with its provider time moved back, and two status events both
  said `from: active`. Every test sent webhooks one at a time. Root cause: a check-then-act on a
  row with no compare-and-set at the write. Fix: `subscriptions.version` and a guard that writes
  NULL into the NOT NULL column when the row moved on, which rolls the D1 batch back, then a
  re-read. Guard: `workers/billing/tests/ledger-concurrency.test.mjs` races both orders and checks
  that the status events form one chain. Any new read-decide-write on shared rows gets a
  `Promise.all` test over the D1 fake, which yields between statements the way D1 does.
- **A rewritten exam item keeps the concept tag of the item it replaced (S21, S22, S25; 25 Nov 2026).**
  Bank rewrites replaced question, options and explanation in place, so a new item about DOCX
  headings stayed under `conditions-tables-safe-format`, and S22 lost its only idempotency items.
  Root cause: `concept` is the first field of each item and nobody reads it while rewriting, yet
  `src/lib/exam-draw.ts` draws exactly one variant per concept, so a mislabelled item lets an
  attempt test one concept twice and skip another. Every per-bank test (counts, ranks, cues)
  passed. Fix: after a rewrite, list `[concept] question || key` and read each row against its
  concept; move items (stable regroup) and pin the moves in a test that fails on the base.
- **`assertTrue(caught(...))` fails as "False is not true" (S24, 25 Nov 2026).** The proposal 12
  mutation tests threw away what a surviving mutant printed. Root cause: a bool helper inside a
  bare assertTrue. Fix: `escaped()` returns "" when the mistake shows, otherwise the mutant's
  output, and the call is `assertEqual(escaped(...), "", msg)`; `test_assertion_messages.py`
  rejects assertTrue/assertFalse/assertIsNone/assertIsNotNone/assert without a message.
- **Python's `urlsplit` and a browser disagree on `\` (S22, 25 Nov 2026).** For
  `https://evil.test\a.example.pe/x`, `urlsplit(...).hostname` is `evil.test\a.example.pe`, which
  ends in `.example.pe`, but the WHATWG URL parser treats `\` as `/` in http(s) URLs and opens
  `evil.test` ([WHATWG URL](https://url.spec.whatwg.org), [bpo-40338](https://bugs.python.org/issue40338),
  [URL interop](https://daniel.haxx.se/docs/URL-interop.html)). Fix: an allowlist that feeds a link
  rejects `\` and `@` before parsing the host, with that URL in the negative table.
- **`"\n"` in Python inside a TS template literal is a real newline (S26, 25 Nov 2026).** A starter
  edit wrote `f.write(json.dumps(entry) + "\n")` into the `.ts` file; the template literal turned it
  into a line break and the starter failed with "unterminated string literal". Root cause: two
  escaping layers. Fix: write `\\n` in the `.ts` source, and run the extracted code (the section
  test does) after every starter edit.
- **Stacked branches each append to the exercise-meaning ledger (S22 to S27, 25 Nov 2026).** Rows
  must number 1..n, so a row added to S22 collides with S23's first row on the next merge. Fix:
  resolve with the base branch's rows in full, then ours-only rows renumbered after them (matched
  by id, from_fp, to_fp), and check `exercise_meaning.mjs --ledger-base origin/<base>`.
- **Stacked PRs merged into their base branches, not into main (#203 to #207, 26 Nov 2026).** Each
  PR targeted the branch below it, and GitHub merges a PR into the branch it targets. Merging the
  stack bottom-up put S23 to S27 into `p12-s22` … `p12-s26`, and `main` got only S22. Every merge
  showed "merged", so nothing looked wrong. Fix: when a PR of a stack merges, retarget the next
  one to `main` at once (`PATCH pulls/N base=main`). To land a stack that already merged
  sideways, open one PR from its top branch, which holds every lower one. Check with
  `git merge-base --is-ancestor origin/<top> origin/main`.
- **An unquoted `5,00` in a CSV raises `ParserError`, a subclass of `ValueError` (CP-N2-A, 30 Nov
  2026).** A test that compared the exception's type name with `"ValueError"` failed on the
  reference. The comma makes a fifth field, so pandas stops in the parser before `to_numeric`
  runs. The quoted `"5,00"` is the case that reaches `to_numeric`, and only it catches code that
  swaps the comma for a point. Fix: test both lines, and accept `ParserError` as the
  `ValueError` it is ([pandas.errors.ParserError](https://pandas.pydata.org/docs/reference/api/pandas.errors.ParserError.html)).
  Related: `pivot_table` sorts its index, so dropping `sort_values` cannot fail a test. A mutant
  that cannot change behaviour is not a negative control.
- **`pd.to_numeric("")` is `NaN` and `pd.to_datetime("")` is `NaT`, with no error (CP-N2-A and
  CP-N2-B, 30 Nov 2026).** CP-N2-A's `cargar` read with `dtype=str, keep_default_na=False`, so an
  empty `monto` reached `to_numeric` as `""`. It came back `NaN` even under the default
  `errors="raise"`, and `.sum()` skipped it. The brief promised that a bad amount stops the run.
  The CP-N2-B tests found the hole when the reference passed a test for an empty `monto`. A
  whitespace cell `" "` does raise ("Unable to parse string"). Root cause: an empty string counts as
  missing inside pandas' numeric and date parsers. `keep_default_na=False` changes only `read_csv`,
  not the converters after it. Reproduced on the pinned pandas 3.0.5. Fix: check
  `col.str.strip() == ""` before converting, and add an empty-cell case to the tests and a mutant
  that drops the check ([pandas.to_numeric](https://pandas.pydata.org/docs/reference/api/pandas.to_numeric.html)).
- **A first data row with one extra field becomes the index, silently (CP-N2-B, 30 Nov 2026).** With
  the header `ticket_id,region,canal,monto` and the row `T001,Lima,web,5,00`, `read_csv` raises
  nothing. It takes `T001` as the row label, shifts the rest left, and `monto` becomes `"00"`. Later
  rows with four fields shift too. The C parser raises "Expected 4 fields, saw 5" only when the long
  row comes after the column count is set, which is why CP-N2-A's appended-line test passed. Root
  cause: pandas uses the first columns as the index when the data has more fields than the header
  ([IO guide, index columns and trailing delimiters](https://pandas.pydata.org/docs/user_guide/io.html#index-columns-and-trailing-delimiters)).
  `index_col=False` is not the fix: it drops the extra field and only warns. Fix: after reading,
  raise if `df.index` is not a `RangeIndex`. CP-N2-A needs no change, because a shifted `tx.csv`
  puts amounts in `fecha`, and the strict date format rejects them. A test that put the line first
  in CP-N2-A passed with or without the check, so it was not added.

## Proposal 16, S31 (graphs and relational evidence): errors met and how they were closed (25 Dec 2026)

- **`python -I` ignores `PYTHONHASHSEED`, so a hash-order test under `-I` sees one order only.**
  The S31 test plants "neighbours without `sorted`" in the BFS exercise and expects some hash seed
  to change the tie between A–X–D and A–Y–D. `run_py` ran snippets with `-I`, which implies `-E`
  and ignores every `PYTHON*` variable ([Python command line, `-I` and `-E`](https://docs.python.org/3/using/cmdline.html#cmdoption-I)),
  so passing a seed would have changed nothing. Fix: the seeded run drops `-I`, keeps `-s`, and
  passes an environment with only `PATH` and the seed. Guard: when a test varies an interpreter
  environment variable, do not run it under `-I` or `-E`.
- **A reproducibility demo on a graph with one path proves nothing.** S31's path demo compared two
  calls in the same process on a chain A–B–C–D: one path exists, and set order is fixed inside a
  process, so `repro True` held with or without `sorted`. The deterministic way to show the point
  is a tie (A–B–D and A–C–D) and neighbours kept as lists in arrival order, loaded from the same rows
  in two orders. Without `sorted` the two loads disagree in every run; with it they agree. Guard: a
  demo of an ordering rule needs an input where the order changes the answer.
- **A fixed formula is invisible when the fixture makes two formulas agree.** Degree centrality
  on a star H–A,B,C gave 1.0 with `n - 1` and with the largest observed degree, because both are 3.
  The same shape hid `>` for `>=` (no edge on the bound), distinct neighbours for degree (no
  repeated edge) and `sorted(e)` per edge (no reversed pair). Fix: an island D–E, an edge on the
  bound, a repeated a–b, a c→b. This is the S15 and S18 lesson again; read every exercise's fixture
  against the mistake its feedback names before closing a section.
- **NetworkX's `shortest_path` has no hop limit and returns nodes only.** The section said it
  "covers the same contract". It takes `source`, `target`, `weight` and `method`, no cutoff, and
  returns a node list ([networkx.shortest_path](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.shortest_paths.generic.shortest_path.html));
  the cutoff lives on `single_source_shortest_path`. NetworkX is also not in
  `requirements-content.txt`, so the course states that it is optional and not installed rather
  than pinning it, and a test fails if someone pins it without changing the callout.
- **Parallel section PRs edit one CI line.** Proposal 12 listed each section file on one
  `unittest` line, so two PRs that each append a file conflict. S31 adds a separate step that runs
  `tests/adversarial/test_proposal16_s*.py` by glob; a PR that adds the identical step merges
  cleanly, and later sections need no CI edit. The skip allowlist and the exercise-meaning ledger
  still conflict between parallel PRs (rows are numbered 1..n); renumber on merge as the S22 to S27
  entry says.

## Workers/D1 budgets: errors met and how they were closed (11 Dec 2026)

- **A refused rate-limit hit was a billable write.** `hitRateLimit` incremented the bucket and
  only then compared it with the limit, so every 429 on `POST /v1/events` spent one of the Free
  plan's 100,000 daily row writes. Root cause: "refused hits still count" was a design note
  nobody priced against D1's meter. Fix: the upsert's `DO UPDATE` is guarded like `spendBudget`;
  the test counts SQLite `total_changes()` across 25 refusals (0) and on the 601st request.
- **Reconciliation could not finish on Free.** Cloudflare counts every fetch and every D1 call
  (a batch once) against 50 subrequests per invocation; one Mercado Pago subscription re-read
  costs about 10 + 7 per charge listed (measured on the fakes), and every row then wrote its own
  stamp, success or not. Root cause: no test counted calls. Fix: `src/budget.mjs` wraps the
  binding and fetch for the scheduled invocation, reconcile starts a row only with
  `ROW_COST_CAP` left and writes all outcomes in one batch, and a failure no longer sets
  `reconciled_at`. Still open: the per-charge cost in `mp-sync.mjs` `syncAll`.
- **Unbounded retention deletes.** One `DELETE ... WHERE received_at < ?` over a backlog could
  spend the day's writes. Fix: chunks of 1,000 by key, a 20,000-row write budget per run, and
  parents deleted only once their children are gone (a chunk boundary would otherwise break
  the foreign key and roll the batch back).

## Proposal 16, wrong exam keys in the S40-S52 banks (25 Dec 2026)

- **Nine questions graded a joke option as right.** Every key in the S40-S52 banks is stored at
  index 1. In nine questions the author wrote the right answer first, so index 1 pointed at a
  joke ("El logo no cargó", "Tener tests", "Reemplazar authz") while the English explanation
  described option 0. Root cause: the same as proposal 12's first PR. The banks were generated
  with a fixed key position, and nothing compared the key with the explanation. Fix: each
  question keeps index 1 (options are shuffled per attempt) and gets three plausible
  distractors and a Spanish explanation that answers each one;
  `tests/adversarial/test_proposal16_keys.py` fails 27 checks on the old bank.
- **A rewrite can add a length cue.** The first draft made the key the longest option in three
  of the nine, which `test_exam_length_cue.py` would have caught only as a count. The new test
  checks each rewritten question, and the key is shorter than the longest distractor in all nine.
- **vitest picks up agent worktrees.** `npx vitest run <file>` from the repo root also ran the
  copies under `.claude/worktrees/` and reported "No test suite found". These files are
  `node:test` suites; run them with `bun test <file>`, and give the strategy simulation
  `--timeout 120000`, because its 1000-learner loop takes about 25 s.
## Proposal 16, S28: errors met and how they were closed (25 Dec 2026)

- **`\u0301` inside a TS template literal is already the combining accent (S28, 25 Dec 2026).**
  The first-pass review read `"Mari\u0301a"` in `s28-llm-agents.ts` and reported the integration
  block as a tautology, because "the literal is NFC". The dumped section showed U+0301: a template
  literal processes `\u` escapes, so the Python code the learner runs already holds the NFD string
  ([MDN, template literals: raw strings](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Template_literals#raw_strings)).
  The finding was half right: both rows held the same string, so NFC could not change the pair. Root
  cause: a claim about a string's code points was checked on the escaped source, not on the value.
  Fix: read the section through tsx and print `hex(ord(c))`; the block now inserts one NFC and one NFD
  row, and the source writes `\\u0301` so the learner sees the escape in the Python code.
- **A sentence splitter that misses `?**` hides a run-on (S28).** The D1 check split on
  `(?<=[.!?])\s+`, so `**¿…?** Y …` stayed one 47-word "sentence". Fix: allow closing marks
  between the stop and the space, `(?<=[.!?])[*»”)]*\s+`.
- **A mutation that removes a seed is a flaky negative control (S28).** Planting "no
  `random.seed`" in an exercise whose pin is a short sorted list matches the pin by chance about
  0.2% of the time. Fix: plant the classic mistake deterministically (the seed moved to module level,
  so the second call continues the sequence), or change the loop bound instead of the seed.
- **The exam clang cue survives a rank rebalance (S28).** After the 24 S28 items reached ranks
  6/6/6/6, one key still shared "motor" with its stem and was the only option that did, which the
  strategy simulation's clang learner picks. Fix: measure clang with the same content-word rule as
  `exam-strategy-simulation.test.ts` while drafting, not after.
- **A test that reads the real clock pins a value that only holds after a date (S28).** The flake
  counterexample now calls `flaky_bad()`, which compares a July 2026 fixture with
  `datetime.now()` and prints `False` on any date after 21 July 2026. It is deterministic from then
  on, which is the point the block makes (a test that passed when written fails later with no code
  change); a machine whose clock is set before that date would print `True`.
## Proposal 16, S29: errors met and how they were closed (25 Dec 2026)

- **A forward reference that the target section does not keep.** S29 told the learner three times
  that S38 covers SQLite isolation, `SQLITE_BUSY` and `BEGIN IMMEDIATE`; `grep` over
  `s38-performance-extreme.ts` finds none of them. Root cause: the promise was written before S38
  was, and nothing checked it. Fix: teach the minimum in S29 (a supporting block without
  `subtopicId`, with a two-connection lab) and drop the promise. Guard:
  `test_proposal16_s29` allows an "S38" mention only if S38 contains `BEGIN IMMEDIATE`, and fails
  if S38 starts teaching it, so the two sections are reconciled then.
- **Two `:memory:` connections are two databases.** An isolation demo needs two connections to the
  same data; `sqlite3.connect(":memory:")` twice gives two empty, separate databases
  (https://www.sqlite.org/inmemorydb.html). Fix: a file in `tempfile.TemporaryDirectory()`,
  both connections closed before the folder is removed.
- **SQLite has no READ COMMITTED.** The old text listed `READ COMMITTED` and `SERIALIZABLE` beside
  a SQLite lab. SQLite transactions are serializable; the only way to read uncommitted data is
  shared cache plus `PRAGMA read_uncommitted` (https://www.sqlite.org/isolation.html). Name other
  engines' levels with the engine (PostgreSQL's default is READ COMMITTED,
  https://www.postgresql.org/docs/current/transaction-iso.html).
- **Without BEGIN, ROLLBACK still undoes the INSERT in Python's sqlite3.** With the default
  `isolation_level` the module opens a transaction implicitly before INSERT/UPDATE/DELETE
  (https://docs.python.org/3/library/sqlite3.html#transaction-control), so an exercise that says
  "do not omit BEGIN" cannot detect its omission. Say so in the feedback; do not claim BEGIN is
  what makes the rollback work.
- **A one-branch policy cannot catch an inverted if.** With `evidence_ok = False` and the if
  inverted, flipping the flag to True printed the pinned `abort`. Running the policy for both
  values was not enough either: swapping the two calls with the if still inverted printed the
  same two lines. Fix: print the flag with the action (`False abort 0`, `True commit 1`).
- **A patch anchor found twice.** `if not evidence_ok:` occurs in the solution and in the
  instruction text, so the replace helper refused. Fix: anchor on two or three lines of code.
- **A failing `assertNotIn` over the whole learner text prints the whole section.** The first run
  produced 65 KB of output for one stray word. Fix: report the word with 80 characters of context.
- **The prose audit gave identical numbers before and after the edit.** It read the cached
  `.fixer/events.json` (see S14 above). `rm .fixer/events.json` before each measurement: S29 went
  from 8 sentences over 32 words and 1 run-on to 5 and 0, then 3 after splitting three more.
## Proposal 16, S30: errors met and how they were closed (25 Dec 2026)

- **An exam key contradicted the theory block it tested (EXAM-10, P1).** The item on combining
  fine blocking keys was keyed to "Explotar el costo de pares", but T2-B teaches the opposite: a
  weak, coarse key (the city alone) makes huge blocks, and an AND of fine keys shrinks them at
  the cost of recall. Root cause: the key was written from a general intuition ("more keys, more
  work") and never checked against the section's own cost formula. Guard: the S30 test reads the
  keyed option and the T2-B prose in the same test, so a later edit to either one shows up.
- **Removing absolutes from distractors put them in the keys.** The first draft of the rewritten
  bank had "nunca" and "nada" only in two keys, and `test_exam_key_odd_feature` flagged both
  ("only the key has an absolute"). Guard: run `test_exam_key_odd_feature` together with
  `test_exam_length_cue` after every draft of a bank, as with the length ranks.
- **A binary label cannot test "both entities" without naming the mixed pair.** T4-A-E1 printed
  `train` or `test`. A fixture that catches the learner who checks only the first entity must
  contain a mixed pair, and calling that pair `test` teaches the leakage the section warns
  against. Fix: the binary labels are `train` / `no_train`, and E3 splits `no_train` into test and
  cross_split. Guard: before adding a fixture that separates a mistake, check that its expected
  output is still true by the section's own rules.
- **A forbidden-word list can be stricter than the finding.** The review flagged "ambos extremos
  ⊆ train" (subset notation used for elements), and the first GONE entry, "⊆ train", also matched
  the correct set notation `{a,b} ⊆ train_e`. Guard: anchor a forbidden phrase on the misuse
  ("extremos ⊆"), not on the symbol.
- **`npm run test:adversarial:py` refuses under the system Python 3.13** ("REFUSED: … not CI's
  3.12"). Run `scripts/run_adversarial_py.py` with `.venv-content/bin/python`, which is 3.12.
- **Accents in the blocking key: `unicodedata.normalize("NFD", s)` and then drop the characters where
  `unicodedata.combining(c)` is nonzero.** NFD splits "ó" into "o" plus U+0301, and `combining`
  returns the canonical combining class, which is nonzero for that mark
  ([unicodedata](https://docs.python.org/3/library/unicodedata.html)). It also turns "ñ" into "n".
  That is fine for a blocking key, but it is not a normalization to store.
## Proposal 16, S32: errors met and how they were closed (25 Dec 2026)

- **A probe that cannot fail.** T2-B's `includes_t` was computed from a list that never held an
  event at `t`, so it printed `False` whatever the window rule was. Root cause: the probe tested
  the fixture, not the function. Fix: `includes_t = window_count([t], t, w) > 0`, with a mutant
  that closes the window (`<=`) and must flip it to `True`.
- **Flag-only fixtures teach nothing.** Most S32 weDo records carried a precomputed verdict
  (`overlap: 0`, `uses_label: False`) and the solution read the flag back, so the S32-T4-A
  starter already printed `PASS`. Root cause: the exercise checked a field, not a computation.
  Fix: records now hold raw inputs (events, train rows, `inputs` lists) and the solution
  recomputes; the new test runs each solution against a mutant of the usual mistake.
- **The youDo acceptance contradicted the half-open window.** It required `n_e1 == 2` for
  `[2, 5)`, which is 1 (ts 1 is outside), and `overlap == 0` while E2 sat on both sides of the
  cut. Root cause: the expected numbers were written before the rule. Fix: expected values are
  produced by a reference implementation inside the test, and the split drops test rows whose
  entity is in train.
- **`python -I` ignores `PYTHONHASHSEED`.** The negative control for `max(set(xs), key=xs.count)`
  ran under `-I` and never changed order. Root cause: `-I` implies `-E`, which ignores every
  `PYTHON*` variable ([Python command line, -I](https://docs.python.org/3/using/cmdline.html#cmdoption-I)).
  Fix: that one control runs without `-I` and sets the seed in the environment.
- **`statistics.mode` breaks ties by first appearance** (Python 3.8+), so it is the deterministic
  choice ([statistics.mode](https://docs.python.org/3/library/statistics.html#statistics.mode)).
- **An alias inside a gloss is a first use.** Glossing AUC as "área bajo la curva ROC" made
  `first-use-all` report `roc-auc` used before its definition in a later section. Fix: gloss
  without the alias.
- **Leakage and skew were one word.** One theory block called re-fitting on serve "leakage",
  another "skew". Fix: re-fitting on test is leakage, on serve is train–serve skew, entity overlap
  is "contaminación del split"; `REJECT_SKEW` is its own code
  ([Rules of ML, training-serving skew](https://developers.google.com/machine-learning/guides/rules-of-ml)).
- **A mutation anchor must match the whole comment.** `# bien` cut `# bien: half-open` and the
  mutant was a SyntaxError, which a lax test would have counted as "caught".
## Proposal 16, S36: errors met and how they were closed (25 Dec 2026)

- **A reference with no spread hides the threshold.** S36-T3-A-E1 used `ref = [1, 1, 1]`: `pstdev`
  is 0, the guard sets sd to 1, and with mu = 1 the starter's z = 0 flagged the same points as z = 3,
  so the starter printed the answer (P1). Root cause: the fixture made the parameter under repair
  irrelevant. Fix: a reference with real spread (`[10, 11, 10, 12]`), where z = 0 over-flags. Guard:
  the section test runs every starter and asserts it misses the pin. The I Do demo had the same
  `[10, 10]` reference and was changed with it.
- **One column cannot show a scaling bug.** A z-score is an increasing affine map of one column, so
  nearest-centroid labels and density cores on that column do not change when it is scaled; the
  warning «sin scale, gana la magnitud» had no running counterexample (B8). Fix: a two-column
  `# Error` / `# Corrección` pair (antigüedad 0–1, monto in soles) whose labels differ, with both
  outputs pinned.
- **Equal or normalised fixture values let the usual mistake pass.** Weights 0.5/0.5 equal the
  plain mean, weights summing to 1 make the division a no-op, `w1 = 0` hides a wrong y term, and
  `eps = 8` makes «count the point itself» irrelevant. Fix: unequal weights (0.25/0.75), weights
  2.0/0.5, `w = (1, 0.5)` and `eps = 2`; each mistake is planted in the test.
- **`int()` truncates a float product.** `100 * 0.29` is `28.999999999999996`, so
  `int(100 * 0.29)` is 28, not 29 ([floating point](https://docs.python.org/3/tutorial/floatingpoint.html),
  [int()](https://docs.python.org/3/library/functions.html#int)). The section keeps `int` (an exercise
  depends on it) and prints `int_trunca 28 round 29` beside it.
- **Membership is not a temporal leakage check.** `test in train` missed a train month after the
  test month. Fix: `any(m >= test for m in train)`; fixed-width `AAAA-MM` strings compare in date
  order ([value comparisons](https://docs.python.org/3/reference/expressions.html#value-comparisons)).
- **`bun test` stops a slow `before` hook at 5 s.** `exam-strategy-simulation.test.ts` builds its
  simulation in a hook that takes about 25 s, and bun reported «a beforeEach/afterEach hook timed
  out». Fix: `bun test --timeout 900000 <file>` ([bun test timeouts](https://bun.com/docs/guides/test/timeout)).
- **A regex anchored with `$` missed a line with a trailing comment.** The test read `xs = [...]  # ...`
  with `^xs = (\[.*\])$` and found nothing. Fix: match the list only, `^xs = (\[[^\]]*\])`.
- **A TS string takes `\n`, not a newline.** A Python patch wrote a real newline inside a
  double-quoted preamble; it was caught on read-back. Write `\\n` in the patch source (the same two
  escaping layers as the S2x starters above).
## Proposal 16, S33: errors met and how they were closed (25 Dec 2026)

- **`max(set(y), key=y.count)` has no fixed tie policy.** When two labels tie, `max` returns the
  first maximal item it meets ([built-in `max`](https://docs.python.org/3/library/functions.html#max)),
  and a set's iteration order for strings follows the hash, which `PYTHONHASHSEED` randomises per
  process ([`PYTHONHASHSEED`](https://docs.python.org/3/using/cmdline.html#envvar-PYTHONHASHSEED)).
  The same lesson code printed `ham` or `spam` depending on the run. Root cause: the code taught
  "the majority" without saying what a tie returns. Fix: `max(sorted(set(y)), key=y.count)`, and
  the test runs both forms under twelve hash seeds.
- **`penalty='none'` is refused by the pinned scikit-learn.** scikit-learn 1.2 deprecated the
  string and 1.4 removed it; the value is Python `None`
  ([LogisticRegression](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html),
  [1.4 changelog](https://scikit-learn.org/stable/whats_new/v1.4.html)). Fixtures that wrote `"none"`
  taught a value that raises `InvalidParameterError`. Fix: the fixtures use `None`, and the test
  fits both under `.venv-content`.
- **A gap of exactly 0.2 was flagged as overfit.** `0.9 - 0.7` is `0.20000000000000007` in binary
  floating point ([floating-point tutorial](https://docs.python.org/3/tutorial/floatingpoint.html)),
  so `gap > 0.2` was True on the border. Root cause: the rule compared an unrounded difference.
  Fix: `round(train - valid, 2)` in the theory, the demo and every exercise, with a border record
  that passes only when the rounding is there.
- **Two starter defects cancelled into the pinned PASS.** The T3-B-E1 starter had a lower
  threshold and an inverted verdict; together they printed the solution's line, so a learner who
  ran it saw nothing to fix. Root cause: no check that each starter differs from its pin. Fix:
  one defect only; the section test runs every starter against its pin.
- **A generator in the You Do starter failed first-use.** `yield` is taught in S35, and
  `first-use-all` reported `USE_BEFORE_DEFINITION generator`. Fix: `group_folds` returns a list.
- **A figure cannot move into an optional block.** The plan was to move the neural-net loop
  figure out of T2-A; `figure-data-schema.test.mjs` forbids a figure in an optional block. Fix:
  the caption and a new paragraph describe the fit cycle of the logistic regression itself.
- **The roadmap fixes the T4-A heading.** `learning_roadmap_52_V3.md` (protected) names T4 as
  "pipeline y tracking mínimo", so the heading stays and its first paragraph defines both terms;
  the PyTorch and TensorFlow paragraphs moved to an optional block after the neural-net block.
## Proposal 16, S35: errors met and how they were closed (25 Dec 2026)

- **A metric that is a fraction of n had a value no n allows.** S35 taught "AQP n=8, precision
  0.9" in theory, a demo and a self-check, and the We Do used precision 0.95 on n=5. A precision over
  n alerts is k/n, so with 8 the values are 0.75, 0.875, 1.0 and with 5 they are 0.8, 1.0. The
  impossible value hid the very point the block makes: one alert moves the precision by 1/n. Root
  cause: fixture numbers were chosen to look "high", not computed from counts. Fix: fixtures carry
  hits and n and print hits / n (7 of 8 = 0.875; 5 of 5 = 1.0). Guard:
  `test_precision_on_a_slice_is_a_possible_fraction` checks every printed and fixture pair is k/n,
  with 0.9 × 8 as its negative control. The self-check still says 0.9 (owned by another thread).
- **One permutation is noise.** The first draft of the runnable permutation-importance block
  shuffled each column once; with seeds 0 to 5 the drop of `shared_phone` was 0.25, 0.75, 0.5, 0.0,
  0.0, 0.0. scikit-learn defines the importance as the reference score minus the mean over K
  shuffles (`n_repeats`), https://scikit-learn.org/stable/modules/permutation_importance.html. Fix:
  20 repeats averaged with a seeded `random.Random`, so the pin is stable and the prose says why.
- **`assert` is not a guard.** `is_ood` checked `reference_split == "train"` with `assert`, which
  Python removes under `-O`
  (https://docs.python.org/3/reference/simple_stmts.html#the-assert-statement). Fix: raise
  `ValueError`. Guard: the section test runs the guard under `python -O` and expects the error; its
  negative control shows `-O` silently skips an `assert`.
- **A fixture edit by text matched a sibling exercise.** Adding a fourth fixture to T3-B-E2 by
  replacing `incomplete.pop("action")` + `results = ...` matched four times, because T2-B-E2 uses the
  same lines; the first run changed T2-B-E2 too. It was caught by counting the matches (4, not 2)
  and reverted inside the T2-B-E2 span. Guard: scope a fixture edit to the text between the
  exercise's `id:` and the next one, and assert the expected count.
- **A removed-phrase guard matched its own replacement.** The test forbade «el caso puede
  **apelar**» (a case cannot appeal; the person can), and the fix «la persona del caso puede
  **apelar**» contains it inside «del caso». Fix: forbid the phrase with the punctuation that
  preceded it («; el caso puede **apelar**»). Guard: run each removed-word test on the fixed text
  before trusting a red on main.
- **`gh api ... -f body=@file` posts the literal string.** PR #242's body is `@/tmp/.../pr_body.md`.
  `-f` sends raw strings; `-F` (typed field) is the one that reads `@file`. Use `-F body=@file`.

## Proposal 16, S37: errors met and how they were closed (25 Dec 2026)

- **A `>= 0` on a measured duration is a clock-dependent pin, not a safe one (S37 timing code).**
  Every S37 timing snippet printed `wall_ms_ok True`, `median_ms_ok True` or `ok` built from
  `wall_ms >= 0`. The pin held only because `perf_counter` is monotonic, and the predicate carried
  no information: it could not be False on a real clock. Under the S14 shaky clock (random
  `perf_counter` and `process_time` readings) 7 of the 8 S37 timing snippets printed something
  else. Fix: each snippet still measures, and prints what does not depend on the clock: a count of
  calls or cold builds, `same_result`, whether the tracemalloc peak covers the list, the cProfile
  hot function, or a recorded reference run fed to a function that can return either answer.
  Guard: `test_proposal16_s37.TimingIsHonest` runs every snippet that calls `perf_counter` or
  `process_time` under three random clocks and expects its pin; its negative control shows a live
  comparison moving. This closes the S37 item of the S14 entry's "Not yet done" list
  ([`time.perf_counter` is monotonic](https://docs.python.org/3/library/time.html#time.perf_counter);
  [timeit on run-to-run variation](https://docs.python.org/3/library/timeit.html)).
- **NumPy reports its buffers to tracemalloc.** The theory said tracemalloc misses "NumPy y
  pandas". On the pinned stack (NumPy 2.2.6) `np.ones(10_000_000)` raises the traced peak by 80 MB,
  and pandas 3.0.5 does the same through NumPy; the extension calls `PyTraceMalloc_Track` (the
  symbol is in `numpy/_core/_multiarray_umath`, and NumPy's 1.13.0 release notes announce the
  support). Root cause: a plausible claim about C extensions was written without running it.
  Guard: `test_tracemalloc_sees_numpy_arrays` runs the check under the content interpreter
  ([tracemalloc C API, `PyTraceMalloc_Track`](https://docs.python.org/3/c-api/memory.html#tracemalloc-c-api)).
- **A result that ignores the work cannot test equivalence (You Do, P1).** `before_path` and
  `after_path` both returned `sum(v * v for v in values)`, so `same_result` was True whatever pairs
  the blocking kept. Fix: both paths return the sorted list of matching pairs, and the match rule
  only matches inside a block key, so blocking by that key keeps every match and blocking by
  position loses them. Guard: the test reruns the starter with a positional block key and expects
  the `same_result` assert to stop it.
- **A backtick inside Python code ends the TypeScript template literal.** A docstring with
  `` `x in lista` `` would have closed the `code:` literal in the middle of the snippet. The patch
  helper refused it before writing (it asserts no backtick, `${` or backslash in code it inserts);
  the docstring was rewritten without backticks. Same family as the S26 `"\n"` entry.
- **`bun test` stops `exam-strategy-simulation.test.ts` at its 5 s hook timeout.** The `before`
  hook simulates 1000 learners per bank (about 30 s), and bun reported "a beforeEach/afterEach hook
  timed out" with no assertion run. Fix: `bun test --timeout 900000 <file>`; the default `node
  --import tsx --test` run in CI has no such limit.
- **A sentence splitter that ignores Markdown bold joins two sentences into one.** `re.split(r"(?<=[.!?])\s+")` did not split after `?**`, so two sentences were
  measured as one of 36 words. The D1 check now also splits after `.**`, `?**` and `!**`.
- **`python3.12` without the pinned packages fails the capstone tests, not the content.**
  `scripts/run_adversarial_py.py` under the system 3.12 reported 18 failures in the CP-N2
  capstone tests (`No module named 'pandas'`). The same modules pass under
  `.venv-content/bin/python`. Root cause: the system interpreter is the right version but not the
  pinned environment. Only `test_runtime_refuses_every_python_level_network_channel` (UDP6) stays
  red, because this container has no IPv6.
- **Two gates run together write into each other's tree check.** `test:adversarial:node` was
  started while `test:python-strict` was still running. It reported the strict audit's output file
  as "the run wrote into the tree". Run tree-checking gates one at a time.

## Proposal 16, S34: errors met and how they were closed (25 Dec 2026)

- **The default the lesson rejects must lose on the lesson's own numbers (P1).** T4-A said a fixed
  0.5 overloads the queue or costs more. On scores 0.1, 0.4, 0.6, 0.9 it picked the same two cases as
  the optimum 0.6, at cost 0. Root cause: the fixture had no score between the default and the
  optimum, so both cuts split the cases the same way. Fix: 0.4 became 0.55. Guard: the test
  evaluates 0.5 on the fixture and keeps the old one as a negative control. The same check applies to
  any exercise that says "do not use the default".
- **A policy flag the record carries is not a check.** `accuracy_enough = False` and
  `test_untouched: True` were written by hand, so the policy could not fail. Fix: compute the flag
  from the data (the prevalence, the ids present in train and test) and show one case of each value.
- **One record per route hides half a condition.** With one good, one bad and one incomplete record,
  `load <= capacity and 0 <= precision <= 1` passes without its second half. Fix: one record per
  clause that fails that clause alone, and in the fail-closed step a `None` beside a measured 0,
  because `if not record.get(k)` asks for a value that exists.
- **A half-open last bin drops p = 1.0.** `lo <= p < hi` with `hi = 1.0` loses the scores that
  clipping sends to exactly 1.0; scikit-learn's `calibration_curve` keeps them in the last bin
  (https://scikit-learn.org/stable/modules/generated/sklearn.calibration.calibration_curve.html).
## Proposal 16, S38: errors met and how they were closed (25 Dec 2026)

- **A solution that changes the fixture call hides the branch it repairs (S38-T2-B-E3).** The starter
  called `needs_incident(5000, 0)`, the case under repair, and the solution called
  `needs_incident(5000, 1.0)`. The repaired branch never ran, so a learner who left it wrong still
  printed the pin. Fix: starter and solution print the same calls. Guard: the section test plants the
  wrong branch and expects another output.
- **`remaining == 0` ships features when the budget is overspent (S38-T3-B-E3, P1).** The balance of an
  error budget can go below zero, and the one fixture was exactly 0. Fix: `<= 0`, with 10, 20 and 27
  failures out of a budget of 20. The budget is spent by every failure, not from the moment the SLO
  breaks ([SRE book, Embracing Risk](https://sre.google/sre-book/embracing-risk/)).
- **Concurrency can be pinned without a clock.** A `threading.Barrier(3)` opens only if three threads
  wait at once, and a list of events shows whether a coroutine yields. A provider that never answers is
  an `Event` nobody sets, so the timeout always expires and the output does not depend on the machine.
- **A timeout on a future does not stop its thread.** `future.result(timeout=...)` raises in the caller
  while the pool thread stays busy, and the pool's `with` then waits for it
  ([Future.result](https://docs.python.org/3/library/concurrent.futures.html#concurrent.futures.Future.result)).
  A lesson snippet that shows it must release the thread before the `with` ends, or it hangs.
- **A You Do starter that already passes its central check.** The S38 starter printed "first True, retry
  False" untouched. Fix: the checks start red, and the section test applies a reference solution and
  removes one part at a time.
## Proposal 16, S39: errors met and how they were closed (25 Dec 2026)

- **A closing project whose starter is already finished checks nothing (You Do, P1).** The starter ran
  end to end, typed made-up metrics into the model card and declared a regression that never ran. Cause:
  the starter was written as a finished example. Now six TODOs each leave a named criterion of
  `aceptacion` red, and the test solves them, undoes them one at a time, and plants wrong answers.
- **One fixture, one `PASS` line: the shape behind eight weak E1 exercises.** With a single happy record,
  any predicate that returns True passes, and one starter printed the solution's output (S39-T2-A-E1).
  Give every predicate exercise one fixture per condition and print one line per fixture.
- **`all(packet[k] for k in keys)` rejects a score of 0.0.** Presence checks on numeric fields compare
  with `None` and the empty containers, and a fixture carries the 0.0.
- **A starter that deletes its output folder must own it.** `shutil.rmtree(out)` ran on any path given.
  Delete only a folder that holds the manifest the same script writes, and test the refusal.
## Proposal 16, S40: an adverse fixture that breaks every rule at once (25 Dec 2026)

- **One bad record cannot tell which rule you checked.** S40's E2 and E3 each had a single adverse
  record with every field wrong (no owner, 410 ms, residual 4, currency USD, an empty id). A solution
  that checked any one of them printed the pinned output, and the reference solution itself approved an
  empty dependency graph, because `all(...)` over `[]` is `True`. Root cause: the record was written to
  look bad, not to separate rules. Fix: start from the valid record and break one rule per case
  (`{**base, "observed_ms": 410}`), add the boundary (300 against 300), an empty value beside a missing
  one, and one case that fails in two ways, which pins the order of the checks. The guard is the
  `MUTATIONS` table in `tests/adversarial/test_proposal16_s40.py`: one dropped condition per row.
## Proposal 16, S41: a reference solution that rejects the right design (25 Dec 2026)

- **Test the reference with a good record of every kind, not only one.** S41's event-loop audit required
  `work_kind == "io"` and every flag True, so CPU work correctly sent to another process failed; its 422
  audit had no PASS for a valid input; its retry gate answered CONTINUE to a retry and REPLAY to a record with
  no version. Each had one good fixture, copied from the condition itself. Root cause: the predicate described
  the fixture, not the rule in the theory. Guard: `test_the_reference_no_longer_rejects_the_right_design` in
  `tests/adversarial/test_proposal16_s41.py`, one legitimate case per kind.
- **A keyset cursor compares values; `items.index(after_id)` is an offset in disguise.** When the cursor's row
  is deleted, the old `page_keyset` returned an empty page and `next: None`, so the client stopped early. The
  test deletes the cursor's row between two pages.
- **`{"job_id": new, **body}` lets the client choose the id.** Write server fields after the spread, and send a
  body that carries one of them.
- **`concept_map.py` counts homonyms.** Removing the word `shape` (the form of an HTTP body) from S41 dropped
  NumPy's `shape` under three sections and failed `test_concept_depth_ratchets.py`. Look for the word in the
  other sense before you hunt for a lost lesson.
## Proposal 16, S42: security code that looked right (25 Dec 2026)

- **A path check that starts with the root accepts a traversal (S42-T3-A, P1).** The reference solution
  compared `path.startswith(root + "/")` on a field called `resolved_path`, so
  `/safe/reports/../../etc/passwd` passed; no fixture had `..`. Normalize first (`posixpath.normpath`, or
  `Path.resolve()` on a real disk) and keep the final slash, or `/safe/reports-old` counts as a child.
- **An unkeyed hash is not a pseudonym (S42-T4-B, P1).** `sha256("synth:user-1")` is reversed by hashing every
  possible id ([ENISA 2019](https://www.enisa.europa.eu/sites/default/files/publications/Guidelines%20on%20shaping%20technology%20according%20to%20GDPR%20provisions.pdf),
  5.1.3 and 5.1.4). Use HMAC and show the attack failing.
- **Hand-written private ranges leave holes.** The prefix tuple had no `172.16.0.0/12` and no IPv6 local range.
  `ipaddress.ip_address(ip).is_global` covers them. When a lesson shows a security control, probe it with the
  attack list, not only with the case the author had in mind.
- **The S40-S52 files answer to `test_master_curriculum_specificity.py`.** Each E1 solution assigns
  `meets_contract = ...`, and the eight theory callouts start with one of its fixed openings.
## Proposal 16, S43: text checks that match the wrong line (25 Dec 2026)

- **A substring over a whole file reads evidence from the wrong place.** Four S43 reference solutions
  approved bad files: `"retries" in compose` matched the healthcheck's retries instead of the
  application's, `"ephemeral: db" not in runbook` passed `ephemeral: tmp, db`, the first `USER` line was
  read where Docker uses the last, and `startswith("sha256:")` accepted a digest with no digits. Fix:
  parse the unit that is judged (the service block, the list, the last instruction, the 64 hex digits)
  and add one case where the word is present in the wrong place. Guard: `MUTATIONS` in
  `tests/adversarial/test_proposal16_s43.py` plants each of the four.
- **A file the lesson shows must pass the lesson's own reviewer.** The S43 test fills the placeholders of
  the theory's Dockerfile and compose.yaml and expects `READY` from the You Do reviewer.
- **Three contracts read a section's wording.** `test_master_curriculum_specificity` wants the eight
  callouts to open with a fixed phrase and `meets_contract =` in the E1 exercises; the self-check keys
  follow the cycle of `scripts/rebalance_selfcheck_positions.mjs`; a figure caption that stops naming a
  concept (`commit`, `dependencias`) raises the figure debt in `test_concept_depth_ratchets`.
## Proposal 16, S44: errors met and how they were closed (25 Dec 2026)

- **A flag overwritten inside a loop checks only the last element (S44-T2-A).** The pin checker did
  `for line in ...: pin_ok = ...`, so `setup-python@v5` followed by a pinned `checkout` printed `pinned True`.
  Root cause: the fixture had a single action. Fix: collect the elements that fail and print them, and give
  every "all of them" check two elements with the bad one first.
- **A digest belongs to one file (S44-T2-B).** The records compared `sbom_digest` with the package digest, which
  reads as the hash of the SBOM file; those two are never equal. Fix: `sbom_subject`, the digest the document
  describes, plus a demo that prints both comparisons. Three equal values also need to be digests: `latest`
  three times passed.
- **"Missing data first" is wrong while damage is going on (S44 E3s).** With one fixture per route, no exercise
  said what to do with an exposed secret and a pending review, or a canary at 8 % with no RTO. Asking for the
  missing field first leaves the credential live and the users failing. Fix: each E3 checks what is already
  known to be broken, then the holes, then the full rule, and one case has both.
- **A review fixture that recomputes its evidence cannot be tampered with (You Do).** The first draft derived
  the package digest and the provenance subject from the same variable, so changing the package changed both.
  Fix: the provenance holds the recorded digest as text.

## Proposal 16, S45: errors met and how they were closed (25 Dec 2026)

- **A dedup key recorded before the effect loses the work.** S45 taught `seen.add(key)` on arrival: after a crash
  the redelivery answers `dup` and nothing is done, against the section's own rule (effect first, ack last). In any
  idempotency example, kill the worker between the two writes and count the effects.
- **An ack only counts if it arrives in time.** The old function returned "not redelivered" for any ack, with 45 s of
  work and a 30 s visibility timeout. A simulated queue needs the ack's time, not a flag.
- **`CMD ['python', 'main.py']` is not the exec form.** Docker parses it as JSON; with single quotes it goes to the shell
  and the container fails at start, not at build. Parse every exec-form line with `json.loads`.
- **A callout opener is pinned for S40-S52.** `test_master_curriculum_specificity.py` counts eight callouts per section that
  start with one of its fixed phrases («Evidencia mínima de», «La revisión de», …). The old text glued the phrase
  to an unrelated sentence. Write a sentence that uses the phrase; do not paste it in front of one.
## Proposal 16, S46: a simplification that changed what the word means (25 Dec 2026)

- **`allowed_lateness` was measured from the event, not from the window (P1).** The lesson compared
  `watermark - event_time` with the grace and said it simplified the engines. With the watermark at 110 and
  a grace of 5, 105 was admitted and 100 was dropped, although both belong to `[100, 110)`. In Beam a window
  expires when the watermark passes its maximum timestamp plus the allowed lateness
  ([Beam basics](https://beam.apache.org/documentation/basics/)). Root cause: a disclaimer stood in for the
  rule, and the wrong rule reached the theory, the figure, the demo, three exercises, the Autocheck and the
  You Do. A lab may leave parts out; it may not give a named term another meaning. The probe that tells the
  two rules apart is a pair of events of the same window that must get the same label.
- **A process-local `set` is not deduplication.** The demo of "exactly-once" never restarted the worker.
  Restart it inside the example (clear the memory, or a `json.dumps`/`json.loads` round trip) and pin both totals.
- **A flag the record carries is not evidence.** `second_run_changes: 0`, `overlap: False` and `checkpoint == 2`
  were typed into the fixture. Run the merge twice, compare the intervals, count the deliveries.
## Proposal 16, S47: a verdict that orders the impossible (25 Dec 2026)

- **One predicate, one verb, and the verb is wrong for half of the failures (P1).** T4-B joined "the previous version
  can serve" and "the retirement is explained" in one condition and answered `ROLLBACK_TO_LAST_GOOD` when any clause
  failed, so it ordered a rollback exactly when the target was incompatible or untested. T3-B activated a fallback
  that nobody had tested. Root cause: the breach token was named after the topic and not after what the reader must do.
  Ask two questions apart: is action needed, and is the action possible? The guard crosses both
  (`TheRollbackNeedsSomewhereToGo` in `tests/adversarial/test_proposal16_s47.py`).
- **"The same data and code" is not a fair comparison, it is no comparison.** Baseline and candidate must share the
  holdout and the metric; their training data and code are the change under test and must only be recorded. The old
  baseline was a bare number, so nothing could check how it was measured.
- **A stopped canary is not a rollback.** During a canary the old version still serves the rest of the traffic. The
  alias moves back only when the new version already serves everyone.
- **Every "all of them" exercise needs a mixed collection.** `any` for `all` survived a list where every rerun was far;
  one far rerun between two near ones catches it.

## Proposal 16, S48: a check that never receives what it judges (25 Dec 2026)

- **The section promised supported claims, and no function took the cited text (P1).** `claims <= cited` and an
  allowed `evidence_id` passed a false number. Read the signature first: if the evidence is not among the
  arguments, the function cannot judge it. The probe is a true id with a changed number.
- **Reuse the paragraph's own warning on its code.** T2-A said why a hash of the text alone loses a document, and
  the code below it hashed the text alone. Pin the warned case as `# Error` and vary one field at a time.
- **S40-S52 rewrites must keep two shapes.** `test_master_curriculum_specificity.py` wants eight distinct
  `meets_contract = …` first lines in the E1 solutions and eight callouts that open with «Para SNN…».

## Proposal 16, S49: a rule that is right in the theory and inverted in the practice (25 Dec 2026)

- **A subset check written the wrong way round passes a clean fixture.** The compaction exercises asked for
  `facts_before <= facts_after`. The only valid record had both sets equal, so the pin was green, while every real
  compaction would have failed and an invented fact would have passed. A rule about removing things needs a fixture
  that removes something and is accepted, one that removes too much, and one that adds.
- **A status word must mean what it says.** `PASS` meant "keep the workflow", so across three exercises no agent could
  ever be accepted, although the outcome was to choose. For each outcome that says "choose", check that both answers appear in a pin.
- **`**name` in a fixture's signature is a taught concept.** The first-use audit reports `args-y-kwargs` as never
  defined when a starter uses it. Pass a dictionary parameter instead.
## Proposal 16, S50: the text was right and every line of code was wrong (25 Dec 2026)

- **A paragraph that corrects a rule does not correct the code beside it (P1).** The theory and the figure said that slices
  overlap and that adding sizes breaks correct datasets; the code of the same block, the demo and three exercises asked for
  `sum(sizes) == tasks`. When a rule changes, run the old rule and the new one on a pair of inputs that tells them apart, in
  every place that computes it.
- **"Missing first" can hide a proven breach.** Routers that return the missing-field answer before looking at the rest
  turned a leak without a `severity` into "keep the trace". Put a case with both a breach and a hole in every three-way exercise.
- **A token names a remedy.** A missing holdout asked to calibrate the rubric and a used one invalidated the judge. Read each
  verdict as an instruction to someone and check that following it fixes that case.

## Proposal 16, S51: a gap that hid a breach, and a name taken for permission (25 Dec 2026)

- **Theory and exercise routed one record in two ways (P1, four families).** The theory sent an empty owner to triage
  and the exercise opened an incident; an incomplete trace was "restore" in one and "quarantine" in the other. Root
  cause: the only adverse record broke every rule, so nobody saw which rule chose the action. State the order once for
  the section (known damage first, then what is missing) and pin a case of each and a case with both.
- **A prefix or a suffix is not a permission.** `endswith("-read")` accepts `global-admin-read`, and
  `startswith("copilot-")` accepts the version that just failed. Compare with the exact list or with the registry.
- **"At least one field redacted" measures the wrong side.** Count what is left in the export; zero redacted fields may be
  a clean record and one redacted field may leave three in view.
- **Retrieved documents are already in `prompt_tokens`.** Adding them again counts them twice; the search has its own price.
- **A Python comment that says "slice" counts as an example of slicing.** `concept_map.py` reads glossary aliases in
  code comments: one comment about a data slice made `slicing` load-bearing and raised the figure debt by four.
## Proposal 16, S52: errors met and how they were closed (25 Dec 2026)

- **A fix in the theory does not reach the practice.** T3-B's theory was corrected to measure the RTO with
  `recovery_min` and even explained why a fast rollback proves nothing; the demo, three exercises and the You Do still
  compared `rollback_min`. After correcting a rule, search the whole section for the old variable name. Guard:
  `test_the_rto_is_never_compared_with_the_rollback` in `test_proposal16_s52.py`.
- **0 tests run and 0 failures look the same as a green suite.** The same shape appears as `all([])` over an empty risk
  list, `not value` on exit code 0, and `False` against `None`. Give each check one case with 0, one empty and one missing.
- **A final project must not take its own conclusion as an input.** The old You Do needed `cp_final_passed = True` and
  `sections_complete = 52` before it said READY. Compute what can run, read the files from disk, and leave to another
  person only what a program cannot check.
