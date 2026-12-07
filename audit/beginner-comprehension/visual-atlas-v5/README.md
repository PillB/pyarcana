# Visual atlas V5 — three alternatives per visualization, S01–S15

Second pass on the course's teaching figures, requested by the owner on 2026-12-07
(«Dale una segunda vuelta a las visualizaciones… 3 alternativas por visualización… un file donde vea
todas las opciones para cada sección/subsección/párrafo»). This folder is the reproducible source of
the browsable atlas; nothing in `src/` changes in this step. The owner picks per figure, then the
chosen variants are implemented as course figures with their own tests.

Base: branch `campaign/beginner-s01-visuals` (PR #220), so the three S01 case-study figures that PR
ships are the "current" baseline for case studies A/B/C.

## What is here

| path | what |
|---|---|
| `options/<id>.json` | 64 visualizations × 3 options (SVG or step frames), caption, alt, rationale, strongest expert objection, mitigation, 1–3 rubric, executed verification, recommendation |
| `current/<id>.webp` | how each of the 41 existing S01–S15 figures renders today (dev build of PR #220's branch, 900 px, light) |
| `inventory-s01-s15.json` | every theory block of S01–S15 (paragraphs verbatim, figures, screenshots) dumped from `COURSE_SECTIONS` |
| `SPEC.md`, `CASES.md` | the binding design brief and the owner's three S01 case-study proposals |
| `redteam/` | independent red-team findings on S01–S03 (42: 10 must, 21 should, 11 nit) and the fix log (42/42 fixed) |
| `text-findings.md` | 165 problems in the **lesson text** noticed while designing (not yet fixed in the lessons) |
| `tools/` | `validate.mjs` (per-option gate), `build_atlas.py` (HTML + anchor integrity), `atlas_check.mjs` (browser check), `preview.mjs` |

## Reproduce

```bash
export PW_CHROMIUM=/opt/pw-browsers/chromium   # only where Playwright's own browser is absent
D=audit/beginner-comprehension/visual-atlas-v5
node $D/tools/selftest.mjs                         # proves the gate fails on planted defects
node $D/tools/validate.mjs $D/options/*.json      # PASS — 286 renderings
python3 $D/tools/build_atlas.py                    # → /tmp/pyarcana-atlas-v5/index.html
node $D/tools/atlas_check.mjs                      # PASS at 320 / 390 / 1280 px
```

## Scope and coverage

- **41 redesigns** = every figure S01–S15 has today (incl. PR #220's three).
- **23 new** visualizations, all in S01–S03 (least prior knowledge): terminal and shell, interpreter
  check, paths/exit codes, stack components, OS quick map, venv problem, pip into the right Python,
  freeze, staging, diffs, recovery, VS Code + Ruff, `.gitignore`/secrets; S02 literals, `repr`,
  precedence, text→value; S03 comparisons, truthiness, ranges, decision tables, invariants.
- Formats used (192 options): annotated map 37, contrast 30, predict-reveal 30, trace 20, analogy 18,
  flow 17, decision table 16, stepper 15, interface schematic 9.

**Not covered (stated, not absorbed):** subtopics of S04–S15 that have no figure today got no new
proposal in this pass; the 120-subtopic ≥1-visual target is therefore still open for S04–S15. No new
authentic screenshots were made (D4/D23 unchanged); interface drawings are labelled «esquema, no captura».

## Gates and what each one proves

| gate | defect it catches | proven able to fail |
|---|---|---|
| `validate.mjs` | text < 11 px at 460 px, clipped or overlapping labels, hard-coded colours (dark mode), unknown tokens, scripts/images in SVG, non-560 canvas, missing alt/objection/scores, <3 distinct formats | fixtures with a 9 px label, a hex colour, an off-canvas label and two overlapping labels → 21 findings, exit 1; an overlap-only fixture → exit 1 |
| `build_atlas.py` integrity | an option anchored to the wrong paragraph, or lesson text that drifted after the options were made | moving `S02-new-b3` to paragraph 0 → `FAIL atlas integrity … quote not found verbatim`, exit 1 |
| `atlas_check.mjs` | duplicate SVG ids / dangling `url(#…)` (arrowheads vanish when the first copy is in a hidden step), page overflow at 320 px, stepper/filter/search/export broken, console errors | first run failed on 10 duplicate marker ids and 106 px overflow at 320 px; fixed by per-rendering id scoping and `minmax(0,1fr)` |

## Evidence levels (honest)

- **Executed:** every command, output, error, version shown in an option was run (Python 3.12/3.13,
  venv, pip, git 2.43, ruff, numpy 2.2.6, pandas 3.0.5, SQLite) and is recorded in `verification`.
  Windows output, OS shortcuts, VS Code and GitHub web UI were **not executed**; they cite official docs.
- **Expert judgement, not measurement:** the 1–3 rubric and the recommendations. 48 of 64
  recommendations are option A — designers tended to put their favourite first; treat A-bias as a
  known limitation, not evidence.
- **Independent review:** S01–S03 only (fresh reviewer, four rounds: technical, pedagogy, visual/a11y,
  Spanish). S04–S15 options were self-checked by their designers plus the automatic gates only.
- **No learner data.** Nothing here shows that an option teaches better. The atlas ends with the
  exploratory protocol (6–8 novices per key S01 figure, counterbalanced, task completion + transfer +
  7-day retention).

## Notable findings beyond the figures

- Several current figures sit in the wrong block or contradict their own lesson (e.g. `S02-truthiness`
  in the identity/copies block; `S04-loop-invariant` repeats the denominator bars; `S12-retry-or-not`
  retries every 5xx against the N1 policy; `S13-blocking` keys; `S14-nan-propagation` caption 2.0 vs
  the code's `inf`; `S09-failfast` alt describes 5 stages, image shows 4). Details in each option file's
  `current_critique`.
- Palette: `--fig-3` (failure) and `--fig-5` render as nearly the same brick red (20° hue apart at equal
  lightness/chroma). The options no longer use `--fig-5`; existing course figures still do.
- Dev-server observation (unconfirmed, not reproduced deterministically): a fresh visit to `#setup`
  sometimes renders the landing page instead of S01.

## Tooling hygiene

`npm run lint` covers `audit/`, so the tools are ESM without `require()` and every function is under the
cyclomatic ceiling of 15 (`npx eslint --rule '{"complexity":["error",15]}'` on `tools/*.mjs`: clean).
The tools are not wired into CI: they need Playwright and a browser, and they guard an evidence
artifact rather than the shipped course. When chosen variants become course figures, the existing
`figure_render_probe.mjs` and figure tests take over.
