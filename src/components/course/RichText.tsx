'use client'

import { useMemo, useSyncExternalStore } from 'react'
import { CodeBlock } from './CodeBlock'
import { Callout } from './Callout'
import { CodePlayground } from './CodePlayground'
import { InlineAnnotated } from './InlineAnnotated'
import type { TheoryBlock as TheoryBlockType, Callout as CalloutType, CodeExample } from '@/lib/types'
import { GLOSSARY_TERMS, termsAvailableAt, aliasIsAcronym, type GlossaryTerm } from '@/lib/glossary'
import { SITE_BASE_PATH } from '@/lib/runtime-mode'
import {
  REGIONAL_TERMS,
  annotateRegional,
  explain,
  getRegionServerSnapshot,
  getRegionSnapshot,
  subscribeRegion,
  type RegionCode,
} from '@/lib/locale/regional-reference'

interface RichTextProps {
  content: string
  /** When set, only terms introduced in this or prior sections get hover hints */
  sectionId?: string
  /**
   * Prose of the same block already rendered above this one, when a block is split around a
   * screenshot. Its terms count as seen, so a hint is not repeated after the picture.
   */
  after?: string
}

/**
 * Renderiza texto enriquecido simple. Soporta:
 * - Párrafos / listas / code fences / bold / italic
 * - Auto-anotación de jerga del glosario (hover/focus definition)
 */
/**
 * Inline markdown for one-line fields — titles, options, requirements, taglines, captions.
 *
 * These fields were rendered as raw strings, so a crawl of the live site found learners
 * reading literal backticks and asterisks 721 times across all 52 sections: "(`venv`)",
 * "¿Por qué está prohibido hacer `git push --force` a `main`?". Same renderer as RichText's
 * inline pass (code, bold, italic, safe links), without block parsing or glossary hints.
 */
export function InlineText({ text }: { text: string }) {
  // Same inline-code styling as the prose sites above, break-words included: a long
  // identifier in a title or an option must wrap at 320px, not widen the page.
  return (
    <span className="[&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[0.92em] [&_code]:font-mono [&_code]:break-words">
      <InlineAnnotated html={renderInline(text)} />
    </span>
  )
}

/**
 * A course field that may hold inline markdown (a caption, an alt text, an explanation, a
 * glossary definition). With markup it renders as InlineText; without it the plain string is
 * returned, so the many fields that carry none keep their exact markup and test fixtures.
 */
