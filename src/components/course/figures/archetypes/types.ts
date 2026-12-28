/**
 * Figure archetypes: the shapes the curriculum actually needs, drawn once.
 *
 * Fifteen bespoke figures averaged ~110 lines each. Seventy-seven more of those
 * is roughly 8,500 lines of one-off SVG, and it reproduces the risk the first
 * figure plan named out loud: diagrams drawn separately look like diagrams
 * drawn separately. So a figure stops being a component and becomes a typed
 * entry against one of a small number of parameterised shapes.
 *
 * Every archetype paints with FIG tokens from ../../Figure, so type scale,
 * stroke weight, palette and canvas width cannot drift between figures.
 */

/** One labelled stage in a pipeline. */
export interface FlowStage {
  label: string
  /** Second line, smaller — what the stage guarantees or emits. */
  sub?: string
  /** Chart token index 1-5; omit for the neutral fill. */
  tint?: 1 | 2 | 3 | 4 | 5
}

export interface FlowData {
  kind: 'flow'
  /** Sentence above the diagram. Carries the teaching point. */
  headline: string
  stages: FlowStage[]
  /**
   * Index of the stage after which a trust or time boundary is drawn, with its
   * label. This is the part prose serialises badly and the figure shows at once.
   */
  boundaryAfter?: number
  boundaryLabel?: string
  /** Shown under the last stage when the walk-through finishes. */
  outcome?: string
}

/** One branch of a guard-clause funnel. */
export interface DecisionBranch {
  /** The condition, as the learner would read it in code. */
  test: string
  /** Where it lands. */
  result: string
  tint: 1 | 2 | 3 | 4 | 5
}

export interface DecisionData {
  kind: 'decision'
  headline: string
  input: string
  branches: DecisionBranch[]
  /** Reminder under the funnel — usually why order matters. */
  note?: string
}

/** A marker on the single time axis. */
export interface TimelineEvent {
  at: number
  label: string
  sub?: string
  tint: 1 | 2 | 3 | 4 | 5
}

export interface TimelineData {
  kind: 'timeline'
  headline: string
  /** Axis domain. */
  from: number
  to: number
  axisLabel: string
  events: TimelineEvent[]
  /** A vertical line the events are judged against. */
  boundaryAt?: number
  boundaryLabel?: string
  /** Shaded tolerance to the left of the boundary. */
  graceWidth?: number
  graceLabel?: string
  note?: string
}

export interface StackLayer {
  label: string
  sub?: string
  tint?: 1 | 2 | 3 | 4 | 5
}

export interface StackData {
  kind: 'stack'
  headline: string
  /** Bottom-first, the way the thing is actually built. */
  layers: StackLayer[]
  /** Which layers change often — drawn dashed. */
  volatileFrom?: number
  note?: string
}

export interface BarRow {
  label: string
  value: number
  tint: 1 | 2 | 3 | 4 | 5
  /** Printed at the end of the bar instead of the raw number. */
  display?: string
}

export interface BarsData {
  kind: 'bars'
  headline: string
  bars: BarRow[]
  /** Domain maximum; bars are drawn as a fraction of it. */
  max: number
  note?: string
}

export interface TableShapeData {
  kind: 'table'
  headline: string
  left: { title: string; head: string[]; rows: string[][]; tint: 1 | 2 | 3 | 4 | 5 }
  right: { title: string; head: string[]; rows: string[][]; tint: 1 | 2 | 3 | 4 | 5 }
  /** Verb on the arrow between them, each direction. */
  forward: string
  backward?: string
  note?: string
}

export interface SetData {
  kind: 'set'
  headline: string
  universeLabel: string
  regions: { label: string; sub?: string; tint: 1 | 2 | 3 | 4 | 5 }[]
  note?: string
}

/** A node in a graph figure. Positions are computed, never authored. */
export interface GraphNode {
  id: string
  label: string
  sub?: string
  tint: 1 | 2 | 3 | 4 | 5
  /** Column in the wide layout; the stacked layout ignores it. */
  col: number
  row: number
}

export interface GraphEdge {
  from: string
  to: string
  label?: string
  /** Dashed edges read as derived or inferred rather than recorded. */
  derived?: boolean
}

export interface GraphData {
  kind: 'graph'
  headline: string
  nodes: GraphNode[]
  edges: GraphEdge[]
  note?: string
}

