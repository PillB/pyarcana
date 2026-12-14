# CLAUDE.md

The agent policy for this repository is **[`AGENTS.md`](./AGENTS.md)**, at the repository
root: `/Users/pabloillescas/Documents/GitHub/pyarcana/AGENTS.md`.

Read it before doing anything here. It is binding, and it outranks habit. In particular:

- **Preservation comes first.** Existing content, tests, fixtures and IDs are valuable
  until repository evidence says otherwise.
- **The expert standard.** For every feature and every decision, name the expert who
  would review it and the published benchmark they would use. If you can say why they
  would reject your choice, the choice is already wrong.
- **Every trade-off is stated, never absorbed.** Work left undone is named.
- **A real test for every task and every round.** Tautological tests are worse than no
  test: they convert an unverified claim into a green check. A test models both the correct
  behaviour and the defect, so it passes now and alerts if the issue comes back.
- **`chore(lint)` complexity ceiling.** `node scripts/complexity_gate.mjs` — cyclomatic
  complexity 15, enforced as a ratchet.
- **Try the alternatives before choosing.** A pre-execution round compares at least two
  routes at small scale; a red-team round attacks the chosen one before it ships.
- **Simulate drift.** Code that reads lesson content gets a test that applies the edits a
  future round will make. `npm run test:static-journeys` runs CI's browser journeys locally.
- **Fail loudly.** Tests, gates and scripts report what failed, where, expected against
  actual, and the next step. A gate that cannot run says `REFUSED` and why.
- **One failed hypothesis, then research.** If a fix hypothesis fails once, search for
  how others solved the same error before trying a second guess.
- **A blocked or rate-limited dependency is a stop, not a retry.** Surface it.
- **Reconsider the approach after 3 failed rounds**, **flag similar bugs together**, and
  **focus later reviews on newly modified code.**
- **Simulate the platform's budgets.** Count subrequests, D1 queries and rows written against
  the documented limit in a test, and stop cleanly before the platform does.

## The reviewer-fixer round

The unit of work is one section, and the checklist is **[`audit/fixer/LEDGER.md`](./audit/fixer/LEDGER.md)** —
every box computed from an artifact, never hand-ticked. Regenerate with
`python3 tools/fixer/ledger.py`. The seven steps, the STORM research loop and the graph
roles are in `AGENTS.md`; the short version is that grammar and redaction are a gate of
their own, because a round can close every finding and still leave the writing worse.

## Writing course content

Learner-facing Spanish follows **[`audit/fixer/writing_rules.md`](./audit/fixer/writing_rules.md)** —
distilled, checkable rules citing the full guides they came from. They cover every string a
learner reads, interface labels and figure captions, titles, descriptions and step texts
included; `AGENTS.md` says how each change is checked and proposed:

- `ReviewerFixer/Solarized Website Content Comprehension Auditor & Rewriter.md`
- `ReviewerFixer/PYARCANA — MODO REVISOR ESCÉPTICO Y ANTI-COMPLACENCIA.md`
- `ReviewerFixer/_GRAMMAR_SUBPLAN.md`
- `docs/policies/HANDCRAFTED_WRITING_PROTOCOL.md` (canonical; the `.docx` is a generated copy)

Measured by `python3 scripts/prose_quality_audit.py`. What earlier rounds learned about
explaining terms, exemplifying techniques and using the dependency graphs:
**[`docs/agents/lesson-writing.md`](./docs/agents/lesson-writing.md)**.

## Verifying content

Lesson code runs under `.venv-content` (Python 3.12, pinned packages). The runtime audit
refuses to report a verdict under any other interpreter, because it reports 3.12 syntax as
broken and pinned outputs as mismatched.

```bash
npm run test:v3                 # structure and invariants
npm run test:ux-gates           # glossary, first-use, identifiers, a11y, contrast
npm run test:python-content     # executes every lesson snippet
npm run test:course-complete
node scripts/complexity_gate.mjs
```

For cross-surface learning changes follow the Cross-surface instructional parity section in
[`AGENTS.md`](./AGENTS.md), using the repository-relative path in any worktree.

The root policy is [`./AGENTS.md`](./AGENTS.md), including the **Evidence-based engineering
loop (every task and every round)**. Read it before planning, editing, testing or deploying.
The test oracle must be independent, and the actual failing mutation and repaired result must
be recorded; do not equate a written test or aggregate complexity count with verified quality.

For sibling-surface changes, apply **Cross-surface defect-class closure** in [./AGENTS.md](./AGENTS.md); a fix in one renderer or store does not protect another.

For changes to learning content or renderers, follow **Instructional parity acceptance contract** in [./AGENTS.md](./AGENTS.md), including independent transfer and source-drift tests.