export function InlineField({ text }: { text: string }) {
  return /[`*[]/.test(text) ? <InlineText text={text} /> : <>{text}</>
}

export function RichText({ content, sectionId, after }: RichTextProps) {
  const blocks = parseBlocks(content)
  const available = useMemo(() => {
    try {
      const t = termsAvailableAt(sectionId)
      return t.length ? t : GLOSSARY_TERMS
    } catch {
      return GLOSSARY_TERMS
    }
  }, [sectionId])
  // New Set every render so React Strict Mode double-mount cannot reuse a filled seen set
  const seen = new Set<string>()
  // Read as an external snapshot, not through an effect: the server renders
  // 'REST' and the client its own region, which React supports without a
  // hydration mismatch and without the cascading render an effect would cause.
  const region = useSyncExternalStore(
    subscribeRegion,
    getRegionSnapshot,
    getRegionServerSnapshot,
  )
  // Annotate plain markdown first (so **bold** does not hide terms), then render HTML
  const annotate = (text: string) =>
    annotateRegional(renderInline(annotateGlossaryTermsPlain(text, available, seen)), region, seen)
  // Fills `seen` from the prose above; the output is discarded. Recomputed each render, so it
  // stays as pure as the fresh set it fills.
  if (after) annotate(after)

  return (
    <div
      className="space-y-4 text-[15px] leading-relaxed text-foreground/90"
      data-glossary-terms={available.length}
      data-testid={content.includes('Diccionario del día') ? 'richtext-day1' : undefined}
    >
      {blocks.map((block, i) => {
        if (block.type === 'code') {
          const isRunnable =
            block.lang === 'python-runnable' ||
            block.lang === 'python-interactive' ||
            (block.lang === 'python' && block.title?.toLowerCase().includes('runnable'))
          if (isRunnable) {
            return (
              <CodePlayground
                key={i}
                initialCode={block.content}
                title={block.title || 'Editor interactivo'}
                expectedOutput={block.output}
              />
            )
          }
          return (
            <CodeBlock
              key={i}
              code={block.content}
              language={block.lang || 'python'}
              title={block.title}
              output={block.output}
            />
          )
        }
        if (block.type === 'callout') {
          return (
            <Callout key={i} type={block.calloutType} title={block.title && <InlineText text={block.title} />}>
              <InlineAnnotated html={annotate(block.content)} />
            </Callout>
          )
        }
        if (block.type === 'list') {
          return (
            <ul key={i} className="space-y-2 pl-1">
              {block.items!.map((item, j) => (
                <li key={j} className="flex gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/60" />
                  <span className="min-w-0 flex-1 [&_code]:rounded [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-[13px] [&_code]:font-mono [&_code]:break-words">
                    <InlineAnnotated html={annotate(item)} />
                  </span>
                </li>
              ))}
            </ul>
          )
        }
        if (block.type === 'olist') {
          return (
            <ol key={i} className="space-y-2 pl-1">
              {block.items!.map((item, j) => (
                <li key={j} className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                    {j + 1}
                  </span>
                  <span className="min-w-0 flex-1 pt-0.5 [&_code]:rounded [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-[13px] [&_code]:font-mono [&_code]:break-words">
                    <InlineAnnotated html={annotate(item)} />
                  </span>
                </li>
              ))}
            </ol>
          )
        }
        return (
          <p
            key={i}
            className="break-words [&_code]:rounded [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-[13px] [&_code]:font-mono [&_code]:break-words"
          >
            <InlineAnnotated html={annotate(block.content)} />
          </p>
        )
      })}
    </div>
  )
}

interface Block {
  type: 'paragraph' | 'code' | 'list' | 'olist' | 'callout'
  content: string
  lang?: string
  title?: string
  output?: string
  items?: string[]
  calloutType?: CalloutType['type']
  calloutTitle?: string
}

function parseBlocks(text: string): Block[] {
  const lines = text.split('\n')
  const blocks: Block[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]

    // Callout block :::: type | title \n content \n ::::
    if (line.startsWith('::::')) {
      const meta = line.slice(4).trim()
      const [type, title] = meta.split('|').map((s) => s.trim())
      const contentLines: string[] = []
      i++
      while (i < lines.length && !lines[i].startsWith('::::')) {
        contentLines.push(lines[i])
        i++
      }
      i++ // skip closing
      blocks.push({
        type: 'callout',
        content: contentLines.join('\n').trim(),
        calloutType: (type as CalloutType['type']) || 'info',
        calloutTitle: title || undefined,
      })
      continue
    }

    // Code fence
    if (line.trim().startsWith('```')) {
      const match = line.trim().match(/^```(\w+)?(?:\s+title=(.+))?/)
      const lang = match?.[1] || 'python'
      const title = match?.[2]
      const codeLines: string[] = []
      i++
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i])
        i++
      }
      i++ // skip closing
      // Check if next non-empty line starts with "Output:" for output block
      let output: string | undefined
      if (i < lines.length && lines[i].trim().toLowerCase().startsWith('output:')) {
        const outputLines: string[] = []
        const firstLine = lines[i].replace(/^output:\s*/i, '')
        if (firstLine) outputLines.push(firstLine)
        i++
        while (i < lines.length && lines[i].trim() !== '' && !lines[i].trim().startsWith('```') && !lines[i].startsWith('::::')) {
          outputLines.push(lines[i])
          i++
        }
        output = outputLines.join('\n')
      }
      blocks.push({
        type: 'code',
        content: codeLines.join('\n'),
        lang,
        title,
        output,
      })
      continue
    }

    // Empty line
    if (line.trim() === '') {
      i++
      continue
    }

    // Ordered list
    if (/^\d+\.\s/.test(line.trim())) {
      const items: string[] = []
      while (i < lines.length && /^\d+\.\s/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''))
        i++
      }
      blocks.push({ type: 'olist', content: '', items })
      continue
    }

    // Unordered list
    if (/^[-*]\s/.test(line.trim())) {
      const items: string[] = []
      while (i < lines.length && /^[-*]\s/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''))
        i++
      }
      blocks.push({ type: 'list', content: '', items })
      continue
    }

    // Paragraph (collect until empty line)
    const paraLines: string[] = [line]
    i++
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].startsWith('::::') &&
      !/^\d+\.\s/.test(lines[i].trim()) &&
      !/^[-*]\s/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i])
      i++
    }
    blocks.push({ type: 'paragraph', content: paraLines.join('\n') })
  }

  return blocks
}

const SENTINEL = String.fromCharCode(2)

/**
 * Regional tokens get an <abbr>, and nothing else.
 *
 * The constraint that shapes this: the rendered text must stay byte-identical.
 * `code_rendering.spec.ts` compares what the page shows against the lesson
 * source, and 15 prose tests pin exact sentences. An <abbr> wrapper changes the
 * element tree and leaves textContent untouched, so the reader outside Peru
 * gets the explanation on hover and focus while every fidelity gate still sees
 * the same characters.
 *
 * Applied only inside prose. Code and output blocks render through CodeBlock,
 * which this function never touches -- a lesson that prints "PEN" must keep
 * printing exactly that, because the runtime audit executes it and compares.
 */

