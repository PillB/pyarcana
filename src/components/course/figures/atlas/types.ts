/** Where an atlas figure goes and what frames it. Generated rows: see placements.ts. */
export interface AtlasPlacement {
  id: string
  /** `existing` replaces the drawing of a figure the lesson already has; `new` adds one. */
  kind: 'existing' | 'new'
  section: string
  sectionId: string
  /** Index into `section.theory`. */
  block: number
  /** 0-based paragraph the figure follows. */
  after: number
  /** Start of that paragraph, so a moved or rewritten paragraph fails the placement test. */
  quote: string
  format: string
  /** `screen`: drawn inside a computer window. `file`: drawn on a document sheet. */
  frame: 'screen' | 'file'
  /** Shown in the frame's title bar. These three are the words the owner approved with the drawing. */
  title: string
  caption: string
  alt: string
  /** Steps of a stepped figure, parts of a split drawing, or 1 for a drawing shown whole. */
  count: number
  /** Height of the drawing on the 560-wide canvas, so the space is held while it loads. */
  height: number
}

export type AtlasDrawing =
  | { kind: 'steps'; steps: { viewBox: string; svg: string; text: string }[] }
  | { kind: 'parts'; viewBox: string; base: string; parts: string[] }
  | { kind: 'whole'; viewBox: string; svg: string }
