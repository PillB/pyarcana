/**
 * Automated accessibility checks on the surfaces this campaign touched.
 *
 * A caveat that belongs at the top rather than in a footnote: axe finds a
 * minority of WCAG problems. Published estimates put automated coverage around
 * a third of issues, and the ones it cannot see are the ones that matter most
 * here -- whether a keyboard path is usable, whether an announcement makes
 * sense, whether a focus order matches the reading order. A green run means
 * "no machine-detectable violations", never "accessible".
 *
 * It is still worth having. Before this file the repository had no automated
 * accessibility check of any kind, so claims about the QA workspace being
 * keyboard-reachable rested on assertions written by the same person who wrote
 * the feature.
 */
import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const BASE = process.env.PAGES_BASE ? '/pyarcana' : ''

/** WCAG 2.0/2.1/2.2 A and AA — the level this course claims to meet. */
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

type Violation = {
  id: string
  impact?: string | null
  nodes: { target: unknown[]; failureSummary?: string }[]
  help: string
}

/**
 * Name the nodes, not just the rule. "nested-interactive 52x" tells you a
 * number; the first three selectors tell you where to look, which is the
 * difference between a finding and a chore.
 */
function summarise(violations: Violation[]) {
  return violations
    .map((v) => {
      const where = v.nodes
        .slice(0, 3)
        .map((n) => String(n.target?.[0] ?? '?'))
        .join(', ')
      const more = v.nodes.length > 3 ? ` (+${v.nodes.length - 3} more)` : ''
      return `${v.id} (${v.impact ?? 'n/a'}, ${v.nodes.length}x): ${v.help}\n    at ${where}${more}`
    })
    .join('\n')
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('pyarcana:tourCompleted', '1')
    localStorage.setItem('pyarcana:qaTourCompleted', '1')
  })
})