/**
 * CommonMark's flanking rule for a `*` delimiter pair at [at, at + length) of `text`.
 *
 * Without it, Python written in prose without backticks turned into emphasis: the S02 hint
 * «print(-3**2) y print((-3)**2)» rendered as «print(-3<strong>2) y print((-3)</strong>2)», and
 * the S09 hint «a***@ejemplo.pe tel=***1222» lost its masks to bold italics (daily live test,
 * 16 Dec 2026). The opening run must be left-flanking and the closing run right-flanking,
 * judged on the characters around the whole run of asterisks, as CommonMark 0.31 §6.2 defines.
 * This only ever rejects a pair the old regex accepted; it never creates one.
 */
function emphasisPair(text: string, at: number, length: number): boolean {
  const open = starRun(text, at)
  const close = starRun(text, at + length - 1)
  return isLeftFlanking(open.before, open.after) && isRightFlanking(close.before, close.after)
}

/**
 * Wraps each `pattern` match in `tag` where emphasisPair allows it. A rejected match is not
 * consumed: the scan resumes one character later, so its closing run can still open the next
 * pair («(2+****+2). **Éxito:**» keeps «Éxito:» bold).
 */
function applyEmphasis(text: string, pattern: RegExp, tag: 'strong' | 'em'): string {
  let out = ''
  let from = 0
  pattern.lastIndex = 0
  for (let m = pattern.exec(text); m; m = pattern.exec(text)) {
    if (!emphasisPair(text, m.index, m[0].length)) {
      pattern.lastIndex = m.index + 1
      continue
    }
    out += `${text.slice(from, m.index)}<${tag}>${m[1]}</${tag}>`
    from = m.index + m[0].length
  }
  return out + text.slice(from)
}

/** The characters just outside the run of `*` that contains position `i` ('' at either end). */
function starRun(text: string, i: number): { before: string; after: string } {
  let start = i
  let end = i
  while (start > 0 && text[start - 1] === '*') start--
  while (end < text.length - 1 && text[end + 1] === '*') end++
  return { before: text[start - 1] ?? '', after: text[end + 1] ?? '' }
}

const isSpace = (c: string) => c === '' || /\s/u.test(c)
const isPunct = (c: string) => /[\p{P}\p{S}]/u.test(c)

function isLeftFlanking(before: string, after: string): boolean {
  return !isSpace(after) && (!isPunct(after) || isSpace(before) || isPunct(before))
}

function isRightFlanking(before: string, after: string): boolean {
  return !isSpace(before) && (!isPunct(before) || isSpace(after) || isPunct(after))
}

