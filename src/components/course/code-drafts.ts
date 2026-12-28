/**
 * The code a learner has typed in an exercise's own editor, kept while the page is open. The section
 * tabs unmount their contents, so without this, looking something up in «Teoría» and coming back
 * threw the draft away (Codex review of PR 255). Memory only: nothing is stored on the device.
 */
const drafts = new Map<string, string>()

export function readDraft(key: string | undefined): string | undefined {
  return key === undefined ? undefined : drafts.get(key)
}

/** A draft equal to the starter is no draft, so «Reiniciar» also forgets it. */
export function writeDraft(key: string | undefined, code: string, starter: string): void {
  if (key === undefined) return
  if (code === starter) drafts.delete(key)
  else drafts.set(key, code)
}