test.describe('Accessibility (axe, WCAG 2.2 AA rules)', () => {
  test('a course section has no machine-detectable violations', async ({ page }) => {
    await page.goto(`${BASE}/#setup`, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('[data-testid="section-root"]', { timeout: 60000 })
    const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze()
    expect(summarise(violations as Violation[])).toBe('')
  })

  test('section screenshots load, carry their alt and credit, and pass axe', async ({ page }) => {
    // Decision D23: S01 holds five of the seven approved screenshots. Axe is scoped to the
    // pictures, their captions and guide lines: the rest of S01 is the section test above.
    await page.goto(`${BASE}/#setup`, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('[data-testid="section-root"]', { timeout: 60000 })
    const shots = page.getByTestId('section-shot')
    await expect(shots).toHaveCount(5)
    await shots.first().scrollIntoViewIfNeeded()
    const rendered = await shots.evaluateAll(async (els) =>
      Promise.all(
        els.map(async (el) => {
          const img = el.querySelector('img')!
          img.loading = 'eager'
          await img.decode().catch(() => undefined)
          return {
            id: el.getAttribute('data-shot-id'),
            src: img.getAttribute('src') ?? '',
            alt: img.getAttribute('alt') ?? '',
            caption: el.querySelector('figcaption')?.textContent ?? '',
            loaded: img.complete && img.naturalWidth > 0,
            upscaled: img.getBoundingClientRect().width > img.naturalWidth + 1,
            credit: Boolean(el.querySelector('[data-testid="setup-shot-credit"]')),
            guide: el.querySelector('[data-testid="setup-guide-link"]')?.textContent ?? '',
          }
        }),
      ),
    )
    for (const r of rendered) {
      expect(r.loaded, `${r.id} did not load from ${r.src}`).toBe(true)
      expect(r.upscaled, `${r.id} is stretched past its own width`).toBe(false)
      expect(r.src, `${r.id} must come from the bundler, not public/`).toContain('/_next/static/media/')
      if (BASE) expect(r.src.startsWith(`${BASE}/`), `${r.id} without the base path`).toBe(true)
      expect(r.alt.length, `${r.id} alt`).toBeGreaterThan(40)
      expect(r.caption.startsWith(r.alt), `${r.id} caption repeats the alt`).toBe(false)
      expect(r.credit, `${r.id} credit`).toBe(true)
      expect(r.guide, `${r.id} guide link text`).not.toMatch(/^\s*aquí\b/i)
    }
    // MIT: the Ruff picture's credit links the licence copy shipped with the site, not upstream.
    const licence = page.locator('[data-shot-id="s01-ruff-quickfix-f401"] a[rel~="license"]')
    const licenceHref = (await licence.getAttribute('href')) ?? ''
    expect(licenceHref, 'Ruff licence must ship with the site').toContain('/_next/static/media/')
    if (BASE) expect(licenceHref.startsWith(`${BASE}/`), 'Ruff licence without the base path').toBe(true)
    const licenceFile = await page.request.get(licenceHref)
    expect(licenceFile.status(), `${licenceHref} did not load`).toBe(200)
    expect(await licenceFile.text()).toContain('Copyright (c) 2022 Charles Marsh')
    let builder = new AxeBuilder({ page }).withTags(TAGS)
    for (const r of rendered) builder = builder.include(`[data-shot-id="${r.id}"]`)
    const { violations } = await builder.analyze()
    expect(summarise(violations as Violation[])).toBe('')
  })

  test('the QA workspace has no machine-detectable violations', async ({ page }) => {
    await page.goto(`${BASE}/#setup`, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('[data-testid="section-root"]', { timeout: 60000 })
    await page.getByTestId('qa-harness-open').click()
    await page.getByTestId('qa-harness-dialog').waitFor({ timeout: 20000 })
    // Scope to the dialog: the page behind it is inert and covered by the
    // section test above, and including it would report the same nodes twice.
    const { violations } = await new AxeBuilder({ page })
      .include('[data-testid="qa-harness-dialog"]')
      .withTags(TAGS)
      .analyze()
    expect(summarise(violations as Violation[])).toBe('')
  })

  test('the QA tutorial has no machine-detectable violations', async ({ page }) => {
    await page.goto(`${BASE}/#setup`, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('[data-testid="section-root"]', { timeout: 60000 })
    await page.evaluate(() => localStorage.removeItem('pyarcana:qaTourCompleted'))
    await page.getByTestId('qa-harness-open').click()
    await page.getByTestId('qa-tour').waitFor({ timeout: 20000 })
    // Walk to an exercise: the option buttons and the feedback live region are
    // the parts with something to get wrong.
    for (let step = 0; step < 12; step += 1) {
      if (await page.locator('[data-testid="qa-tour-option-unanswerable-question"]').count()) break
      await page.getByTestId('qa-tour-next').click()
      await page.waitForTimeout(120)
    }
    await page.getByTestId('qa-tour-option-unanswerable-question').click()
    await page.getByTestId('qa-tour-feedback').waitFor()
    const { violations } = await new AxeBuilder({ page })
      .include('[data-testid="qa-tour"]')
      .withTags(TAGS)
      .analyze()
    expect(summarise(violations as Violation[])).toBe('')
  })

  test('every control in the QA workspace has an accessible name', async ({ page }) => {
    // Not an axe rule for non-icon buttons, and the thing most likely to break
    // as controls get wrapped: an icon-only button whose label lived in a
    // `title` that was removed, or a wrapper that swallowed aria-label.
    await page.goto(`${BASE}/#setup`, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('[data-testid="section-root"]', { timeout: 60000 })
    await page.getByTestId('qa-harness-open').click()
    await page.getByTestId('qa-harness-dialog').waitFor({ timeout: 20000 })

    const unnamed = await page.evaluate(() => {
      const dialog = document.querySelector('[data-testid="qa-harness-dialog"]')
      if (!dialog) return ['no dialog']
      const out: string[] = []
      for (const el of dialog.querySelectorAll('button, [role="tab"], a[href]')) {
        const cs = getComputedStyle(el)
        if (cs.display === 'none' || cs.visibility === 'hidden') continue
        const name = (
          el.getAttribute('aria-label')
          || (el.getAttribute('aria-labelledby')
            ? document.getElementById(el.getAttribute('aria-labelledby')!)?.textContent
            : '')
          || (el as HTMLElement).innerText
          || el.getAttribute('title')
          || ''
        ).trim()
        if (!name) out.push(el.outerHTML.slice(0, 90))
      }
      return out
    })
    expect(unnamed, 'controls with no accessible name').toEqual([])
  })

  // The legal routes are standalone pages, reached from the footer. axe files
  // "the page has one <main>, and the content is inside a landmark" under best
  // practice rather than a WCAG tag, so TAGS alone passed pages with no <main>
  // at all, which a screen reader user cannot jump to.
  for (const slug of ['cookies', 'disclaimer']) {
    test(`/${slug} has no machine-detectable violations, and its content is in <main>`, async ({ page }) => {
      await page.goto(`${BASE}/${slug}`, { waitUntil: 'domcontentloaded' })
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
      const wcag = await new AxeBuilder({ page }).withTags(TAGS).analyze()
      const landmarks = await new AxeBuilder({ page }).withRules(['landmark-one-main', 'region']).analyze()
      expect(summarise([...wcag.violations, ...landmarks.violations] as Violation[])).toBe('')
    })
  }
  // Views no spec opened, where axe found WCAG AA colour-contrast failures in
  // light mode: gold text at 1.78-1.84, amber at 4.33-4.44, muted text dimmed
  // to 3.67-3.81, an emerald badge at 3.53. Contrast is a WCAG tag rule, so
  // these were failing from the first run of this file -- it just never looked
  // here. Dark mode passed throughout, and Playwright's default is light.
  const COLOUR_VIEWS = [
    { open: '/#familiarity', shows: 'Familiarity Score Dashboard' },
    { open: '/#capstones', shows: 'Ver brief' },
    { open: '/#resources', shows: 'Recursos del curso' },
    { open: '/verify', shows: 'Edición pública (estática)' },
    { open: '/privacy', shows: 'Resumen rápido' },
  ]

  for (const view of COLOUR_VIEWS) {
    test(`${view.open} has no machine-detectable violations`, async ({ page }) => {
      await page.goto(`${BASE}${view.open}`, { waitUntil: 'domcontentloaded' })
      await expect(page.getByText(view.shows, { exact: true }).first()).toBeVisible({ timeout: 30000 })
      const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze()
      expect(summarise(violations as Violation[])).toBe('')
    })
  }
})

/**
 * Dialog close buttons speak the UI's language (UX round 2, 25 Dec 2026). Correct: in the
 * Spanish UI the glossary's close button is named «Cerrar». Defect it guards: the dialog
 * primitive's English default, which made seven Spanish dialogs announce "Close".
 */
test('the glossary dialog\'s close button is named in Spanish', async ({ page }) => {
  await page.goto(`${BASE}/#setup`, { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('[data-testid="section-root"]', { timeout: 60000 })
  await page.getByTestId('glossary-open').first().click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  const names = await dialog.locator('[data-slot="dialog-close"], button:has(svg.lucide-x)').evaluateAll((els) =>
    els.map((e) => (e.textContent || e.getAttribute('aria-label') || '').trim()),
  )
  expect(names.length, 'no close button found in the glossary dialog').toBeGreaterThan(0)
  expect(names, `close buttons are named ${JSON.stringify(names)}`).not.toContain('Close')
  expect(names).toContain('Cerrar')
})

/**
 * The «Hecho» boxes say which step they finish (UX round 3, 25 Dec 2026). Correct: every box is
 * described by its own step title, so a screen reader hears «Hecho, casilla … HTML para mostrar
 * datos». Defect it guards: 31 boxes in the web track, and every Sesión 0 box, announced only as
 * «Hecho», with nothing to tell them apart.
 */
for (const view of [
  { open: '/#ruta-web', box: 'track-step-done' },
  { open: '/empezar', box: 'setup-step-done' },
]) {
  test(`every «Hecho» box on ${view.open} is described by its own step title`, async ({ page }) => {
    await page.goto(`${BASE}${view.open}`, { waitUntil: 'domcontentloaded' })
    const boxes = page.getByTestId(view.box)
    await expect(boxes.first()).toBeAttached({ timeout: 60000 })
    const descriptions = await boxes.evaluateAll((els) =>
      els.map((el) => {
        const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean)
        return ids.map((id) => document.getElementById(id)?.textContent?.trim() || '').join(' ')
      }),
    )
    const empty = descriptions.filter((d) => !d).length
    expect(empty, `${empty} of ${descriptions.length} boxes have no description`).toBe(0)
    expect(new Set(descriptions).size, `duplicate descriptions: ${JSON.stringify(descriptions)}`).toBe(descriptions.length)
  })
}
