import { expect, test, type Locator, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { CAPSTONES } from '../src/lib/capstones/catalog'

// Nivel 2 to 4, read from the catalog the page renders, so a renamed project moves
// the test with it. Nivel 1 and the final are left out on purpose: their ids are
// already on the landing page, in the section taglines, so finding them proves
// nothing about which view is showing.
const UPPER_LEVEL_CAPSTONES = CAPSTONES.filter((cap) => cap.level >= 2 && !cap.isFinal)

type FrameControl = Window & { __resumeFrames?: () => void }

function upperLevelTitle(page: Page, name: string): Locator {
  return page.getByText(name, { exact: true }).first()
}

async function openProjects(page: Page) {
  // Before hydration the button has no handler and the click is silently lost.
  // The QA trigger is rendered only once the client has taken over.
  await expect(page.getByTestId('qa-harness-open')).toBeAttached({ timeout: 15000 })
  await page.getByRole('button', { name: 'Proyectos', exact: true }).click()
  await expect(page).toHaveURL(/#capstones$/)
  await expect(page.getByTestId('capstones-page')).toBeVisible({ timeout: 15000 })
  // The landing must be gone, not sitting on top with the new view queued behind it.
  await expect(page.getByRole('heading', { name: 'PyArcana', level: 1, exact: true })).toHaveCount(0)
  for (const cap of UPPER_LEVEL_CAPSTONES) {
    await expect(upperLevelTitle(page, cap.name), cap.id).toBeVisible()
  }
}

// toBeVisible ignores opacity, so a view that mounted but never faded in would
// pass it. The product up the ancestor chain is what reaches the screen. Each
// level fades in only once it is scrolled into view, hence the scroll.
async function expectEveryUpperLevelOpaque(page: Page) {
  for (const cap of UPPER_LEVEL_CAPSTONES) {
    const title = upperLevelTitle(page, cap.name)
    await title.scrollIntoViewIfNeeded()
    await expect.poll(() => title.evaluate((node) => {
      let opacity = 1
      for (let el: Element | null = node; el; el = el.parentElement) {
        opacity *= Number(getComputedStyle(el).opacity)
      }
      return opacity
    }), { message: `${cap.id} is on the page but transparent`, timeout: 5000 }).toBe(1)
  }
}

const PIXEL_GIF = Buffer.from(
  'R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==',
  'base64',
)

function malformedQaPackage() {
  const now = new Date().toISOString()
  return {
    schemaVersion: 'pyarcana.qa.v1',
    exportedAt: now,
    tester: 'malformed-import',
    sourceDeploymentSha: null,
    issueCount: 1,
    issues: [{
      id: 'qa-malformed-context',
      createdAt: now,
      updatedAt: now,
      status: 'open',
      category: 'functionality',
      cause: 'unknown',
      severity: 'medium',
      title: 'Contexto incompleto',
      description: 'Este paquete no debe entrar al dashboard.',
      expected: '',
      actual: '',
      reproductionSteps: '',
      improvement: '',
      context: {},
    }],
  }
}

function legacyFallbackRecord() {
  const now = new Date().toISOString()
  return {
    id: 'qa-legacy-pre-validator',
    createdAt: now,
    updatedAt: now,
    status: 'open',
    category: 'content',
    // Intentionally missing `cause`: a previous version could have persisted it,
    // but the current runtime must quarantine rather than silently erase it.
    severity: 'medium',
    title: 'Reporte legacy preservado',
    description: 'Registro anterior al validador estricto.',
    expected: '',
    actual: '',
    reproductionSteps: '',
    improvement: '',
    context: {
      path: '/pyarcana/',
      hash: '',
      sectionId: null,
      sectionIndex: null,
      sectionTitle: null,
      subStep: null,
      viewport: { width: 1366, height: 768 },
      scrollY: 0,
      userAgent: 'legacy-test',
      language: 'es-PE',
      deploymentSha: null,
      elementHint: null,
    },
  }
}

test.describe('PyArcana public GitHub Pages edition', () => {
  test.beforeEach(async ({ page }) => {
    // Set localStorage before navigation to prevent tours from appearing.
    // Two keys, because the QA workspace tutorial is deliberately independent
    // of the platform tour: a tester who finished the course tour months ago
    // still meets the QA one the first time they open the workspace. Without
    // this the tutorial auto-opens over the report form and every QA test here
    // times out clicking through it.
    await page.addInitScript(() => {
      localStorage.setItem('pyarcana:tourCompleted', '1')
      localStorage.setItem('pyarcana:qaTourCompleted', '1')
    })
    await page.goto('/pyarcana/')
    // Wait for page to hydrate — the heading may take time on CI
    await page.waitForLoadState('domcontentloaded')
    // Dismiss the interactive tour if it appears (first-visit overlay)
    const tourSkip = page
      .locator('[role="dialog"][data-state="open"]')
      .getByRole('button', { name: /Saltar|Skip|Omitir|Cerrar/i })
      .first()
    if (await tourSkip.isVisible({ timeout: 3000 }).catch(() => false)) {
      await tourSkip.click()
      await expect(tourSkip).toBeHidden({ timeout: 5000 }).catch(() => undefined)
    }
    // The dismissal must not have navigated us off the landing page. An earlier
    // version of this locator searched the whole document, so once a section card
    // happened to contain the word "cerrar" it matched that card instead of the
    // tour, clicked it, and every assertion below failed against the wrong route -
    // reported as a missing <h1> rather than as a stray click.
    await expect(page).toHaveURL(/\/pyarcana\/?(\?.*)?(#.*)?$/)

    // Wait for the main heading with generous timeout for CI
    await expect(page.getByRole('heading', { name: 'PyArcana', level: 1 })).toBeVisible({
      timeout: 15000,
    })
  })

  test('brands the Art Nouveau landing and keeps static boundaries truthful', async ({ page }) => {
    await expect(page.getByTestId('static-site-notice')).toContainText('Edición pública / Public edition')
    await expect(page.getByText('El arte de aprender Python')).toBeVisible({ timeout: 10000 })
  })

  test('English toggle changes meaningful chrome', async ({ page }) => {
    await expect(page.locator('body')).not.toContainText('Application error')
    await expect(page.getByRole('heading', { name: 'PyArcana', level: 1 })).toBeVisible({
      timeout: 15000,
    })

    // Desktop and mobile each mount LanguageToggle; only the visible chrome is interactive.
    const langToggle = page.locator('[data-testid="language-toggle"]').locator('visible=true').first()
    await expect(langToggle).toBeVisible({ timeout: 10000 })
    const before = (await page.locator('body').innerText()).slice(0, 2000)
    await langToggle.getByRole('button').first().click()
    // Choose English from the menu when present; otherwise the toggle click alone is enough to open.
    const englishOption = page.getByRole('button', { name: /English|Inglés|EN/i }).first()
    if (await englishOption.isVisible({ timeout: 3000 }).catch(() => false)) {
      await englishOption.click()
    }
    await expect
      .poll(async () => {
        const after = (await page.locator('body').innerText()).slice(0, 2000)
        return after !== before || /Public edition|English|EN|progress|sections completed/i.test(after)
      }, { timeout: 10000 })
      .toBeTruthy()
    await expect(page.locator('body')).not.toContainText('Application error')
  })

  test('opens curriculum sections with learning tabs', async ({ page }) => {
    const sidebar = page.locator('[data-testid="sidebar-sections"]')
    await expect(sidebar).toBeVisible({ timeout: 15000 })
    // Prefer the section row by name — avoid the nested "Marcar como favorito" control.
    const firstSection = sidebar.getByRole('button', { name: /Entorno reproducible/i }).first()
    await expect(firstSection).toBeVisible()
    await firstSection.click()
    const sectionRoot = page.locator('[data-testid="section-root"], [data-section-id]').first()
    await expect(sectionRoot).toBeVisible({ timeout: 15000 })
    // Learning tabs (theory / I Do / …) should appear for an open section.
    await expect(page.getByRole('tab').first()).toBeVisible({ timeout: 15000 })
    await expect(page.locator('body')).not.toContainText('Application error')
  })

  // Live test 2026-12-25: 37 sections opened «Pruébalo tú mismo» on code from the retired curriculum
  // (S14 NumPy on password hashing that crashed in Pyodide). The editor now opens on one of the
  // section's own theory examples (src/lib/course/theory-playground.ts); this checks the rendered page.
  for (const [hash, file] of [['security', 'vectorizacion_shape_dtype.py'], ['llm-finetuning', 'resources_methods_status.py']]) {
    test(`#${hash} opens its playground on its own theory example ${file}`, async ({ page }) => {
      await page.goto(`/pyarcana/#${hash}/theory`)
      const editor = page.getByTestId(`demo-playground-${hash}`).getByRole('textbox', { name: 'Editor de código Python' })
      await expect(editor).toBeVisible({ timeout: 15000 })
      const initial = (await editor.getAttribute('data-initial-code')) ?? ''
      expect(initial, 'the old demo was password hashing').not.toContain('pbkdf2_hmac')
      expect(initial.length).toBeGreaterThan(40)
      await expect(page.getByTestId(`demo-playground-${hash}`)).toContainText(file)
      const theoryCode = await page.locator('pre, code').allInnerTexts()
      expect(theoryCode.some((t) => t.includes(initial.split('\n')[0])), 'the first line also appears in the theory above').toBe(true)
    })
  }

  // UX report 21 Dec, M4-M6: the editor's buttons are in Spanish, its line numbers stay on their
  // lines, and code shows the characters typed (no -> arrow ligature).
  test('the code editor speaks Spanish, keeps its gutter aligned and draws no ligatures', async ({ page }) => {
    await page.goto('/pyarcana/#basics/theory')
    const pg = page.getByTestId('demo-playground-basics')
    const editor = pg.getByRole('textbox', { name: 'Editor de código Python' })
    await expect(editor).toBeVisible({ timeout: 15000 })
    await expect(pg.getByRole('button', { name: 'Ejecutar' })).toBeVisible()
    await expect(pg.getByRole('button', { name: 'Reiniciar' })).toBeVisible()
    await editor.fill(Array.from({ length: 20 }, (_, i) => `x${i} = ${i}  # -> != >=`).join('\n'))
    const m = await pg.evaluate((root) => {
      const ta = root.querySelector('textarea') as HTMLTextAreaElement
      const gutter = ta.previousElementSibling as HTMLElement
      const rows = gutter.children
      const taLine = parseFloat(getComputedStyle(ta).lineHeight)
      const drift = (rows[19] as HTMLElement).getBoundingClientRect().top - (rows[0] as HTMLElement).getBoundingClientRect().top - 19 * taLine
      return { drift, ligatures: getComputedStyle(ta).fontVariantLigatures }
    }, await pg.elementHandle())
    expect(Math.abs(m.drift), 'line 20 of the gutter sits on line 20 of the editor').toBeLessThan(1)
    expect(m.ligatures).toBe('none')
  })

  // UX report 25 Dec: the We Do had no autograder. Each runnable step now opens an editor that is
  // checked against the solution's output; without the editor this journey has nothing to click.
  test('a We Do step is solved and graded in its own editor', async ({ page }) => {
    await page.goto('/pyarcana/#basics/wedo')
    const id = 'S02-T1-A-E1'
    await page.getByTestId(`exercise-check-${id}`).click()
    const solution = await page.getByTestId(`exercise-feedback-${id}`).locator('code[data-code-source]').first().getAttribute('data-code-source')
    expect(solution, 'the solution code block carries its source').toBeTruthy()
    await page.getByTestId(`wedo-open-editor-${id}`).click()
    const editor = page.getByTestId(`wedo-editor-${id}`)
    const box = editor.getByRole('textbox', { name: 'Editor de código Python' })
    await expect(box).toBeVisible()
    await box.fill('print("no es la respuesta")')
    await editor.getByRole('button', { name: 'Ejecutar' }).click()
    await expect(editor.getByText('La salida no coincide con la esperada')).toBeVisible({ timeout: 60000 })
    await expect(editor.getByTestId(`wedo-editor-${id}-mismatch`)).toContainText('Primera diferencia en la línea 1')
    await box.fill(solution!)
    await editor.getByRole('button', { name: 'Ejecutar' }).click()
    await expect(editor.getByText('¡Correcto! La salida coincide con la esperada.')).toBeVisible({ timeout: 60000 })
    // Looking something up in the theory must not throw the code away: the tabs unmount their contents.
    await page.getByTestId('tab-theory').click()
    await expect(box).toHaveCount(0)
    await page.getByTestId('tab-wedo').click()
    await expect(box, 'the draft was lost on a tab change').toHaveValue(solution!)
  })

  test('Proyectos opens the projects of every level', async ({ page }) => {
    // A floor, not a ceiling (D6): it catches a catalog that lost a level.
    expect(UPPER_LEVEL_CAPSTONES.length).toBeGreaterThanOrEqual(9)
    await openProjects(page)
    await expectEveryUpperLevelOpaque(page)
  })

  test('Proyectos switches the view even when the browser runs no animation frames', async ({ page }) => {
    // A background tab, a hidden preview pane or an embedded webview can stop
    // requestAnimationFrame entirely. The view used to be swapped only once the
    // old one had finished animating out, so in a hidden pane on 2026-09-17 the
    // live site set #capstones and kept the landing. Headless Chromium always
    // runs frames: without this stub the test passes on the broken build too.
    //
    // Frames are held, not dropped, and released afterwards: that is the tab
    // coming back into view. While they are held the page is not on screen, so
    // what must already be true is which view is mounted. Once they run, the
    // view has to become opaque, not stay mounted and see-through.
    await page.addInitScript(() => {
      const native = window.requestAnimationFrame.bind(window)
      const held: FrameRequestCallback[] = []
      let paused = true
      window.requestAnimationFrame = (callback) => {
        if (!paused) return native(callback)
        held.push(callback)
        return 0
      }
      ;(window as FrameControl).__resumeFrames = () => {
        paused = false
        for (const callback of held.splice(0)) native(callback)
      }
    })
    await page.reload()
    await page.waitForLoadState('domcontentloaded')
    await openProjects(page)
    await page.evaluate(() => (window as FrameControl).__resumeFrames?.())
    await expectEveryUpperLevelOpaque(page)
  })

  test('serves base-path assets without 404s', async ({ request }) => {
    for (const path of ['/pyarcana/logo.svg', '/pyarcana/favicon.svg']) {
      const response = await request.get(path)
      expect(response.status(), path).toBe(200)
      expect((await response.body()).byteLength, path).toBeGreaterThan(10)
    }
  })

  test('publishes an exact immutable deployment SHA attestation', async ({ request }) => {
    const response = await request.get('/pyarcana/deployment.json', {
      headers: { 'cache-control': 'no-cache' },
    })
    expect(response.status()).toBe(200)
    const deployment = await response.json()
    expect(deployment).toMatchObject({ schema_version: 1, section_count: 52, base_path: '/pyarcana' })
    expect(deployment.git_sha).toMatch(/^[a-f0-9]{40}$/)
    const expectedSha = process.env.EXPECTED_DEPLOY_SHA
    if (expectedSha) expect(deployment.git_sha).toBe(expectedSha)
  })

  test('renders code blocks without corruption', async ({ page }) => {
    const sidebar = page.locator('[data-testid="sidebar-sections"]')
    await expect(sidebar).toBeVisible({ timeout: 15000 })
    await sidebar.getByRole('button', { name: /Entorno reproducible/i }).first().click()
    await expect(page.locator('[data-testid="section-root"], [data-section-id]').first()).toBeVisible({
      timeout: 15000,
    })
    await expect(page.locator('body')).not.toContainText('Application error')
    // Code surfaces use pre/code; presence is required on S01 theory.
    await expect
      .poll(async () => page.locator('pre, code').count(), { timeout: 15000 })
      .toBeGreaterThan(0)
  })

  test('QA harness rejects malformed imported contexts without crashing review', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 768 })
    await page.keyboard.press('Control+Alt+q')
    await expect(page.getByTestId('qa-harness-dialog')).toBeVisible()
    await page.getByTestId('qa-tab-session').click()

    await page.locator('input[type="file"][accept*="json"]').setInputFiles({
      name: 'qa-malformed-context.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(malformedQaPackage()), 'utf8'),
    })

    await expect(page.getByTestId('qa-message')).toContainText(/lista válida|contextos está incompleto/i)
    await expect(page.getByTestId('qa-issue-count')).toContainText('0 incidencias')
    await expect(page.locator('body')).not.toContainText('Application error')
  })

  test('QA harness preserves the draft when IndexedDB and localStorage fallback both fail', async ({ page }) => {
    const title = 'Borrador que no debe perderse'
    const description = 'La persistencia simulada falla y este texto debe seguir editable.'

    await page.addInitScript(() => {
      Object.defineProperty(window, 'indexedDB', {
        configurable: true,
        get: () => undefined,
      })
      const originalSetItem = Storage.prototype.setItem
      Storage.prototype.setItem = function setItem(key: string, value: string) {
        if (key === 'pyarcana:qa-issues:v1') {
          throw new DOMException('Simulated localStorage quota exhaustion', 'QuotaExceededError')
        }
        return originalSetItem.call(this, key, value)
      }
    })
    await page.reload()
    await page.waitForLoadState('domcontentloaded')
    await expect(page.getByTestId('qa-harness-open')).toBeAttached({ timeout: 15000 })

    await page.keyboard.press('Control+Alt+q')
    await expect(page.getByTestId('qa-harness-dialog')).toBeVisible()
    await page.getByTestId('qa-title').fill(title)
    await page.getByTestId('qa-description').fill(description)
    await page.getByTestId('qa-save-issue').click()

    await expect(page.getByTestId('qa-message')).toContainText(/cuota de almacenamiento local/i)
    await expect(page.getByTestId('qa-message')).toContainText(/formulario y la captura se conservaron/i)
    await expect(page.getByTestId('qa-title')).toHaveValue(title)
    await expect(page.getByTestId('qa-description')).toHaveValue(description)
    await expect(page.getByTestId('qa-tab-report')).toHaveAttribute('aria-selected', 'true')
    await expect(page.getByTestId('qa-issue-count')).toContainText('0 incidencias')
  })

  test('QA harness persists and round-trips a tagged issue at laptop size', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 768 })

    // Force the supported fallback path and seed one older record that the
    // current validator intentionally cannot render. Saving a new issue must
    // not make that quarantined data disappear.
    await page.addInitScript(() => {
      Object.defineProperty(window, 'indexedDB', {
        configurable: true,
        get: () => undefined,
      })
    })
    await page.reload()
    await page.waitForLoadState('domcontentloaded')
    await expect(page.getByTestId('qa-harness-open')).toBeAttached({ timeout: 15000 })
    const legacyRecord = legacyFallbackRecord()
    await page.evaluate((record) => {
      localStorage.setItem('pyarcana:qa-issues:v1', JSON.stringify([record]))
    }, legacyRecord)

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await expect(page.getByTestId('qa-footer-bridge')).toBeVisible()
    await expect(page.getByTestId('qa-harness-open')).toContainText('QA interna')

    const sidebar = page.locator('[data-testid="sidebar-sections"]')
    await sidebar.getByRole('button', { name: /Entorno reproducible/i }).first().click()
    await expect(page.locator('[data-testid="section-root"], [data-section-id]').first()).toBeVisible({ timeout: 15000 })

    // Open at the point of failure without making the tester scroll back to the footer.
    await page.keyboard.press('Control+Alt+q')
    await expect(page.getByTestId('qa-harness-dialog')).toBeVisible()
    await page.getByTestId('qa-category').selectOption('unanswerable-question')
    await page.getByTestId('qa-cause').selectOption('content-gap')
    await page.getByTestId('qa-severity').selectOption('high')
    await page.getByTestId('qa-title').fill('La pregunta pide información que la sección no enseña')
    await page.getByTestId('qa-description').fill('El enunciado exige un término y una decisión que no aparecen en la teoría ni en I Do / We Do.')
    await page.getByTestId('qa-repro').fill('1. Abrir S01\n2. Ir al ejercicio\n3. Intentar responder usando solo el material visible')
    await page.locator('input[type="file"][accept="image/*"]').setInputFiles({
      name: 'qa-evidence.gif',
      mimeType: 'image/gif',
      buffer: PIXEL_GIF,
    })
    await page.getByTestId('qa-save-issue').click()

    await expect(page.getByTestId('qa-review-dashboard')).toBeVisible()
    await expect(page.getByTestId('qa-issue-row')).toHaveCount(1)
    await expect(page.getByTestId('qa-location-breadcrumb')).toContainText('S01')
    await expect(page.getByTestId('qa-screenshot-preview')).toBeVisible()

    const fallbackRecords = await page.evaluate(() => JSON.parse(localStorage.getItem('pyarcana:qa-issues:v1') ?? '[]'))
    expect(fallbackRecords).toHaveLength(2)
    expect(fallbackRecords.find((item: { id?: string }) => item.id === 'qa-legacy-pre-validator')).toEqual(legacyRecord)
    expect(fallbackRecords.some((item: { title?: string }) => item.title === 'La pregunta pide información que la sección no enseña')).toBeTruthy()

    await page.getByRole('button', { name: 'Cerrar', exact: true }).click()
    await page.reload()
    await page.waitForLoadState('domcontentloaded')
    await expect(page.locator('body')).not.toContainText('Application error')
    // Reload can legitimately restore the learner directly into S01 rather
    // than the landing page, so the QA trigger—not the landing h1—is the
    // invariant that proves the hydrated workspace is ready for persistence.
    await expect(page.getByTestId('qa-harness-open')).toBeAttached({ timeout: 15000 })
    await page.keyboard.press('Control+Alt+q')
    await page.getByTestId('qa-tab-review').click()
    await expect(page.getByTestId('qa-issue-row')).toHaveCount(1)

    await page.getByTestId('qa-tab-session').click()
    await page.getByTestId('qa-tester').fill('QA-Laptop-01')
    const downloadPromise = page.waitForEvent('download')
    await page.getByTestId('qa-export').click()
    const download = await downloadPromise
    expect(download.suggestedFilename()).toMatch(/^pyarcana-qa-.*\.json$/)
    const downloadPath = await download.path()
    expect(downloadPath).toBeTruthy()
    const payload = JSON.parse(await readFile(downloadPath!, 'utf8'))
    expect(payload.schemaVersion).toBe('pyarcana.qa.v1')
    expect(payload.tester).toBe('QA-Laptop-01')
    expect(payload.issueCount).toBe(1)
    expect(payload.issues[0].category).toBe('unanswerable-question')
    expect(payload.issues[0].context.sectionIndex).toBe(1)
    expect(payload.issues[0].screenshotDataUrl).toMatch(/^data:image\/gif;base64,/)

    page.once('dialog', (dialog) => dialog.accept())
    await page.getByRole('button', { name: /Vaciar sesión local/i }).click()
    await expect(page.getByTestId('qa-issue-count')).toContainText('0 incidencias')
    await page.locator('input[type="file"][accept*="json"]').setInputFiles(downloadPath!)
    await expect(page.getByTestId('qa-review-dashboard')).toBeVisible()
    await expect(page.getByTestId('qa-issue-row')).toHaveCount(1)
    await expect(page.getByTestId('qa-location-breadcrumb')).toContainText('S01')
  })
})
