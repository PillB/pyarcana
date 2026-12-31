/**
 * The words of a lesson string without its inline markdown, for places that take plain text:
 * an `aria-label`, a `title`, a search index.
 *
 * Learner-facing strings in the course data carry inline markdown (`código`, **negrita**).
 * Where the string becomes an element, `InlineText` renders it. Where it becomes an attribute
 * nothing renders it, and a screen reader spells out each backtick ("acento grave"). This keeps
 * the code text and drops only the delimiters: backtick pairs and `**bold**` pairs. Single
 * asterisks stay, because Python's `*args` and masked values such as `a***@x.pe` use them.
 */
export function plainInline(text: string): string {
  return text.replace(/`([^`]+)`/g, '$1').replace(/\*\*([^*\s][^*]*?)\*\*/g, '$1')
}