/** A value on a number line. Equal values stack, the way a dot plot draws them. */
export interface NumberLinePoint {
  at: number
  /** Printed over the dot instead of the raw number. */
  display?: string
  tint?: 1 | 2 | 3 | 4 | 5
}

export interface NumberLineData {
  kind: 'numberline'
  headline: string
  /**
   * Axis domain. A point outside it is drawn past a break in the axis with its real
   * number, not squeezed onto the scale: 5000 beside 10-13 would flatten every other dot.
   */
  from: number
  to: number
  axisLabel: string
  points: NumberLinePoint[]
  /** A span over the axis — for quartiles, the middle half from Q1 to Q3. */
  band?: { from: number; to: number; label: string; fromLabel?: string; toLabel?: string; tint?: 1 | 2 | 3 | 4 | 5 }
  /**
   * Lines the points are judged against. A point beyond the outermost pair is ringed.
   * A lone fence must say which side is out: see `outsideFences`.
   */
  fences?: { at: number; label: string; side?: 'lower' | 'upper' }[]
  note?: string
}

/**
 * Is this value outside the fences?
 *
 * With two or more fences the answer is "beyond the outermost pair". With ONE, taking the
 * min and the max of a single number collapses them, and `at < lo || at > hi` is then true
 * of every value that is not exactly on the fence — a one-fence figure came back with all
 * six of its points ringed. A lone fence therefore has to declare its side, and without one
 * nothing is marked: an unringed figure is a figure missing an annotation, while a fully
 * ringed one asserts something false.
 */
export function outsideFences(at: number, fences?: { at: number; side?: 'lower' | 'upper' }[]): boolean {
  if (!fences || fences.length === 0) return false
  if (fences.length === 1) {
    const [f] = fences
    if (f.side === 'lower') return at < f.at
    if (f.side === 'upper') return at > f.at
    return false
  }
  return at < Math.min(...fences.map((f) => f.at)) || at > Math.max(...fences.map((f) => f.at))
}

/** What one group plays in one fold. `skip` is data the fold does not use (a later window). */
export type FoldRole = 'train' | 'valid' | 'skip'

export interface FoldsData {
  kind: 'folds'
  headline: string
  /** Column labels: the groups (entities, or time windows) the data is split by. */
  groups: string[]
  /** One row per fold, one role per group, in `groups` order. */
  rows: { label: string; roles: FoldRole[]; score?: string }[]
  /** Heading over the score column, when rows carry scores. */
  scoreLabel?: string
  /** Under the grid, e.g. the mean and spread of the scores. */
  summary?: string
  note?: string
}

export type FigureData =
  | FoldsData
  | FlowData
  | DecisionData
  | TimelineData
  | StackData
  | BarsData
  | TableShapeData
  | SetData
  | GraphData
  | NumberLineData

/**
 * Contrast-safe roles, because the chart palette is not a text palette.
 *
 * Measured in the browser against the page background:
 *
 *              light    dark
 *   --border    1.24     18.53      unusable as a diagram outline in light
 *   --chart-2   1.85     10.77      unusable as label text in light
 *   --chart-5   2.21      7.84      unusable as label text in light
 *   --chart-4   3.28      5.29      fine for a shape, fails 4.5 for text
 *   --muted-fg  7.85      9.44      safe everywhere
 *   --fg       13.92     15.85      safe everywhere
 *
 * The chart tokens are tuned for filled areas, where a large block of colour
 * carries the signal. Used for 14px type or a 1.5px outline they vanish -- and
 * they vanish only in light mode, which is why reading the figures in dark
 * mode while building them hid it. 453 elements across 81 of the 92 figures
 * were below the WCAG floor.
 *
 * So archetypes address colour by ROLE. A tint may fill a shape; it may not be
 * the only thing carrying a word or an edge.
 */
export const INK = {
  /** Primary label text. */
  label: 'var(--foreground)',
  /** Secondary label text: captions, units, annotations. */
  muted: 'var(--muted-foreground)',
  /** The line that delineates a shape. Never --border: 1.24:1 in light. */
  outline: 'var(--muted-foreground)',
  /** A shape's fill when the tint itself is the information.
   *  Measured, not guessed, because every earlier value was guessed and every
   *  one of them was short. Composited over the light page background:
   *
   *    0.16-0.28  1.1-1.3:1   the original range -- in the code, not on screen
   *    0.35       1.36-1.85
   *    0.55       2.48-2.76   still under the 3:1 floor for a graphic
   *    0.70       3.2-3.6     clears it on all five hues, with headroom
   *
   *  --foreground labels stay above 4.5:1 on top of the darkest of these. */
  tintFillOpacity: 0.7,
} as const

