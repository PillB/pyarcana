/**
 * Paragraph-anchored figures: the anchor must carry meaning, not just position.
 *
 * A block-level figure lives at one fixed seam of its block, so prose drift
 * cannot attach it to the wrong paragraph. An anchored figure can. If someone
 * inserts a paragraph into the S01 opening — the most edited prose in the course
 * — every `after` below the insertion silently names a different scene: the
 * reproducibility diagram would hang under the Git paragraph and still render,
 * still measure clean, and teach nothing. This test pins each anchor to the
 * exact quotation it illustrates (campaign requirement: placement must survive
 * insertion and reordering, and a drifted anchor must fail visibly), checks the
 * renderer segments agree, and models both behaviours: the same checker turned
 * on a deliberately drifted copy must report the drift.
 *
 * The quotations are compared with markdown markers stripped, because the
 * campaign's original quotations record learner-visible text; the source keeps
 * backticks around command words. Stripping markers, never editing words.
 */
import test from 'node:test'
import assert from 'node:assert/strict'

import { section01 } from '../../src/lib/course/sections/s01-setup'
import { proseSegments, misplacedFigures } from '../../src/lib/course/section-shots'
import type { TheoryBlock } from '../../src/lib/types'

/** Opening paragraphs, exactly as supplied by the owner on 2026-12-03. */
const QUOTE_A =
  'De ahí sale la única prueba que importa en esta sección. No es un examen, sino una escena: una colega en Nairobi y otra en Berlín clonan tu repositorio. Clonar significa descargar una copia completa. Cada una crea su propio entorno aislado y usa pip, el instalador de paquetes de Python, con python -m pip install -r requirements.txt. Después, la prueba mínima debe producir el resultado que tú documentaste. Si solo funciona en tu laptop, todavía no tienes un proyecto reproducible: tienes una casualidad local.'
const QUOTE_B =
  'Para llegar ahí hacen falta cuatro piezas y conviene saber qué hace cada una. El intérprete es el programa python que lee tu código y lo ejecuta; la terminal es la ventana de texto donde le das órdenes. El módulo venv crea el entorno virtual. Es un directorio aislado, asociado al intérprete con el que lo creaste y con sus propios paquetes. Allí mantienes separados los componentes de este proyecto. Así, instalar uno no altera lo que otro proyecto ya usaba. El entorno se recrea desde archivos del proyecto; no se copia ni se mueve a otra máquina. pip instala paquetes, y requirements.txt es la lista escrita de cuáles son y en qué versión. Sin esa lista, «instala lo que haga falta» es una instrucción que cada persona interpreta distinto.'
const QUOTE_C =
  'La cuarta pieza guarda la historia en lugar del estado. Git es el sistema que conserva el historial de cambios y registra cómo el proyecto llegó a ser lo que es. La carpeta bajo su control se llama repositorio. Copiarla desde un servidor como GitHub se llama clonar. Cada punto guardado del historial es un commit con su mensaje. Cuando quieres que alguien revise tus cambios antes de integrarlos, abres un pull request. Ninguna de estas palabras es difícil; lo difícil es que casi nunca te las explican antes de usarlas.'

