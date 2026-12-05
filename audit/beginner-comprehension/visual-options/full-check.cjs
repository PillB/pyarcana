const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const { pathToFileURL } = require('node:url')
const path = require('node:path')
const { chromium } = require('playwright')

async function sweep(page, theme) {
  const results = await page.evaluate(() => {
    const failures = []
    state.filtered = rows
    for (let i = 0; i < rows.length; i++) {
      state.position = i
      render()
      const row = rows[i]
      const width = document.documentElement.scrollWidth
      if (width > innerWidth || $('original').textContent !== row.text || $('gallery').children.length !== 3) {
        failures.push({ anchor: key(row), width, viewport: innerWidth, options: $('gallery').children.length })
      }
    }
    return { failures, rows: rows.length }
  })
  assert.equal(results.rows, 1065, `${theme}: wrong atlas denominator`)
  assert.deepEqual(results.failures, [], `${theme}: reflow, exact source or option-count failure at named anchors`)
  console.log(`PASS ${theme}: all ${results.rows} paragraphs, 320px, exact source, three cards`)
}

async function verifyChoices(page) {
  await page.reload()
  await page.locator('#curated-only').focus()
  await page.keyboard.press('Enter')
  assert.match(await page.locator('#status').innerText(), /1 de 7 coincidencias/)
  const samples = [
    [/S02-T1-A/, /None NoneType/],
    [/S02-T2-B/, /True False True/],
    [/S03.*bloque 1, párrafo 1/, /None False pedir dato/],
    [/S15.*bloque 1, párrafo 3/, /float64 15.75/],
  ]
  for (let index = 0; index < 3; index++) await page.locator('#next').click()
  for (const [index, [anchor, output]] of samples.entries()) {
    if (index) await page.locator('#next').click()
    assert.match(await page.locator('#meta').innerText(), anchor)
    assert.equal(await page.getByRole('table').count(), 1, String(anchor))
    assert.match(await page.locator('.visual pre').last().innerText(), output, String(anchor))
  }
  for (let index = 0; index < 3; index++) await page.locator('#previous').click()
  await page.getByText('Comprobar predicción').focus()
  await page.keyboard.press('Enter')
  assert.equal(await page.locator('.visual details').getAttribute('open'), '')
  await page.getByRole('radio').first().focus()
  await page.keyboard.press('Space')
  await page.keyboard.press('ArrowRight')
  assert.equal(await page.getByRole('radio').nth(1).isChecked(), true, 'native arrow did not select second design')
  await page.locator('#disposition').focus()
  await page.keyboard.press('Enter')
  assert.equal(await page.getByRole('radio', { checked: true }).count(), 0)
  await page.locator('#next').click()
  await page.locator('#previous').click()
  assert.equal(await page.locator('#disposition').getAttribute('aria-pressed'), 'true')
  const event = page.waitForEvent('download')
  await page.locator('#export').click()
  const choices = JSON.parse(await fs.readFile(await (await event).path(), 'utf8'))
  assert.equal(choices.schemaVersion, 2)
  assert.equal(choices.designRevision, 4)
  assert.equal(choices.choices['S02/B4/P2'], 'text-only')
  console.log('PASS curated filter, semantic table, keyboard reveal/radios, opt-out persistence and export')
}

async function verifyNavigation(page) {
  await page.reload()
  await page.locator('#navigation-only').click()
  assert.match(await page.locator('#status').innerText(), /1 de 48/)
  assert.equal(await page.locator('#section option').count(), 9, 'only sections with eligible anchors should appear')
  const observed = new Set()
  for (let index = 0; index < 48; index++) {
    const actual = await page.evaluate(() => key(state.filtered[state.position]))
    observed.add(actual)
    assert.equal(await page.locator('.option').count(), 3, actual)
    assert.equal(await page.locator('.walkthrough li').count() >= 2, true, actual)
    assert.match(await page.locator('.option').nth(1).innerText(), /estados de ejemplo/, actual)
    assert.equal(await page.locator('.visual summary').count(), 1, actual)
    if (index < 47) await page.locator('#next').click()
  }
  const expected = await page.evaluate(() => navigation.queue)
  assert.deepEqual([...observed], expected, 'navigation must show the 48 audited anchors in exact order')
  await page.locator('#search').fill('z9e083ef-no-result')
  assert.equal(await page.locator('#section').isDisabled(), true, 'empty results must not leave stale section options')
  await page.locator('#search').fill('')
  assert.match(await page.locator('#status').innerText(), /1 de 48/)
  await page.locator('#section').selectOption('S13')
  assert.match(await page.locator('#status').innerText(), /1 de 4.*S13/)
  await page.getByRole('radio').first().focus()
  await page.keyboard.press('Space')
  await page.locator('#next').click()
  await page.locator('#previous').click()
  assert.equal(await page.getByRole('radio').first().isChecked(), true, 'navigation option lost across adjacent anchors')
  await page.locator('#media-only').click()
  assert.match(await page.locator('#status').innerText(), /1 de 38/)
  assert.match(await page.locator('#existing').innerText(), /Figura existente/)
  console.log('PASS 48 exact navigation anchors, three specific options each, empty recovery, choice persistence, 38 figure blocks')
}

