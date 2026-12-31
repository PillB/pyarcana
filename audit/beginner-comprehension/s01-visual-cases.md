# S01 visual case studies — alternatives, decisions, and verification

Campaign: beginner comprehension, S01 opening block
`Dos equipos, dos unidades, una nave perdida` (`src/lib/course/sections/s01-setup.ts`).
Baseline source commit `6252e548`; three exact owner quotations pinned by
`tests/adversarial/s01-inline-figures.test.ts` (compared after stripping
markdown markers only; words, punctuation and accents untouched).

The mechanism added here — `AnchoredFigure` (`after: <paragraph index>` in
`TheoryBlock.figures`) — reuses the same paragraph-splitting the D23 screenshot
pipeline already honours (`proseSegments`), so placement is a data contract
checked at authoring time, not a positional guess.

## Case A — reproducibility across computers (quotation: “De ahí sale la única prueba…”)

| Alternative | Strengths | Why rejected / accepted |
|---|---|---|
| Puzzle/LEGO pieces fitting vs not fitting (owner sketch) | Intuitive, memorable | Implies compatibility is about matching *shapes/names*; cannot carry the real failure mode (a package installed into the wrong interpreter) or the repair. Rejected as the *sole* carrier; its “pieces belong together” spirit survives in the shared-command framing. |
| Sandboxed live environment builder | Highest fidelity | New runtime surface per OS; violates the minimal-coherent-change rule; drift risk. Rejected for this pass. |
| **Accepted: annotated two-machine causal transcript** — same clone, same activated `.venv`, same test command; Nairobi installs the list inside the environment → `2.32.3`; Berlín skips the installation and the test inside the empty environment prints the real `ModuleNotFoundError`; the repair band runs Nairobi's install command inside Berlín's own environment → `2.32.3` on both machines | Shows the causal difference, not a red X; every command and output string is from the executed probe (see below); success marked ✓ + text, failure ✗ + text (no colour-only coding). Corrected after the pedagogical red-team caught that an earlier draft attributed the failure to "pip escribió en el Python global", a sequence the probe never ran | — |

Guard against the false inference: the caption and the repair band state that the
list alone is not enough — the environment must be *recreated* (matching the
venv docs: an environment is not copied between machines).

## Case B — terminal, shell, interpreter, venv, pip (quotation: “Para llegar ahí hacen falta cuatro piezas…”)

| Alternative | Strengths | Why rejected / accepted |
|---|---|---|
| Authentic Windows/macOS terminal screenshot | Teaches real interface discovery | Blocked: D23 approves seven named images, none a terminal; needs a scoped owner decision with provenance/licence. Kept open in the ledger. |
| Simulated terminal screenshot | Looks authentic | Rejected outright: would pass a fake interface off as a capture (campaign §8.5). |
| Progressive/learner-controlled reveal | Good for sequence | The lesson’s confusion is *spatial* (what lives where), not temporal; a step control adds state the code-fidelity gate must then police. Rejected for this pass; revisit if the pilot shows confusion. |
| **Accepted: static spatial diagram** — desktop frame containing the Terminal window (title bar, shell prompt, three real commands and the script’s real output); below the window edge, the *disk*: project folder with `hola.py`, `requirements.txt`, highlighted `.venv/`; labelled arrows “la shell obedece / crea y lee archivos en el disco / pip escribe en .venv”; explicit anti-misconception line: the environment lives on disk, closing the terminal does not delete it, another machine *recreates* it. | Keeps terminal ≠ shell ≠ interpreter ≠ venv separate; a never-opened-terminal learner sees where to begin (the window itself) | — |

Windows/macOS/Linux: the prompt glyph `$` and the commands match the section’s
own transcripts (`py`/`python` variants are taught in the prose); the figure
avoids OS chrome so it cannot contradict a learner’s actual window, which is
what the pending D23 screenshot would add.

## Case C — Git, GitHub, commits, clone, PR (quotation: “La cuarta pieza guarda la historia…”)

| Alternative | Strengths | Why rejected / accepted |
|---|---|---|
| Computer → internet cloud → computer boxes (owner sketch, static) | Simple | Obscures timing: implies GitHub mirrors every local change. Rejected as-is. |
| Drag-and-drop commit simulation | Engaging | Heavy new interaction surface for S01; transient-information cost. Rejected. |
| Stepped (learner-paced) history | Matches “state change is the lesson” | The three facts to separate (commit local / push remote / clone download) fit one still frame without hiding any; stepping deferred until the pilot shows overload. |
| **Accepted: timed three-band history + PR row** — band 1 local repo `c1—c2—c3` (“no hace falta internet”); band 2 GitHub with `c3` as a dashed, absent node until `git push`; band 3 colleague machine after `git clone` (with history); bottom row: pull request = review of already-pushed commits → comments → integration (“merge” avoided as a word before S17 teaches it — the section’s own verb is *integrar*). | Directly attacks the three misconceptions: auto-sync, clone=download, PR=upload | — |