/** Chart tokens, indexed so data files never name a colour. */
export const TINT = ['var(--muted-foreground)', 'var(--fig-1)', 'var(--fig-2)', 'var(--fig-3)', 'var(--fig-4)', 'var(--fig-5)'] as const

export function tintOf(i?: number): string {
  return TINT[i ?? 0] ?? TINT[0]
}

/**
 * Break a sentence into lines that fit the canvas.
 *
 * The first archetype figure clipped its closing line at every viewport: the
 * text was 84 characters, anchored left, and ran past the 560 canvas. That is
 * not a one-off — it is what happens to every free-text field once figures are
 * authored as data by someone who cannot see the box. So the archetypes wrap
 * instead of trusting the author to count.
 *
 * The 7.2px-per-character estimate is deliberately pessimistic for the 14px
 * label size; being wrong in this direction wastes a few pixels, being wrong in
 * the other direction clips a word.
 */
export function wrapLines(text: string, maxWidthPx: number, charPx = 7.2, mono = false): string[] {
  const lines: string[] = []
  let line = ''
  for (const w of text.split(/\s+/).flatMap((t) => splitLongToken(t, maxWidthPx, charPx, mono))) {
    const candidate = line ? `${line} ${w}` : w
    if (textWidth(candidate, charPx, mono) > maxWidthPx && line) {
      lines.push(line)
      line = w
    } else {
      line = candidate
    }
  }
  if (line) lines.push(line)
  return lines
}

/**
 * Estimated rendered width of a label. Capitals, digits and underscores are wider than the
 * lowercase average: measured in the browser at 14px, 'RUN_AGENT_BASELINE' takes 8.9px a
 * character and 'falta medir a uno' 6.6px. Counting every character at one rate wrapped
 * decision results like 'COLLECT_MORE_SHADOW_EVIDENCE' one line too late, and they were clipped.
 */
export function textWidth(text: string, charPx = 7.2, mono = false): number {
  // A monospace font gives every character the same advance (0.6em for JetBrains Mono).
  if (mono) return [...text].length * charPx
  let w = 0
  for (const ch of text) w += /[A-Z0-9_%#@MW]/.test(ch) ? charPx * 1.25 : charPx
  return w
}

/**
 * A single word wider than the line, such as an identifier, is split after an underscore,
 * slash or dot so it can wrap; a word without those is left whole.
 */
export function splitLongToken(token: string, maxWidthPx: number, charPx = 7.2, mono = false): string[] {
  if (textWidth(token, charPx, mono) <= maxWidthPx) return [token]
  const parts = token.split(/(?<=[_/.])/)
  const out: string[] = []
  let cur = ''
  for (const part of parts) {
    if (cur && textWidth(cur + part, charPx, mono) > maxWidthPx) {
      out.push(cur)
      cur = part
    } else {
      cur += part
    }
  }
  if (cur) out.push(cur)
  return out
}

/** The advance of the mono font (JetBrains Mono, 0.6em) at the 14px label size. */
export const MONO_PX = 14 * 0.6

/** Mono wrap of a label inside a column. */
export function wrapMono(text: string, width: number): string[] {
  return wrapLines(text, width, MONO_PX, true)
}

/**
 * A decision figure's input box: at least 90px, and wide enough for its longest word, because
 * a word with no break point cannot wrap ('construcción' S11 and 'herramienta' S49 measure
 * 101 and 92px in the mono font).
 */
export function decisionInputWidth(input: string): number {
  // A short input stays on one line when the box can grow a little: 'canary 5 %' wrapped as
  // 'canary 5' / '%' in a 90px box.
  const oneLine = Math.ceil([...input].length * MONO_PX) + 14
  if (oneLine <= 120) return Math.max(90, oneLine)
  const longest = Math.max(...input.split(/\s+/).map((w) => [...w].length))
  return Math.max(90, Math.ceil(longest * MONO_PX) + 14)
}
