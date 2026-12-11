# PyArcana — second-pass visual alternatives: design spec (binding for every batch)

## Goal
For each **slot** assigned to you (an existing course figure, or a theory block that has none yet),
design **three genuinely different instructional visualizations** (A, B, C) in Spanish, render them
as SVG on the course canvas, critique each as an expert would, and recommend one. Pablo (the course
owner) will pick from a browsable atlas. Audience: adults with **no programming experience and
possibly limited computer literacy** (Lima, Peru; neutral Latin-American Spanish, «tú»).

An alternative is NOT a restyle. A, B and C must use **three different representation formats** from
the menu below, each chosen because it fits the learning objective. If the existing figure is good,
option A may be an *improved* version of it — but say exactly what changed and why.

## Inputs
- Your slot file: `/tmp/work/slots/<batch>.json` — each slot has the block heading, every paragraph
  (verbatim), code excerpt, and for existing figures: id, caption, alt and a PNG of how it renders today
  (`existing_figure.current_png` — **open it with the Read tool and critique it**).
- Course source (read-only!): `/home/user/pyarcana` — lesson files in `src/lib/course/sections/`,
  figure components in `src/components/course/figures/`, editorial rules in
  `audit/fixer/writing_rules.md`, `docs/agents/lesson-writing.md`. Do NOT edit the repository.
- What the learner already knows = earlier sections + earlier blocks of the same section. Do not use a
  term in a figure that the course has not taught by that point; if you must, gloss it in the figure.

## Format menu (pick 3 different ones per slot)
| format key | what it is | use it when |
|---|---|---|
| `annotated-map` | one static spatial diagram with callouts/numbered markers | structure, "where things live", system boundaries |
| `stepper` | 3–6 learner-paced frames (`steps[]`), each frame a full SVG + 1–2 sentence text | sequence, state change, causality over time |
| `contrast` | side-by-side or before/after with the *causal* difference labelled | a misconception vs the correct model; wrong vs right with same input |
| `predict-reveal` | a `steps[]` of 2–3 frames: frame 1 poses a prediction question with the setup, later frames reveal and explain | when a learner's wrong prediction is the misconception (Predict-Observe-Explain) |
| `trace` | execution trace: code lines ↔ variable/state table ↔ real printed output | anything about what code does step by step |
| `analogy` | concrete physical analogy (puzzle/LEGO pieces, drawers, labelled boxes, recipe…) **with an explicit "dónde se rompe la analogía" label** | a new abstract concept with no prior anchor |
| `interface-schematic` | labelled drawing of an app/OS interface (terminal, VS Code, GitHub page) — must say «esquema, no captura» | the learner must find a control in a real UI |
| `decision-table` / `flow` | table or flowchart of rules/paths | branching rules, precedence, guard order |

## Canvas contract (the validator enforces all of this)
- Root: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 H">` — width **exactly 560**, H as needed
  (keep H ≤ 520 if possible; a stepper frame ≤ 360). It renders between 460 and 560 px wide.
- **Every `<text>` font-size ≥ 14** (renders ≥ 11 px on phones). Body labels 15, headings 15–16 bold.
  Use `font-family="var(--font-mono)"` for code/commands, otherwise omit font-family (inherits).
- Colours **only** via tokens: `var(--card)` (figure bg), `var(--muted)` (panel fill),
  `var(--border)`, `var(--foreground)`, `var(--muted-foreground)`, `var(--fig-1)` green/OK,
  `var(--fig-2)` amber/attention, `var(--fig-3)` orange-red/failure, `var(--fig-4)` teal/neutral-system,
  `var(--fig-5)` red-violet. No hex/rgb/named colours (dark mode would break). Text fill must be
  `--foreground`, `--muted-foreground` or `--fig-N`.
- **Never colour alone**: success = «✓» + word, failure = «✗» + word, attention = «!» + word.
- Pure SVG: no `<script>`, event handlers, `<foreignObject>`, `<image>`. Arrowheads via `<marker>` in
  `<defs>` with ids prefixed by your slot id (ids must be unique across the whole atlas).
- No overlapping labels, nothing clipped. Long Spanish strings: measure ~8.3 px per char at 15 px
  sans, ~9 px per char at 14 px mono. Break lines yourself (`<tspan>` or separate `<text>`).
- A stepper frame must make sense alone (essential info never only in animation; there is none).

## Truthfulness (non-negotiable)
- Every command, output, error message, version, path and code result shown must be **real**.
  Execute it (python3 3.13 and git are available in your shell; use a temp dir under /tmp/work/scratch/<slot>)
  and record it in `verification` (command + observed output). If something cannot be executed
  (e.g. Windows-only PowerShell output, GitHub web UI), mark it in `verification` as
  `"not executed — source: <official doc URL>"` and keep it schematic.
- Interface drawings are **schematics**, labelled «esquema, no captura»; never imitate a real
  screenshot pixel-for-pixel or invent controls that do not exist.