function renderInline(text: string): string {
  // Protect term markers so bold/code regex do not split them
  const markers: string[] = []
  let out = text.replace(/⟦TERM:[^⟧]+⟧[\s\S]*?⟦\/TERM⟧/g, (m) => {
    const i = markers.length
    markers.push(m)
    return `\u0001${i}\u0001`
  })
  out = out
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
  // Inline code: stash the CONTENT, not just wrap it.
  //
  // Replacing straight to `<code>$1</code>` leaves the code text in the string,
  // so the bold and italic passes below still see the asterisks inside it.
  // `print(*args)` then donates its `*` to an emphasis pair and a real
  // `**bold**` nearby loses its partner, rendering a literal `**` on the page.
  // Observed live in S02 and S21.
  //
  // Same placeholder technique this function already uses for glossary terms.
  const codeSpans: string[] = []
  out = out.replace(/`([^`]+)`/g, (_m, inner: string) => {
    const i = codeSpans.length
    codeSpans.push(inner)
    return SENTINEL + i + SENTINEL
  })
  // bold, then italic, each only where its delimiters can open and close (see emphasisPair)
  out = applyEmphasis(out, /\*\*([^*]+)\*\*/g, 'strong')
  out = applyEmphasis(out, /\*([^*]+)\*/g, 'em')
  // restore code spans now that emphasis parsing is done
  out = out.replace(
    new RegExp(SENTINEL + '(\\d+)' + SENTINEL, 'g'),
    (_m, i: string) => `<code>${codeSpans[Number(i)]}</code>`,
  )
  // links [text](url) — basePath-aware: root-absolute URLs (e.g. "/security")
  // get the SITE_BASE_PATH prefix so they resolve correctly under /pyarcana on
  // GitHub Pages. External (http(s)://), protocol-relative (//), anchor (#),
  // mailto:, and other schemes are left untouched.
  //
  // Security: the URL is HTML-attribute-escaped (quotes) to prevent breaking
  // out of the href attribute, and a scheme allowlist rejects javascript:,
  // data:, vbscript: URLs that would execute script in the click context.
  //   [x](javascript:alert(1))      → link text rendered, href stripped
  //   [x](http://evil" onmouseover="alert(1))  → quotes escaped, no injection
  out = out.replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    (_, text: string, url: string) => {
      const trimmed = url.trim()
      const isInternalRootAbsolute =
        trimmed.startsWith('/') &&
        !trimmed.startsWith('//') &&
        !trimmed.startsWith('/#')
      const href = isInternalRootAbsolute ? `${SITE_BASE_PATH}${trimmed}` : trimmed
      // Reject dangerous URL schemes that could execute script.
      const isDangerousScheme = /^(javascript|data|vbscript|file):/i.test(trimmed)
      if (isDangerousScheme) {
        // Render the text but drop the href so nothing executes.
        return `<span class="text-muted-foreground" title="enlace bloqueado por seguridad">${text}</span>`
      }
      // Escape quotes to prevent attribute-breakout XSS.
      const safeHref = href.replace(/"/g, '&quot;')
      const isExternal = /^https?:\/\//i.test(trimmed)
      const targetAttr = isExternal ? ' target="_blank" rel="noopener noreferrer"' : ''
      return `<a href="${safeHref}"${targetAttr} class="text-primary underline decoration-primary/40 hover:decoration-primary">${text}</a>`
    }
  )
  // Restore markers; escape only the inner matched text later via InlineAnnotated
  out = out.replace(/\u0001(\d+)\u0001/g, (_, i) => markers[Number(i)])
  return out
}

/**
 * Mark first occurrence of each glossary alias in plain markdown (skip `code`).
 * Markers ⟦TERM:id⟧…⟦/TERM⟧ survive renderInline and InlineAnnotated → TermHint.
 */
function annotateGlossaryTermsPlain(
  plain: string,
  terms: GlossaryTerm[],
  seen: Set<string>
): string {
  if (!terms.length) return plain
  const holes: string[] = []
  // Protect inline code now, and each marked span as it is made (below)
  let text = plain.replace(/`[^`]+`/g, (m) => {
    const i = holes.length
    holes.push(m)
    return `\u0000${i}\u0000`
  })

  const sorted = [...terms].sort((a, b) => {
    const al = Math.max(...a.aliases.map((x) => x.length), 0)
    const bl = Math.max(...b.aliases.map((x) => x.length), 0)
    return bl - al
  })

  for (const term of sorted) {
    if (seen.has(term.id)) continue
    for (const alias of [...term.aliases].sort((a, b) => b.length - a.length)) {
      if (alias.length < 3) continue
      const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      // No lookbehind (more portable): capture a non-word boundary char and put it back.
      // An acronym matches exactly, so `int("abc")` stops offering an "Abstract Base Class"
      // tooltip; see aliasIsAcronym, which the extractor and the Python audits share.
      const re = new RegExp(
        `(^|[^A-Za-z0-9À-ÿ_./-])(${escaped})(?=[^A-Za-z0-9À-ÿ_./-]|$)`,
        aliasIsAcronym(alias) ? '' : 'i'
      )
      if (!re.test(text)) continue
      text = text.replace(re, (_full, before: string, match: string) => {
        seen.add(term.id)
        // Stash the marked span like inline code, so a shorter alias of a later term cannot
        // match inside it. Unstashed, `commits` matched inside the already-marked
        // «Conventional Commits» and nested a second marker, which the lazy split in
        // InlineAnnotated cut in half: S01's We Do showed «Conventional ⟦TERM:commit⟧Commits⟦/TERM⟧».
        const i = holes.length
        holes.push(`⟦TERM:${term.id}⟧${match}⟦/TERM⟧`)
        return `${before}\u0000${i}\u0000`
      })
      break
    }
  }

  return text.replace(/\u0000(\d+)\u0000/g, (_, i) => holes[Number(i)])
}

// === Sub-componentes para teoría estructurada ===

export function TheoryBlockView({
  block,
  sectionId,
}: {
  block: TheoryBlockType
  sectionId?: string
}) {
  return (
    <section className="space-y-3">
      <h3 className="text-lg font-semibold tracking-tight text-foreground"><InlineText text={block.heading} /></h3>
      {block.paragraphs.map((p, i) => (
        <RichText key={i} content={p} sectionId={sectionId} />
      ))}
      {block.code && (
        <CodeBlock
          code={block.code.code}
          language={block.code.language}
          title={block.code.title}
          output={block.code.output}
        />
      )}
      {block.code?.explanation && (
        <p className="text-sm text-muted-foreground italic"><InlineText text={block.code.explanation} /></p>
      )}
      {block.callout && (
        <Callout type={block.callout.type} title={block.callout.title && <InlineText text={block.callout.title} />}>
          <InlineText text={block.callout.content} />
        </Callout>
      )}
    </section>
  )
}