### Red-team round 1 — technical/scientific reviewer (independent thread, executed probes)

- **T-1 (MUST, fixed before report landed):** the first case-A draft attributed
  `ModuleNotFoundError` to “pip escribió en el Python global”. The reviewer executed that
  sequence and it cannot produce the error (`python -m pip` and the later `python -c` name the
  same interpreter). The final drawing follows the probe transcript instead, and the reviewer
  re-executed the final sequence: fresh activated `.venv` checked before install →
  `ModuleNotFoundError: No module named 'requests'` (exact string, Python 3.12.16); installing
  the list inside → `2.32.3`. Verdict on final state: resolved.
- **T-2 (MUST, fixed):** `anchor="end"` placed before `{...CMD}` — tsc TS2783 plus real
  overflow; re-ordered, `tsc --noEmit` exit 0 and render probe clean.
- **T-3 (MUST, fixed):** figure B and its alt used `hola.py`; the section, the code block and
  the probe use `hello.py`. Unified.
- **T-4 (SHOULD, fixed):** the probe files cited in provenance lived only on PR #216's branch.
  `s01-runtime-probe.sh`, `s01-runtime-probe-output.txt` and `s01-original-quotations.txt` are
  now vendored byte-identical (same blob) into `audit/beginner-comprehension/`, so this branch
  is self-evidencing and merges with #216 without add/add conflict.
- **T-5 (SHOULD, fixed):** the shared parser was raw-regex and had three holes the reviewer
  demonstrated by execution: a prose string quoting `figures: [` fabricated a phantom entry, a
  comment's unbalanced `[` crashed every consumer, and a `}` inside a caption silently dropped
  the adjacent real figure — the invisibility failure it exists to prevent. Rewritten as a
  quote/comment-aware structural scan (blank literals → walk code view → read values at
  original offsets). All ten reviewer counterexamples plus nested-template cases now ship as
  `tests/adversarial/figure-refs-parser.test.mjs` (9 pass); the parser stays regex-equivalent
  to the old singular matcher across all 57 section files (0 differences, 0 throws) and still
  finds exactly the five S01 references (three anchored).
- **T-6 (pass):** the Git story was re-executed in isolated repos (commit without remote →
  `ls-remote` empty; push subset → peer lacks c3; clone copies full history). The anchor test
  was falsified externally: index move, paragraph insertion and a one-word quote mutation each
  turn it red with the named diagnostics.
- **T-7 (noted):** duplicate `key={f.id}` requires two figures with the same id in one segment —
  unreachable while ids are unique registry keys; the collision guard stays at the authoring
  gate. Alt-announcement duplication (aria-label + sr-only) is the pre-existing shell pattern,
  inherited not introduced.

### Red-team round 1 — outcome

Independent technical reviewer verdict *needs-changes*; every blocking item was reproduced,
fixed, and re-verified in this same branch (`tsc` 0, schema gate 9/9, parser gate 9/9, anchor
gate 6/6, scoped render probe clean 6 views × 3 figures).

### Red-team round 1c — visual/UX/accessibility reviewer (headless Chromium + real Chrome)

- **U-1 (MUST, fixed):** case A's `← prueba` label overran its box border by 3.8 user units
  (getBBox: text right 549.8 vs box edge 546) at all four viewport×theme combinations —
  inside the canvas, so the render probe's clipping check could not see it; only measuring
  text against painted rects can. Re-anchored (`anchor="end"` at x=534). Re-measured live in
  the user's real Chrome: label right edge 534.0, zero text/box overflow candidates.
- **U-2 (SHOULD, accepted, documented):** the opening block is now 62% figure height
  (2606→6057px; ~7.6 phone viewports). Every panel earns its place individually (each draws
  a distinct misconception, no decoration); the aggregate pacing risk is recorded here and
  becomes a watch-item for the novice usability round proposed in §12 — with three figures
  in the first block, the pilot transfer study must check that connective prose is not skimmed.
- **U-3 (SHOULD, deferred with reason):** at 320px the horizontal-scroll figures give no visual
  hint that content continues, and case A now places meaningful text at the right edge.
  This is pre-existing shell behavior affecting all 94+ figures; fixing it belongs in a shared
  change (`mask-image` affordance on the `overflow-x-auto` frame) scheduled as its own
  progressive PR with its own tests — patching only S01 here would split the family visually.
- **U-4 (NICE, fixed):** case B docstring claimed “sin cromo de sistema operativo” while the
  window bar draws three generic dots; comment now says plainly what is drawn (generic window
  chrome, deliberately not an OS-specific one).
