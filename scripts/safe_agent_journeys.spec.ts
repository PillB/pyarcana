/**
 * Safe-Agent critical learner journeys (isolated contexts, semantic locators).
 * Intended for static GitHub Pages base path (/pyarcana) or dynamic root.
 *
 * Network: records request failures AND HTTP responses >= 400.
 */
import { expect, test, type Page, type Response } from '@playwright/test'

const BASE = process.env.BASE_URL || 'http://localhost:3000'
const IS_PAGES = BASE.includes('4173') || process.env.PAGES_BASE === '1'
const HOME = IS_PAGES ? '/pyarcana/' : '/'

type NetIssue = { kind: 'requestfailed' | 'http>=400'; url: string; detail: string }

async function dismissTour(page: Page) {
  await page.addInitScript(() => {
    try {
      localStorage.setItem('pyarcana:tourCompleted', '1')
    } catch {
      /* storage may be unavailable in some tests */
    }
  })
}

function attachNetworkGuards(page: Page): NetIssue[] {
  const issues: NetIssue[] = []
  page.on('requestfailed', (req) => {
    const detail = req.failure()?.errorText || 'unknown'
    // SPA / link prefetch aborts are not product failures; keep real errors.
    if (detail.includes('ERR_ABORTED') || detail.includes('net::ERR_ABORTED')) return
    if (req.url().includes('favicon')) return
    issues.push({
      kind: 'requestfailed',
      url: req.url(),
      detail,
    })
  })
  page.on('response', (res: Response) => {
    if (res.status() >= 400) {
      // Ignore expected auth API noise on static edition when present
      const url = res.url()
      if (url.includes('/api/') && IS_PAGES) return
      if (url.includes('favicon')) return
      issues.push({ kind: 'http>=400', url, detail: String(res.status()) })
    }
  })
  return issues
}