- Analogies must state where they break. E.g. puzzle pieces fitting ≠ guaranteed reproducibility
  (same names, different versions, OS, Python version).
- Preserve the course's meaning. Do not contradict the paragraph you anchor to; if you think the
  paragraph is wrong or too fast, say so in `text_findings` instead of silently "fixing" it in the figure.

## Pedagogy checklist (expert standard — Mayer's multimedia principles, cognitive load, POE)
- Coherence: nothing decorative. Signalling: numbered markers / bold for the 1–3 things that matter.
- Spatial contiguity: labels sit on the thing they name, not in a legend.
- Segmenting: if more than ~7 elements must be held at once → stepper.
- Pre-training: name the parts before showing the process.
- Show the **causal difference**, not just ✓ vs ✗.
- What does success look like on screen? How does failure show up? How do I recover? — include
  when the paragraph is about doing something.
- Windows / macOS / Linux: show the difference only when it matters to the learner's action
  (e.g. activation command); otherwise stay platform-neutral.

## Rubric (ordinal expert judgement 1–3, NOT a measurement; say so nowhere else)
`correctness` (technically exact, verified) · `novice_comprehension` (a first-timer gets the point
unaided) · `cognitive_load` (3 = low load) · `accessibility` (text equivalent, non-colour cues,
keyboard-free) · `mobile` (legible/usable at 460 px) · `maintenance` (3 = little drift risk when
versions/UI/text change).

## Output — one file per slot: `/tmp/work/out/<slot_id>.json`
```json
{
  "id": "<slot_id>", "kind": "existing|new", "section": "S01", "section_hash": "setup",
  "block_index": 0, "heading": "...", "subtopicId": "S01-T1-A or null",
  "anchor": { "paragraph_index": 1, "quote": "<verbatim first ~200 chars of the anchor paragraph>" },
  "why_here": "why this paragraph needs a visual (for new slots) / what the current figure gets wrong or right (existing)",
  "current_critique": ["for existing figures: concrete defects seen in the PNG, or null"],
  "objective": "what the learner can do/explain after seeing it",
  "misconception": "the specific wrong model it targets",
  "options": [
    { "key": "A", "name": "short Spanish name", "format": "<format key>",
      "svg": "<svg ...>...</svg>",                      // OR
      "steps": [ { "svg": "<svg ...>", "text": "Paso 1: ..." } ],
      "caption": "Spanish caption — carries the teaching point, does not restate the prose",
      "alt": "Spanish full text equivalent (≥ 60 chars) — everything a screen-reader user needs",
      "rationale": "why this format for this objective (cite principle)",
      "expert_objection": "the strongest reason an expert would reject this option",
      "mitigation": "what you did about it, or what remains open",
      "scores": { "correctness": 3, "novice_comprehension": 2, "cognitive_load": 2, "accessibility": 3, "mobile": 3, "maintenance": 2 },
      "verification": ["$ cmd → observed output", "..."] }
  ],
  "recommended": "A|B|C",
  "recommendation_reason": "why, against the rubric and the objection",
  "text_findings": ["optional: problems in the paragraph itself (too fast, undefined term, wrong claim) — quote it"]
}
```

## Done = validator PASS
`node /tmp/work/tools/validate.mjs /tmp/work/out/<slot_id>.json` must print PASS for every file you
wrote (it checks schema, tokens, 560 canvas, clipping, overlaps, ≥11 px at 460 px, light + dark).
Fix and re-run until PASS. Then also **look at one rendering of each option yourself**: run
`node /tmp/work/tools/preview.mjs /tmp/work/out/<slot_id>.json` (writes PNGs to
/tmp/work/preview/<slot_id>/) and open the PNGs with Read — fix anything ugly, cramped, ambiguous or
misleading that the validator can't see.

## Final reply (your whole answer, ≤ 250 words)
YAML list, one item per slot: `slot_id, recommended, formats [A,B,C], validator: PASS, verified_commands: n,
text_findings: n, open_risks: "..."`. Do not paste SVG into the reply.

## Lessons from round 1's independent red team (binding from round 2)
- `var(--fig-5)` is banned (renders like the failure red). `var(--fig-3)` = failure ONLY, always with ✗ + word.
  Neutral boxes, category/type chips, repair actions and correct `False` results never use fig-3 or fig-1/fig-2 as decoration.
- In predict-reveal frames the correct answer is marked ✓; never put ✗ next to the right answer.
- Before venv activation on macOS/Linux the command is `python3 …`; Windows `py …`; bare `python` only after activation.
- Do not state a rule more broadly than it is true (e.g. "`in` busca una ficha completa" is true for sets, false for strings).
- Check the course's later blocks before using a term; gloss it inside the figure if it is not taught yet.
- Use the course's own example values/code from the block wherever possible; if you add your own, say so in `verification`.
