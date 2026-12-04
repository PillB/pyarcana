/**
 * One parser for every figure reference a section file contains.
 *
 * Figures reach a section two ways: the block-level `figure: { id … }` slot, and
 * paragraph-anchored `figures: [ { id, after … } ]` arrays. The registry test,
 * the render probe and the anchor guard all need the same list; a hand-kept
 * regex per consumer is how a figure can be attached in content and invisible to
 * the gate (the schema test's own history: six finished figures sat unrendered
 * because nothing walked the sections).
 *
 * The walk is structural, not regex-over-raw-source. A prose sentence that
 * quotes `figures: [` — a lesson explaining the field itself is a real scenario —
 * made a raw scan invent a phantom entry, and a `[` inside a comment made it
 * throw and take every consumer down with it. So literals and comments are
 * blanked first (offset-preserving), the structure is found in the code view,
 * and only then are the id/after values read back from the original offsets.
 */

/**
 * src with comments and string-literal interiors replaced by spaces.
 * Newlines, quotes and brackets stay so code structure keeps its shape and
 * every offset still addresses the original. Template expressions `${ … }` are
 * followed as code; their surrounding text is blanked.
 */
function blankLiterals(src) {
  const out = src.split('')
  /** Stack of scanning states; `code` sits at the bottom. `expr` counts braces. */
  let stack = [{ s: 'code' }]
  const top = () => stack[stack.length - 1]
  const blank = (i) => { if (i !== undefined && out[i] !== '\n' && out[i] !== '\r') out[i] = ' ' }
  for (let i = 0; i < src.length; i++) {
    const c = src[i]
    const n = src[i + 1]
    const st = top().s
    if (st === 'code' || st === 'expr') {
      if (c === '/' && n === '/') { stack.push({ s: 'line' }); blank(i); blank(i + 1); i++ }
      else if (c === '/' && n === '*') { stack.push({ s: 'block' }); blank(i); blank(i + 1); i++ }
      else if (c === "'") stack.push({ s: 'sq' })
      else if (c === '"') stack.push({ s: 'dq' })
      else if (c === '`') stack.push({ s: 'tpl' })
      else if (c === '{' && st === 'expr') top().d++
      else if (c === '}' && st === 'expr') {
        if (top().d > 0) top().d--
        else stack.pop()
      }
    } else if (st === 'line') {
      if (c === '\n') stack.pop(); else blank(i)
    } else if (st === 'block') {
      if (c === '*' && n === '/') { stack.pop(); blank(i); blank(i + 1); i++ } else blank(i)
    } else if (st === 'sq' || st === 'dq') {
      blank(i)
      const closer = st === 'sq' ? "'" : '"'
      if (c === '\\') { blank(i + 1); i++ } else if (c === closer) stack.pop()
    } else {
      // template text: blank it, but enter ${ … } as code again
      if (c === '\\') { blank(i + 1); i++; blank(i) } else if (c === '`') stack.pop()
      else if (c === '$' && n === '{') { stack.push({ s: 'expr', d: 0 }); blank(i); blank(i + 1); i++ }
      else blank(i)
    }
  }
  if (stack.length > 1 || top().s !== 'code') throw new Error(`unterminated literal or comment (states left: ${stack.map((f) => f.s).join(',')})`)
  return out.join('')
}

/** Index just past the bracket that closes the one at `open` in a code-only view. */
function matchBracket(code, open) {
  let depth = 0
  for (let i = open; i < code.length; i++) {
    if (code[i] === '[') depth++
    else if (code[i] === ']' && --depth === 0) return i + 1
  }
  return -1
}

/** [start, endExclusive) of every top-level `{ … }` object inside code[from, to). */
function objectSpans(code, from, to) {
  const spans = []
  let depth = 0
  let start = -1
  for (let i = from; i < to; i++) {
    if (code[i] === '{') { if (depth === 0) start = i; depth++ } else if (code[i] === '}') {
      depth--
      if (depth === 0) spans.push([start, i + 1])
    }
  }
  return spans
}

/** id (required) and after (optional) from one figure entry's real source text. */
function readEntry(srcText) {
  const id = srcText.match(/\bid:\s*["']([^"']+)["']/)
  const after = srcText.match(/\bafter:\s*(\d+)/)
  return id ? { id: id[1], after: after ? Number(after[1]) : null } : null
}

/**
 * Every figure id a section file attaches, with its anchor.
 * `after` is null for the block-level slot (it renders after all prose).
 * Mentions inside strings or comments return nothing; unbalanced real code
 * throws loudly rather than resolving to a partial list.
 */
export function figureRefs(src) {
  const code = blankLiterals(src)
  const refs = []
  for (const m of code.matchAll(/(?<![A-Za-z_$.])figure:\s*\{/g)) {
    const open = code.indexOf('{', m.index)
    let depth = 0
    let end = -1
    for (let i = open; i < code.length; i++) {
      if (code[i] === '{') depth++
      else if (code[i] === '}' && --depth === 0) { end = i + 1; break }
    }
    if (end === -1) throw new Error(`unbalanced figure: { near offset ${m.index}`)
    const entry = readEntry(src.slice(open, end))
    if (!entry) throw new Error(`figure: { with no id near offset ${m.index}`)
    refs.push(entry)
  }
  for (const m of code.matchAll(/(?<![A-Za-z_$.])figures:\s*\[/g)) {
    const open = code.indexOf('[', m.index)
    const end = matchBracket(code, open)
    if (end === -1) throw new Error(`unbalanced figures: [ near offset ${m.index}`)
    for (const [s, e] of objectSpans(code, open + 1, end - 1)) {
      const entry = readEntry(src.slice(s, e))
      // An object inside figures: that is not a figure entry is content this
      // parser must not silently drop; failing names the offset instead.
      if (!entry) throw new Error(`figures: entry without id at offset ${s}`)
      refs.push(entry)
    }
  }
  return refs
}