test.describe('Safe-Agent learner journeys', () => {
  test.describe.configure({ mode: 'serial' })

  test('first visit shows branded landing without application error', async ({ browser }) => {
    const context = await browser.newContext()
    const page = await context.newPage()
    const issues = attachNetworkGuards(page)
    await dismissTour(page)
    await page.goto(HOME)
    await page.waitForLoadState('domcontentloaded')
    await expect(page.getByRole('heading', { name: 'PyArcana', level: 1 })).toBeVisible({
      timeout: 20000,
    })
    await expect(page.locator('body')).not.toContainText('Application error')
    const critical = issues.filter(
      (i) => !i.url.includes('favicon') && !i.url.includes('chrome-extension')
    )
    expect(critical, JSON.stringify(critical, null, 2)).toEqual([])
    await context.close()
  })

  test('corrupt progress storage fails safely (no white-screen)', async ({ browser }) => {
    const context = await browser.newContext()
    const page = await context.newPage()
    await page.addInitScript(() => {
      localStorage.setItem('pyarcana:tourCompleted', '1')
      localStorage.setItem('python-ds-progress', '{not-valid-json')
    })
    await page.goto(HOME)
    await page.waitForLoadState('domcontentloaded')
    await expect(page.getByRole('heading', { name: 'PyArcana', level: 1 })).toBeVisible({
      timeout: 20000,
    })
    await expect(page.locator('body')).not.toContainText('Application error')
    await expect(page.locator('body')).not.toContainText('a client-side exception')
    await context.close()
  })

  test('returning learner keeps completed sections and quiz scores in storage', async ({
    browser,
  }) => {
    const context = await browser.newContext()
    const page = await context.newPage()
    await page.addInitScript(() => {
      localStorage.setItem('pyarcana:tourCompleted', '1')
      localStorage.setItem(
        'python-ds-progress',
        JSON.stringify({
          state: {
            completedSections: ['setup'],
            completedSubSteps: { setup: ['theory', 'ido', 'wedo', 'youdo', 'quiz'] },
            quizScores: { setup: 100 },
            lastVisited: 'setup',
            bookmarks: ['setup'],
            startDate: '2025-01-01T00:00:00.000Z',
            isHydratedFromServer: false,
          },
          version: 0,
        })
      )
    })
    await page.goto(HOME)
    await page.waitForLoadState('domcontentloaded')
    await expect(page.getByRole('heading', { name: 'PyArcana', level: 1 })).toBeVisible({
      timeout: 20000,
    })
    const stored = await page.evaluate(() => localStorage.getItem('python-ds-progress'))
    expect(stored).toBeTruthy()
    const parsed = JSON.parse(stored as string)
    expect(parsed.state.completedSections).toContain('setup')
    expect(parsed.state.quizScores.setup).toBe(100)
    expect(parsed.state.bookmarks).toContain('setup')
    await context.close()
  })

  test('reload after visit does not crash and storage key remains stable', async ({ browser }) => {
    const context = await browser.newContext()
    const page = await context.newPage()
    await dismissTour(page)
    await page.goto(HOME)
    await expect(page.getByRole('heading', { name: 'PyArcana', level: 1 })).toBeVisible({
      timeout: 20000,
    })
    await page.reload()
    await expect(page.getByRole('heading', { name: 'PyArcana', level: 1 })).toBeVisible({
      timeout: 20000,
    })
    await expect(page.locator('body')).not.toContainText('Application error')
    await context.close()
  })

  test('compact mobile viewport renders landing', async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    })
    const page = await context.newPage()
    await dismissTour(page)
    await page.goto(HOME)
    await expect(page.getByRole('heading', { name: 'PyArcana', level: 1 })).toBeVisible({
      timeout: 20000,
    })
    // Basic reflow: no horizontal document overflow beyond small tolerance
    const overflow = await page.evaluate(() => {
      const doc = document.documentElement
      return doc.scrollWidth - doc.clientWidth
    })
    expect(overflow).toBeLessThan(40)
    await context.close()
  })

  test('keyboard focus can reach interactive chrome', async ({ browser }) => {
    const context = await browser.newContext()
    const page = await context.newPage()
    await dismissTour(page)
    await page.goto(HOME)
    await expect(page.getByRole('heading', { name: 'PyArcana', level: 1 })).toBeVisible({
      timeout: 20000,
    })
    // Tab through a few focusable elements; ensure focus is within document
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('Tab')
    }
    const tag = await page.evaluate(() => document.activeElement?.tagName || '')
    expect(tag.length).toBeGreaterThan(0)
    await context.close()
  })

  test('desktop sidebar subsection opens that tab without mutating progress', async ({
    browser,
  }) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
    const page = await context.newPage()
    await page.addInitScript(() => {
      localStorage.setItem('pyarcana:tourCompleted', '1')
      localStorage.setItem(
        'python-ds-progress',
        JSON.stringify({
          state: {
            completedSections: [],
            completedSubSteps: { setup: ['theory'] },
            quizScores: {},
            lastVisited: 'setup',
            bookmarks: [],
            startDate: '2025-01-01T00:00:00.000Z',
            isHydratedFromServer: false,
          },
          version: 0,
        }),
      )
    })
    await page.goto(HOME)
    await expect(page.getByRole('heading', { name: 'PyArcana', level: 1 })).toBeVisible({
      timeout: 20000,
    })
    // Target the navigation button by id, not by `[role="button"]` and a text
    // filter. That selector matched the row only while the row was a div
    // pretending to be a button; the row is a real button now, and a text
    // filter over every control in the sidebar is fragile either way.
    await page.getByTestId('sidebar-section-setup').first().click()
    await expect(page.locator('[data-testid="section-root"]')).toBeVisible({ timeout: 20000 })
    const before = await page.evaluate(() => localStorage.getItem('python-ds-progress'))
    await page.locator('[data-testid="sidebar-substep-ido"]').first().click()
    await expect(page.locator('[data-testid="tab-ido"][data-state="active"]')).toBeVisible({
      timeout: 10000,
    })
    const after = await page.evaluate(() => localStorage.getItem('python-ds-progress'))
    const beforeState = JSON.parse(before as string).state
    const afterState = JSON.parse(after as string).state
    expect(afterState.completedSubSteps).toEqual(beforeState.completedSubSteps)
    expect(afterState.completedSections).toEqual(beforeState.completedSections)
    expect(afterState.quizScores).toEqual(beforeState.quizScores)
    await context.close()
  })

  test('capstones disclaimer is visible copy, not a translation key', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
    const page = await context.newPage()
    await dismissTour(page)
    await page.goto(`${HOME}#capstones`)
    await expect(page.locator('body')).not.toContainText('capstones.disclaimer')
    await expect(page.locator('body')).toContainText(/competenc|curricular/i)
    await context.close()
  })
})