const asStr = (v: unknown): string => (typeof v === 'string' ? v : '')
/** Markdown emphasis/code markers are formatting, not wording. */
const visible = (p: string): string => p.replace(/[*`]/g, '')

/** figure id -> the quotation its anchor paragraph must be. */
const PINNED: Record<string, string> = {
  'S01-repro-two-machines': QUOTE_A,
  'S01-terminal-shell-venv': QUOTE_B,
  'S01-commit-push-clone': QUOTE_C,
}

function openingBlock(): TheoryBlock {
  const block = section01.theory.find((b) => asStr(b.heading).startsWith('Dos equipos'))
  assert.ok(block, 'S01 opening block "Dos equipos, dos unidades, una nave perdida" must exist')
  return block as TheoryBlock
}

/**
 * What must be true for every anchored figure of a block, returned as findings:
 * empty means sound. Kept pure so the drift model below can run the same code.
 */
function anchorFindings(block: TheoryBlock): string[] {
  const figures = block.figures ?? []
  const out: string[] = []
  const seen = new Set<number>()
  for (const f of figures) {
    if (seen.has(f.after)) out.push(`${f.id}: after=${f.after} collides with another anchored figure`)
    seen.add(f.after)
    const pinned = PINNED[f.id]
    if (!pinned) {
      out.push(`${f.id}: no pinned quotation — a new anchored figure must name the sentence it teaches`)
      continue
    }
    const para = block.paragraphs[f.after]
    if (para === undefined) {
      out.push(`${f.id}: after=${f.after} is outside the block's ${block.paragraphs.length} paragraphs`)
      continue
    }
    if (!visible(para).includes(asStr(pinned).slice(0, 80))) {
      out.push(
        `${f.id}: anchor drifted — paragraph ${f.after} no longer starts with the quotation it illustrates (${pinned.slice(0, 40)}…)`,
      )
    }
  }
  return out
}

test('the three S01 case-study figures anchor to their exact quotations', () => {
  const block = openingBlock()
  assert.deepEqual(anchorFindings(block), [])
  const ids = (block.figures ?? []).map((f) => f.id)
  assert.deepEqual(ids, ['S01-repro-two-machines', 'S01-terminal-shell-venv', 'S01-commit-push-clone'])
})

test('a drifted anchor fails visibly: insertion above moves the quotation away', () => {
  // The defect this guard exists to catch: someone adds a paragraph before the
  // pinned scenes. Index stays in range, everything renders — and each figure
  // now hangs under the wrong prose. The quotation pin is what makes it red.
  const block = openingBlock()
  const drifted: TheoryBlock = {
    ...block,
    paragraphs: ['Párrafo nuevo al inicio.', ...block.paragraphs],
  }
  const findings = anchorFindings(drifted)
  assert.equal(findings.length, 3, `expected three drifted anchors, got: ${findings.join(' | ')}`)
  assert.ok(findings.every((f) => f.includes('anchor drifted')))
})

test('an out-of-range anchor is reported, never silently dropped', () => {
  const block = openingBlock()
  const broken: TheoryBlock = {
    ...block,
    figures: [{ ...block.figures![0], after: 99 }],
  }
  const findings = anchorFindings(broken)
  assert.equal(findings.length, 1)
  assert.ok(findings[0].includes('outside the block'))
  assert.deepEqual(misplacedFigures(broken), [
    'S01-repro-two-machines: after=99 is not a paragraph index (0…5)',
  ])
})

test('two figures on the same paragraph are reported as a collision', () => {
  const block = openingBlock()
  const doubled: TheoryBlock = {
    ...block,
    figures: [block.figures![0], { ...block.figures![1], after: block.figures![0].after }],
  }
  assert.ok(anchorFindings(doubled).some((f) => f.includes('collides')))
})

test('proseSegments places each figure after its own quotation and loses none', () => {
  const block = openingBlock()
  const segments = proseSegments(block)
  const placed = segments.flatMap((s) => s.figures.map((f) => f.id))
  assert.deepEqual(
    placed.sort(),
    (block.figures ?? []).map((f) => f.id).sort(),
    'every anchored figure must reach the renderer through a segment',
  )
  for (const seg of segments) {
    for (const f of seg.figures) {
      const last = seg.markdown.split('\n\n').at(-1) ?? ''
      assert.ok(
        visible(last).includes(PINNED[f.id].slice(0, 80)),
        `${f.id}: rendered after the wrong paragraph: "${last.slice(0, 60)}…"`,
      )
    }
  }
})

test('the exact owner quotations survive, marker-for-marker after stripping', () => {
  // The campaign may improve prose later; today it must not bend the quoted
  // originals. This asserts the full visible text, not just a prefix.
  const block = openingBlock()
  const paras = block.paragraphs.map(visible)
  assert.ok(paras.includes(QUOTE_A), 'case A quotation changed')
  assert.ok(paras.includes(QUOTE_B), 'case B quotation changed')
  assert.ok(paras.includes(QUOTE_C), 'case C quotation changed')
})
