/**
 * Atlas V5 figures in the lessons: the owner chose «the recommended visualizations» (11 Dec 2026).
 *
 * A figure the lesson already had (`kind: existing`) keeps its place and its id; FigureFrame
 * draws the atlas version instead of the old drawing. A new figure (`kind: new`) is added to
 * its block's `figures`, after the paragraph the atlas anchored it to. The lesson files are not
 * edited: the placement lives in one generated table, and a figure whose paragraph no longer
 * starts with the recorded words is left out rather than shown next to the wrong text
 * (atlas-figures.test.ts fails the build when that happens).
 */
import type { AnchoredFigure, TheoryBlock } from '@/lib/types'
import { ATLAS_PLACEMENTS } from '@/components/course/figures/atlas/placements'
import type { AtlasPlacement } from '@/components/course/figures/atlas/types'

const BY_ID = new Map(ATLAS_PLACEMENTS.map((p) => [p.id, p]))

export function atlasPlacement(id: string): AtlasPlacement | undefined {
  return BY_ID.get(id)
}

/** Whether a placement's paragraph still starts the way it did when the figure was drawn. */
export function anchorHolds(p: AtlasPlacement, theory: readonly TheoryBlock[]): boolean {
  const para = theory[p.block]?.paragraphs[p.after]
  return typeof para === 'string' && para.includes(p.quote)
}

function blockFigureIds(block: TheoryBlock): Set<string> {
  return new Set([block.figure?.id, ...(block.figures ?? []).map((f) => f.id)].filter(Boolean) as string[])
}

/** The section's theory with its new atlas figures anchored in. Returns the same array when none apply. */
export function withAtlasFigures(sectionId: string, theory: readonly TheoryBlock[]): readonly TheoryBlock[] {
  const fresh = ATLAS_PLACEMENTS.filter((p) => p.kind === 'new' && p.sectionId === sectionId && anchorHolds(p, theory))
  if (fresh.length === 0) return theory
  const out = theory.slice()
  for (const p of fresh) {
    const block = out[p.block]
    if (blockFigureIds(block).has(p.id)) continue
    const figure: AnchoredFigure = { id: p.id, caption: p.caption, alt: p.alt, after: p.after }
    out[p.block] = { ...block, figures: [...(block.figures ?? []), figure] }
  }
  return out
}
