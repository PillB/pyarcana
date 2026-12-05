const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs/promises')
const { chromium } = require('playwright')

async function main() {
  const browser = await chromium.launch(process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {})
  try {
    for (const width of [320, 390, 768, 1363]) {
      const context = await browser.newContext({ viewport: { width, height: 900 }, acceptDownloads: true, reducedMotion: 'reduce' })
      const page = await context.newPage()
      const errors = []
      const outbound = []
      page.on('pageerror', error => errors.push(error.message))
      page.on('request', request => { if (!request.url().startsWith('file:')) outbound.push(request.url()) })
      await page.goto('file://' + path.resolve(__dirname, 'index.html'))
      assert.match(await page.locator('#status').innerText(), /1 de 128/)
      assert.equal(await page.locator('.option').count(), 3)
      assert.equal(await page.getByRole('radio').count(), 3)
      assert.equal(await page.locator('#section option').count(), 15)
      const coverage = await page.evaluate(() => {
        const records = JSON.parse(document.querySelector('#data').textContent)
        return { records: records.length, blocks: new Set(records.map(row => row.section + row.block)).size, subtopics: new Set(records.filter(row => row.subtopic !== 'Bloque de apoyo').map(row => row.subtopic)).size }
      })
      assert.deepEqual(coverage, { records: 1065, blocks: 303, subtopics: 120 })
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `horizontal overflow at ${width}`)
      await page.locator('#next').click()
      assert.match(await page.locator('#status').innerText(), /2 de 128/)
      assert.match(await page.locator('.option').first().innerText(), /Nairobi/)
      assert.equal(await page.locator('.option .tile').count() >= 3, true)
      await page.locator('.option input[value="1"]').check()
      assert.equal(await page.locator('.option input[value="1"]').isChecked(), true)
      await page.locator('#search').fill('Mars Climate Orbiter')
      assert.match(await page.locator('#status').innerText(), /de \d+ coincidencias/)
      await page.locator('#search').fill('')
      await page.locator('#block').selectOption('7')
      await page.locator('#paragraph').selectOption('2')
      const fragments = await page.evaluate(() => SourceDesigns.inspect(rows.find(row => row.section === 'S01' && row.block === 7 && row.paragraph === 2).text).sentences.map(x => x.body))
      assert.equal(fragments.some(text => /requirements\.\s+txt/.test(text)), false, 'a filename was split into invalid fragments')
      const commandProbe = await page.evaluate(() => SourceDesigns.inspect('Primero ejecuta `python -m pip freeze > requirements.txt`. Después comprueba la salida.').sentences.map(x => x.body))
      assert.equal(commandProbe.some(text => /`python -m pip freeze > requirements\.txt`/.test(text)), true, 'the command must survive as a whole literal span')
      await page.locator('#search').fill('ninguna coincidencia seguramente jamás')
      assert.equal(await page.locator('#previous').isDisabled(), true)
      assert.equal(await page.locator('#next').isDisabled(), true)
      await page.locator('#search').fill('')
      await page.locator('#section').selectOption('S15')
      assert.match(await page.locator('#meta').innerText(), /S15/)
      assert.equal(await page.locator('.option').count(), 3)
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `S15 overflow at ${width}`)
      const downloadPromise = page.waitForEvent('download')
      await page.locator('#export').click()
      const download = await downloadPromise
      assert.equal(download.suggestedFilename(), 'pyarcana-elecciones-visuales.json')
      const saved = JSON.parse(await fs.readFile(await download.path(), 'utf8'))
      assert.equal(saved.choices['S01/B1/P2'], 1)
      assert.deepEqual(errors, [])
      assert.deepEqual(outbound, [])
      await context.close()
      console.log(`PASS ${width}px: navigation, 3 variants, search, export, accessibility names, no overflow/network`)
    }
  } finally { await browser.close() }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