async function verifySourceDesigns(page) {
  await page.reload()
  await page.locator('#source-only').click()
  assert.match(await page.locator('#status').innerText(), /1 de 1010/)
  const verification = await page.evaluate(() => {
    const bad = []
    for (const row of state.filtered) {
      const result = SourceDesigns.inspect(row.text)
      if (!result.evidence || result.sentences.some(segment => !row.text.includes(segment.body)) ||
          result.literals.some(literal => !row.text.includes(literal))) bad.push(key(row))
    }
    return { bad, profiles: Object.keys(profiles).length, tableAnchors: sourceTables.size }
  })
  assert.deepEqual(verification, { bad: [], profiles: 120, tableAnchors: 8 })
  await page.locator('#section').selectOption('S13')
  await page.locator('#block').selectOption('15')
  await page.locator('#paragraph').selectOption('4')
  assert.equal(await page.getByRole('table').locator('tbody tr').count(), 5, 'separator-only anchor must recover all five rules')
  assert.match(await page.getByRole('table').innerText(), /invalid_input[\s\S]*accept_pair/)
  await page.getByLabel('Elegir fila').selectOption('4')
  assert.match(await page.locator('.option dl').innerText(), /Estado[\s\S]*accept_pair/i)
  assert.match(await page.locator('.option').last().innerText(), /score inválido/)
  assert.doesNotMatch(await page.locator('#gallery').innerText(), /\|---\|/)
  await page.locator('#section').selectOption('S01')
  await page.locator('#block').selectOption('7')
  await page.locator('#paragraph').selectOption('2')
  const term = page.locator('.literal').filter({hasText: 'python -m pip freeze'})
  await term.focus()
  await page.keyboard.press('Enter')
  assert.match(await page.locator('.source-context mark').innerText(), /requirements\.txt/)
  const practice = page.getByRole('button', {name:'Practicar sin pistas'})
  await practice.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog', {name:'Recuerdo activo'})
  assert.equal(await dialog.isVisible(), true)
  assert.equal(await dialog.locator('details').getAttribute('open'), null)
  await dialog.locator('summary').focus()
  await page.keyboard.press('Enter')
  assert.equal(await dialog.locator('details').getAttribute('open'), '')
  await page.keyboard.press('Escape')
  assert.equal(await dialog.isVisible(), false)
  assert.equal(await practice.evaluate(button=>document.activeElement===button), true, 'closing recall must restore focus')
  console.log('PASS 1,010 exact-source aids, 120 profiles, both tables, keyboard term explorer and recall')
}

async function main() {
  const browser = await chromium.launch(process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {})
  try {
    for (const colorScheme of ['light', 'dark']) {
      const page = await browser.newPage({
        viewport: { width: 320, height: 900 }, colorScheme, reducedMotion: 'reduce', acceptDownloads: true,
      })
      const requests = []
      const errors = []
      page.on('request', req => { if (!req.url().startsWith('file:')) requests.push(req.url()) })
      page.on('pageerror', err => errors.push(err.message))
      await page.goto(pathToFileURL(process.env.ATLAS_HTML || path.join(__dirname, 'index.html')).href)
      await sweep(page, colorScheme)
      if (colorScheme === 'light') {
        await verifyChoices(page)
        await verifyNavigation(page)
        await verifySourceDesigns(page)
      }
      assert.deepEqual(requests, [], 'offline atlas made an external request')
      assert.deepEqual(errors, [], 'atlas emitted JavaScript errors')
      await page.close()
    }
  } finally {
    await browser.close()
  }
}

main().catch(error => { console.error(error); process.exitCode = 1 })