- **U-5 (NICE, pre-existing, untouched):** the two `/deployment.json` 404 console entries on
  `#setup` predate this change and are not figure-related.
- Passing checks captured by the reviewer: anchor placement (figure immediately below each
  quotation, all combos), phone type floor 11.5px, arrows/markers drawn, dashed “antes” c3
  matches its alt line by line, sr-only alt verbatim (`aria-label` + `<title>` + `<p class=sr-only>`),
  zero focusables added inside figures, arrow-key tab navigation intact, worst measured
  contrast 6.44:1 light / 8.06:1 dark — all ≥ AA.

### Red-team round 1d — integration/reliability/drift reviewer: **APPROVE**

- No regressions found; the shared `proseSegments` seam is provably inert for the other 51
  sections (20/20 screenshot-suite tests incl. the all-blocks prose-equality check; 32/32
  progress-preservation; 17/17 lesson-navigation).
- Persistence contracts verified from code: theory-checkpoint keys derive from `subtopicId`,
  never block position; section completion/bookmarks/quiz untouched.
- Every drift attack turned a gate red (insert, swap, id-rename, extra colliding anchor,
  out-of-range). Honest limit recorded: a drifted-but-in-range anchor renders silently in
  production — the quotation pin is a test-time gate, so CI must keep running
  `s01-inline-figures.test.ts` (it does; it lives in `tests/adversarial/`).
- **I-3 (SHOULD, fixed in this PR):** `FigureFrame`’s comment promised “the caption still
  teaches” for an unknown id while the code returned `null`, blanking caption + sr-only too.
  Fixed to render the shell with the caption; a new test models both behaviors
  (`tests/adversarial/figure-frame-unknown-id.test.ts`: passes on the shell-with-caption
  frame, and its defect model — the `return null` output — fails the same assertions).
- **I-9 (NICE, decided):** the committed `course-state/figure_render_report.json` predated
  the whole S01 figure family (Aug-25, 11 figures). The full probe re-run here verified the
  final tree — all 5 S01 figures clean, but the wider course has two **pre-existing** AA
  contrast defects (S17-wide-long, S32-leakage). The 11k-line report regeneration therefore
  ships with a focused accessibility PR, not as a side effect of this pilot; both defects are
  filed with measurements in `audit/fixer/OPEN_QUESTIONS.md` (2026-12-04).

## Evidence the drawn claims are true

`audit/beginner-comprehension/s01-runtime-probe-output.txt` (PR #216, branch
`codex/pyarcana-beginner-curriculum-audit`): the missing-package error string,
the repair, the same-commit cross-machine check, and “Local commit exists
before remote ref” are observed outputs, run at commit `62adada` with Python
3.12.16 and requests 2.32.3. Windows, macOS and live-github.com legs remain
open (recorded as such, not asserted).

## Verification run

- `node scripts/figure_render_probe.mjs --sections S01` (final tree): clean — the three new
  figures measured present, 0 clipped, 0 overlaps, 0 low-contrast, at light+dark ×
  desktop(1440)/mobile(390)/stress(320); smallest painted text 11.5px on phone (the documented
  floor).
- Red-team round 1 (independent reviewer thread, pedagogical): **needs-changes**, 12 findings.
  Two MUSTs accepted and fixed: case A originally drew “pip escribió en el Python global” as the
  cause — a sequence its own commands cannot produce (`python -m pip` and the later `python -c`
  name the same interpreter), and not what the probe ran; rebuilt to the probe transcript
  (created+activated environment, test before install, repair = install the list inside).
  Case B implied “create .venv is enough”: now shows `source .venv/bin/activate` in order.
  Accepted SHOULDs: `hello.py` naming unified with the lesson; no copy-pasteable `$ git push`
  in labels; the first commit dot is labelled as a commit; the clone band de-chained from the
  PR row; caption B no longer claims the shell is not inside the window; backticks out of SVG
  text; alt openings avoid the house term “transcripción”. Recorded in
  `audit/fixer/LEDGER_NOTES.md` (failure class: a visual asserting a causal chain the author
  never ran).
- First probe pass earlier *caught two real defects*: an occlusion of commit labels by caption
  rows in figure C, and the module-scope `FIG.microSize` import-order crash; both fixed, then
  re-measured clean. The full-course probe re-run covers the shared
  `proseSegments`/`SectionView` change across all 52 sections.
- `tests/adversarial/s01-inline-figures.test.ts`: anchor↔quotation pinning,
  drift model (inserted paragraph turns it red), out-of-range reported (never
  dropped), collision detection, segment placement, exact quotations.
- Known limitation: no human learner data yet; the transfer-study design lives
  in the campaign checkpoint (PR #216) and remains the gate for claiming
  learning gains.
