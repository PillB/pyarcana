# S01 visual pilot — execution checkpoint (campaign/beginner-s01-visuals)

Source baseline: `6252e548ac7286453d61137cb142c5061af80af5` (main). Companion audit: PR #216
(branch `codex/pyarcana-beginner-curriculum-audit`, commit `fd9a3136`), which supplies the pinned
runtime probe this pilot's command outputs are copied from. This file is the durable resume point;
conversation memory is not evidence.

**Shipped as PR #220** (`campaign/beginner-s01-visuals`, 5 commits incl. this docs update):
the three case-study figures + anchor mechanism (D25) + gates + FigureFrame unknown-id fix +
bash-3.2 journeys fix + eslint `.venv-content` ignore. **CI 2026-12-04 on `bbb3464a`:
10/10 checks pass** — Adversarial unit suite, Browser Regression, CP-N4-C pytest, Content
Regression, Content gates, Platform build (dynamic + static), Preservation sentinel, lint,
typecheck; PR OPEN/MERGEABLE, REVIEW_REQUIRED (owner merge). Companion PR:
`campaign/a11y-figure-contrast` @ `7d874440` (pre-existing S17/S32 AA defects found by this
campaign's full probe; red-team rounds + full-probe re-run pending before push). Batch 2
(six operational figures) authored on `campaign/beginner-s01-batch2`; three independent
red-team threads in flight.

## Subsection state machine

| Unit | State | Evidence |
|---|---|---|
| S01 opening block, case A (`S01-repro-two-machines`) | ADVERSARIALLY_REVIEWED (round 1 fixed) | figure + probe transcript + `s01-visual-cases.md`; render-probe clean 6/6 views |
| S01 opening block, case B (`S01-terminal-shell-venv`) | ADVERSARIALLY_REVIEWED (round 1 fixed) | same |
| S01 opening block, case C (`S01-commit-push-clone`) | ADVERSARIALLY_REVIEWED (round 1 fixed) | same; semantic push/clone rework after self-review |
| Anchored-figure mechanism (D25) | LOCALLY_VERIFIED | `types.ts`, `section-shots.ts`, `SectionView.tsx`, `scripts/lib/figure_refs.mjs`, schema/probe consumers |
| Anchor regression gate | VERIFIED | `tests/adversarial/s01-inline-figures.test.ts` 6/6, incl. in-repo drift model |
| Full-course render probe on final tree | RUNNING | `/tmp/probe-final.log` |
| Static-journeys (CI's public-site browser job) | VERIFIED | 52/52 passed (6.7m) on the static export, `/tmp/journeys-final.log`, journeys EXIT=0 |
| Red-team rounds 1a–1d for PR #1 | DONE | 1a pedagogical needs-changes (fixed), 1b technical needs-changes (fixed: tsc, hola/hello, provenance vendored, parser rewritten + 9 regression tests), 1c visual/UX needs-changes (U-1 box overflow fixed and re-measured in the owner's real Chrome; U-3 scroll affordance deferred to its own shared PR; U-4/U-5 recorded), 1d integration **APPROVE** (0 regressions; I-3 caption-blanking docstring lie fixed with both-behavior test; I-9: full probe verified the final tree, report regeneration moved to an accessibility follow-up because it found two pre-existing AA defects — filed in OPEN_QUESTIONS.md) |
| FigureFrame unknown-id fix re-verified | DONE for node gates | `figure-frame-unknown-id.test.ts` 3/3; full node suite **944/944, 0 runner problems**; tsc 0; pending: full probe + journeys + python re-run on this frozen tree |
| S01 remaining canonical subtopics (8) + supporting blocks | QUEUED | pilot method proven on the three owner cases first |
| S02–S15 | QUEUED | one writer per section, dependency order (prior prose defines later assumptions) |

## Decisions taken (recorded in repo)

- **D25** (`audit/fixer/decisions.md`): paragraph-anchored inline-SVG figures are part of D4's
  family; screenshots unchanged (D23's seven-image allowlist untouched; terminal capture still
  BLOCKED pending a scoped owner decision).
- Lesson appended to `audit/fixer/LEDGER_NOTES.md`: *a figure's cause must be the cause the probe
  observed* — round 1 caught case A attributing `ModuleNotFoundError` to a global-Python install,
  a sequence its own displayed commands cannot produce.
- Model ladder / authoring policy untouched: figures are diagrams (data + components), not
  learner prose rewrites; the three owner quotations are byte-pinned by the anchor test.

## Gate results so far (this worktree)

- `run_adversarial_node.mjs`: 932/932, 0 runner problems (before final figure edits — re-run on
  commit tree).
- `tsc --noEmit`: 0; `eslint`: 0 errors (pre-existing warnings only); complexity gate: 32/32 floor
  unchanged; preservation sentinel: 0 unauthorized deletes; `ledger.py --check`: current.
- `test:v3`, `test:course-complete`, `test:prose-quality`, `test:ux-gates` (incl. glossary
  ratchet — case C wording avoids `merge` before S17): green.
- `test:adversarial:py` with a fresh `.venv-content` from `requirements-content.txt` + `ruff==0.16.9`:
  failures equal to the pre-existing 5 ruff-environment failures on the baseline (16→5, diff
  isolated by stash-run comparison; none in files this PR touches).
- `test:python-strict`: exit 0. `test:python-content`: re-run on final env (earlier exit 1 was a
  venv swap race, not content).

## Commands to resume

```bash
cd /Users/pabloillescas/Documents/GitHub/pyarcana-campaign-s01
npm run lint && npx tsc --noEmit
node scripts/run_adversarial_node.mjs
.venv-content/bin/python scripts/run_adversarial_py.py   # fresh venv exists here; baseline has the same 5 ruff-env failures
node scripts/figure_render_probe.mjs --base-url http://localhost:3000   # needs `bun run dev` on :3000
npm run test:static-journeys
python3 tools/fixer/ledger.py && python3 tools/fixer/ledger.py --check
```

Never `git stash` while gate jobs run — a stash/pop race during this session aborted a full
render probe and a journeys run (recovered; lesson: snapshot with `git diff > /tmp/pr1-diff.txt`
instead, as done for the reviewers).