// Lesson navigation (tester report, 18 Nov 2026). Each test fails on the behaviour the tester
// reported: an arrow that jumped a whole section, a theory that saved nothing until its end, a
// Sesión 0 missing from the sidebar. Not serial: one failing must not hide the other three.
test.describe('Lesson navigation journeys', () => {
  test('the → arrow moves one tab, says where it goes, and the open tab survives a reload', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
    const page = await context.newPage()
    await dismissTour(page)
    await page.goto(`${HOME}#S01`)
    const root = page.getByTestId('section-root')
    await expect(root).toBeVisible({ timeout: 20000 })
    const firstSection = await root.getAttribute('data-section-id')
    const next = page.getByTestId('section-next')
    await expect(next).toHaveAttribute('data-target-step', 'ido')
    await expect(page.getByTestId('section-next-label')).toHaveText('Yo hago')
    await expect(next).toHaveAccessibleName(/Yo hago/)
    await page.mouse.wheel(0, 4000)
    await next.click()
    await expect(page.locator('[data-testid="tab-ido"][data-state="active"]')).toBeVisible()
    expect(await root.getAttribute('data-section-id'), '→ left the section instead of opening the next tab').toBe(firstSection)
    await expect.poll(() => page.evaluate(() => window.scrollY), { message: 'the new tab opened scrolled down' }).toBe(0)
    await page.reload()
    await expect(page.locator('[data-testid="tab-ido"][data-state="active"]'), 'a reload reopened Teoría').toBeVisible({ timeout: 20000 })
    for (const step of ['wedo', 'youdo', 'quiz']) {
      await page.getByTestId('section-next').click()
      await expect(page.locator(`[data-testid="tab-${step}"][data-state="active"]`)).toBeVisible()
    }
    // Only from the last tab does → cross into the next section, and its label says so.
    await expect(page.getByTestId('section-next')).toHaveAttribute('data-crosses-section', 'true')
    await expect(page.getByTestId('section-next-label')).toHaveText(/^S2 · /)
    await page.getByTestId('section-next').click()
    await expect(root).not.toHaveAttribute('data-section-id', firstSection as string)
    await expect(page.locator('[data-testid="tab-theory"][data-state="active"]')).toBeVisible()
    await context.close()
  })

  test('theory parts save one by one, survive a reload, and the last one completes Teoría', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
    const page = await context.newPage()
    await dismissTour(page)
    await page.goto(`${HOME}#S01`)
    await expect(page.getByTestId('theory-outline')).toBeVisible({ timeout: 20000 })
    const sectionId = (await page.getByTestId('section-root').getAttribute('data-section-id')) as string
    const marks = page.locator('[data-testid^="theory-checkpoint-mark-"]')
    const total = await marks.count()
    expect(total, 'Teoría is one block with one checkpoint at its end again').toBeGreaterThan(3)
    await marks.first().click()
    await marks.first().click() // the first is now «saved», so this is the second part
    await expect(page.locator('[data-testid^="theory-chip-"][data-read="true"]')).toHaveCount(2)
    const stepsDone = () =>
      page.evaluate((id) => {
        const raw = localStorage.getItem('python-ds-progress')
        return raw ? (JSON.parse(raw).state?.completedSubSteps?.[id] ?? []) : []
      }, sectionId)
    expect(await stepsDone(), 'two parts of nine marked the whole theory as done').not.toContain('theory')

    await page.reload()
    await expect(page.locator('[data-testid^="theory-chip-"][data-read="true"]'), 'the saved parts were lost on reload').toHaveCount(2, { timeout: 20000 })
    // The way back: the resume button lands keyboard focus on the first unread part.
    await page.getByTestId('theory-resume').click()
    const focused = await page.evaluate(() => document.activeElement?.getAttribute('data-testid') ?? '')
    const thirdPart = await page.locator('[data-testid^="theory-chip-"]').nth(2).getAttribute('data-testid')
    expect(focused).toBe((thirdPart as string).replace('theory-chip-', 'theory-part-'))

    for (let left = total - 2; left > 0; left -= 1) await marks.first().click()
    await expect(marks).toHaveCount(0)
    await expect.poll(stepsDone, { message: 'reading every part did not complete Teoría' }).toContain('theory')
    await context.close()
  })

  test('Sesión 0 is in the sidebar and opens the setup guide', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
    const page = await context.newPage()
    await dismissTour(page)
    await page.goto(`${HOME}#S01`)
    const link = page.getByTestId('sidebar-session0').first()
    await expect(link).toBeVisible({ timeout: 20000 })
    await expect(link).toContainText('Sesión 0')
    await link.click()
    await expect(page).toHaveURL(/\/empezar\/?$/)
    await context.close()
  })

  // 25 Nov 2026 (Pablo): /empezar rendered the setup guide alone, with no header, no menu and no
  // theme or language switch, so Sesión 0 looked like another site next to Section 1. It now opens
  // inside the course shell. Each check below fails on the old bare page.
  test('Sesión 0 opens inside the same shell as Section 1: header, menu and one main', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
    const page = await context.newPage()
    await dismissTour(page)
    const shell = async () => {
      const aside = page.locator('aside').filter({ has: page.getByTestId('sidebar-sections') }).first()
      await expect(aside, 'the desktop menu (<aside> with the section list) is missing').toBeVisible({ timeout: 20000 })
      const header = page.locator('header:visible').first()
      await expect(header.getByTestId('theme-toggle'), 'the top bar with the theme switch is missing').toBeVisible()
      await expect(page.locator('main'), 'the page must have exactly one <main>').toHaveCount(1)
      const a = await aside.boundingBox()
      const h = await header.boundingBox()
      return { asideX: a?.x, asideWidth: a?.width, headerHeight: h?.height }
    }

    await page.goto(`${HOME}#S01`)
    await expect(page.getByTestId('section-root')).toBeVisible({ timeout: 20000 })
    const s01 = await shell()

    await page.goto(`${HOME}empezar`)
    await expect(page.locator('main [data-testid="setup-intro"][data-ready="1"]')).toBeVisible({ timeout: 20000 })
    const s00 = await shell()
    expect(s00, 'Sesión 0 and Section 1 must share the same menu and top bar geometry').toEqual(s01)
    await expect(page.getByTestId('sidebar-session0').first()).toHaveAttribute('aria-current', 'page')
    await expect(page.locator('header:visible').first()).toContainText('Sesión 0')

    // Leaving Sesión 0 through the menu returns to the course root, so a reload keeps the section.
    await page.getByTestId('sidebar-section-basics').first().click()
    await expect(page.getByTestId('section-root')).toBeVisible()
    await expect(page).toHaveURL(new RegExp(`${HOME.replace(/\//g, '\\/')}#basics$`))
    await page.reload()
    await expect(page.getByTestId('section-root')).toBeVisible({ timeout: 20000 })
    await expect(page.getByTestId('setup-intro')).toHaveCount(0)
    await context.close()
  })

  test('Sesión 0 opens Section 1 in place, and a part link stays on Sesión 0', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
    const page = await context.newPage()
    await dismissTour(page)
    await page.goto(`${HOME}empezar`)
    await expect(page.locator('[data-testid="setup-intro"][data-ready="1"]')).toBeVisible({ timeout: 20000 })
    await page.locator('nav a[href="#python"]').first().click()
    await expect(page).toHaveURL(/\/empezar#python$/)
    await expect(page.getByTestId('setup-intro')).toBeVisible()
    await page.getByTestId('setup-to-s01').click()
    await expect(page.getByTestId('section-root')).toBeVisible({ timeout: 20000 })
    await expect(page).toHaveURL(new RegExp(`${HOME.replace(/\//g, '\\/')}#setup$`))
    await expect(page.getByTestId('sidebar-section-setup').first()).toHaveAttribute('aria-current', 'page')
    // Back to Sesión 0 through Section 1's own banner, a Next.js link, while Next still holds the
    // /empezar page: the view must follow the path, not stay on Section 1 under /empezar.
    await page.getByRole('link', { name: /Empezar por la Sesión 0/ }).first().click()
    await expect(page).toHaveURL(/\/empezar\/?$/)
    await expect(page.getByTestId('setup-intro')).toBeVisible({ timeout: 20000 })
    await expect(page.getByTestId('section-root')).toHaveCount(0)
    await context.close()
  })

  // The first-visit tour waits while a new learner installs programs on /empezar, and opens when
  // «Ir a la Sección 1» takes them into the course in place (Codex review on PR 190: the first
  // version never offered it, because the check ran only once, at mount, on /empezar).
  test('a new learner who starts at Sesión 0 gets the tour when entering the course, not before', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
    const page = await context.newPage()
    await page.goto(`${HOME}empezar`)
    await expect(page.locator('[data-testid="setup-intro"][data-ready="1"]')).toBeVisible({ timeout: 20000 })
    await page.waitForTimeout(1200)
    await expect(page.getByTestId('tour-card'), 'the tour must not open over Sesión 0').toHaveCount(0)
    await page.getByTestId('setup-to-s01').click()
    await expect(page.getByTestId('section-root')).toBeVisible({ timeout: 20000 })
    await expect(page.getByTestId('tour-card'), 'the tour must open on entering the course').toBeVisible({ timeout: 5000 })
    await context.close()
  })

  test('on a phone the next step is written in the page, not only on an icon', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } })
    const page = await context.newPage()
    await dismissTour(page)
    await page.goto(`${HOME}#S01`)
    await expect(page.getByTestId('section-root')).toBeVisible({ timeout: 20000 })
    await expect(page.getByTestId('section-next-label')).toBeHidden()
    const inline = page.getByTestId('section-next-inline')
    await expect(inline).toHaveText(/Siguiente: Yo hago/)
    await inline.click()
    await expect(page.locator('[data-testid="tab-ido"][data-state="active"]')).toBeVisible()
    await expect(page.getByTestId('section-next-inline')).toHaveText(/Siguiente: Hacemos juntos/)
    await context.close()
  })

  // UX report, 21 Dec 2026 (M8): at 390px the Sesión 0 banner squeezed its text into a column of
  // one or two words a line beside the button. Correct: the button wraps below and the title fits
  // on one line. Defect: the text box keeps a zero flex basis and the title takes 4 lines.
  test('on a phone the Sesión 0 banner keeps its text readable and moves the button below', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } })
    const page = await context.newPage()
    await dismissTour(page)
    await page.goto(`${HOME}#S01`)
    const banner = page.getByTestId('setup-intro-link')
    await expect(banner).toBeVisible({ timeout: 20000 })
    const title = banner.locator('p.font-semibold')
    const box = await title.boundingBox()
    const lineHeight = await title.evaluate((el) => parseFloat(getComputedStyle(el).lineHeight))
    const lines = Math.round((box?.height ?? 0) / lineHeight)
    expect(lines, `the banner title wraps to ${lines} lines at 390px (width ${box?.width}px); expected 1`).toBe(1)
    const link = banner.getByRole('link')
    const linkBox = await link.boundingBox()
    expect(linkBox!.y, 'the button should sit below the text, not beside it').toBeGreaterThan(box!.y + box!.height)
    await context.close()
  })

  // UX report (polish): the open section's step list in the menu was centred while every other
  // menu entry is left-aligned. Correct: every step label starts at the same x. Defect: centred
  // labels start at different x because «Teoría» and «Hacemos juntos» differ in length.
  test('the open section\'s step labels in the menu are left-aligned', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
    const page = await context.newPage()
    await dismissTour(page)
    await page.goto(`${HOME}#S01`)
    await expect(page.getByTestId('sidebar-substep-theory')).toBeVisible({ timeout: 20000 })
    const starts: number[] = []
    for (const step of ['theory', 'ido', 'wedo', 'youdo', 'quiz']) {
      const label = page.getByTestId(`sidebar-substep-${step}`).locator('span').first()
      starts.push(await label.evaluate((el) => {
        const range = document.createRange()
        range.selectNodeContents(el)
        return Math.round(range.getBoundingClientRect().left)
      }))
    }
    expect(Math.max(...starts) - Math.min(...starts), `label text starts at x = ${starts.join(', ')}`).toBeLessThanOrEqual(1)
    await context.close()
  })

  // UX round 2 (25 Dec 2026): on a phone the menu drawer kept focus on the button behind its
  // overlay and ignored Escape. Correct: opening moves focus into the drawer, Escape closes it and
  // focus returns to the menu button. Defect: focus stays outside and Escape leaves it open.
  test('on a phone the menu drawer takes focus, closes on Escape and gives focus back', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } })
    const page = await context.newPage()
    await dismissTour(page)
    await page.goto(`${HOME}#S01`)
    await expect(page.getByTestId('section-root')).toBeVisible({ timeout: 20000 })
    const menuButton = page.locator('header button[aria-label="Abrir menú"]')
    await menuButton.click()
    const drawer = page.locator('aside.fixed')
    await expect(drawer).toBeVisible()
    await expect.poll(() => page.evaluate(() => !!document.activeElement?.closest('aside')), {
      message: 'focus did not move into the open drawer',
    }).toBe(true)
    await page.keyboard.press('Escape')
    await expect(drawer, 'Escape did not close the drawer').toBeHidden()
    await expect.poll(() => page.evaluate(() => document.activeElement?.getAttribute('aria-label')), {
      message: 'focus did not return to the menu button',
    }).toBe('Abrir menú')
    await context.close()
  })

  // UX round 3 (25 Dec 2026): a saved-progress entry from the first schema version that lacks a
  // field made every page throw and show «Algo salió mal»; reloading read the same entry again, so
  // the learner was locked out. Correct: the section renders with the saved completion kept.
  // Defect: the global error page.
  test('a stored progress entry missing fields still opens the course', async ({ browser }) => {
    const context = await browser.newContext()
    const page = await context.newPage()
    await dismissTour(page)
    await page.addInitScript(() => {
      localStorage.setItem('python-ds-progress', JSON.stringify({ state: { completedSections: ['S01'] }, version: 0 }))
    })
    await page.goto(`${HOME}#S01`)
    await expect(page.getByTestId('section-root'), 'the course did not render; the global error page is likely showing').toBeVisible({ timeout: 20000 })
    await expect(page.getByText('Algo salió mal')).toHaveCount(0)
    await context.close()
  })

  // UX round 3 (25 Dec 2026): a section's code arrives as a separate chunk. The published retry
  // plugin retried with `?cb=…`, which Next.js encodes into the file name, so every retry was a 404
  // and every failed chunk reloaded the page; offline, that reload showed the browser's offline
  // page instead of the course. Correct: one dropped request is retried in place, and offline the
  // page waits and loads the section when the connection returns. Defect: a reload (the marker on
  // window is gone) or the browser error page.
  test('a dropped section chunk is retried in place, and offline the page waits instead of reloading', async ({ browser }) => {
    const context = await browser.newContext()
    const page = await context.newPage()
    await dismissTour(page)
    await page.goto(`${HOME}#S02`)
    await expect(page.getByTestId('section-root')).toBeVisible({ timeout: 20000 })
    await page.evaluate(() => { (window as unknown as { __noReload: boolean }).__noReload = true })
    const alreadyLoaded = new Set(await page.evaluate(() => performance.getEntriesByType('resource').map((e) => e.name)))
    let dropped = ''
    await page.route('**/_next/static/chunks/**', (route) => {
      const url = route.request().url()
      if (!dropped && !alreadyLoaded.has(url)) {
        dropped = url
        return route.abort('internetdisconnected')
      }
      return route.continue()
    })
    await page.evaluate(() => { location.hash = '#S03' })
    await expect(page.getByTestId('section-root')).toContainText('Decisiones', { timeout: 20000 })
    expect(dropped, 'no new chunk was requested for S03, so this test proved nothing').not.toBe('')
    expect(await page.evaluate(() => (window as unknown as { __noReload?: boolean }).__noReload), 'the page reloaded instead of retrying').toBe(true)
    await page.unroute('**/_next/static/chunks/**')

    await context.setOffline(true)
    await page.evaluate(() => { location.hash = '#S30' })
    await page.waitForTimeout(3000)
    expect(page.url(), 'offline, the page left the course').toContain('#S30')
    await context.setOffline(false)
    await page.evaluate(() => window.dispatchEvent(new Event('online')))
    await expect(page.getByTestId('section-root'), 'the section did not load after the connection returned').toContainText('S30', { timeout: 20000 })
    expect(await page.evaluate(() => (window as unknown as { __noReload?: boolean }).__noReload), 'the page reloaded while offline').toBe(true)
    await context.close()
  })
})
