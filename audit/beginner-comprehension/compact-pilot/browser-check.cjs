const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const { pathToFileURL } = require('node:url')
const { chromium } = require('playwright')
const source = fs.readFileSync(path.join(__dirname, '../../../src/lib/course/sections/s01-setup.ts'), 'utf8')
const quotations = [...source.matchAll(/^\s*"((?:De ahí sale|Para llegar ahí|La cuarta pieza).+)",$/gm)].map(m => m[1].replace(/\*\*|`/g, ''))
assert.equal(quotations.length, 3)

async function main() {
  const browser = await chromium.launch(process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {})
  const results = []
  try {
    const page = await browser.newPage()
    for (const width of [320,390,640,1363]) {
      for (const colorScheme of ['light','dark']) {
        await page.setViewportSize({width,height:800})
        await page.emulateMedia({colorScheme,reducedMotion:'reduce'})
        await page.goto(pathToFileURL(path.resolve(process.env.PILOT_HTML || path.join(__dirname, 'index.html'))).href)
        const diagrams = page.locator('main figure')
        assert.equal(await diagrams.count(), 3)
        for (const [index, figure] of (await diagrams.all()).entries()) {
          assert.equal(await figure.evaluate(element => element.previousElementSibling.textContent), quotations[index])
          const geometry = await figure.evaluate(element => {
            const box = element.getBoundingClientRect()
            return [...element.querySelectorAll('svg text')].map(text => {
              const t = text.getBoundingClientRect()
              return { label:text.textContent, fits:t.left >= box.left && t.right <= box.right, size:t.height }
            })
          })
          assert.ok(geometry.every(t => t.fits && t.size >= 10), JSON.stringify(geometry))
        }
        const baseline = page.locator('#compare')
        const main = page.locator('main')
        await baseline.focus()
        await page.keyboard.press('Space')
        assert.equal(await baseline.getAttribute('aria-pressed'), 'true')
        assert.equal(await page.locator('figure:visible').count(), 0)
        const originalHeight = Math.round(await main.evaluate(el => el.getBoundingClientRect().height))
        await page.keyboard.press('Space')
        assert.equal(await page.locator('figure:visible').count(), 3)
        const compactHeight = Math.round(await main.evaluate(el => el.getBoundingClientRect().height))
        for (const disclosure of await page.locator('summary').all()) {
          await disclosure.focus()
          await page.keyboard.press('Enter')
          assert.equal(await disclosure.evaluate(x => x.parentElement.open), true)
          assert.equal(await disclosure.evaluate(x => x.parentElement.scrollWidth - x.parentElement.clientWidth), 0)
          await page.keyboard.press('Enter')
          assert.equal(await disclosure.evaluate(x => x.parentElement.open), false)
        }
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
        assert.equal(overflow, 0)
        results.push({width, colorScheme, originalHeight, compactHeight, addedHeight:compactHeight-originalHeight})
      }
    }
      console.log(JSON.stringify(results))
  } finally {
    await browser.close()
  }
}
main().catch(error => { console.error(error); process.exitCode=1 })
