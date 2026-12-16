// Check the public lobby and start each eligible pair in a fresh offline page.
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'
import { json } from '../scripts/content-lib.mjs'
import { gameHash } from '../src/core/games.js'

const dir = resolve(process.argv[2] || 'dist-content')
const { apiVersion, pairs } = json(resolve(dir, 'compatibility.json'))
assert.equal(apiVersion, 1)
assert.ok(pairs.length, '请先组装至少一张地图')
const url = pathToFileURL(resolve(dir, 'campus-games.html')).href
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
const failures = []
try {
  for (const { mode, map, eligible, reason } of pairs) {
    const label = mode + ' × ' + map
    const page = await browser.newPage({ offline: true, viewport: { width: 1024, height: 690 } })
    const errors = []
    page.on('pageerror', (err) => errors.push(err.message))
    page.on('request', (req) => {
      if (/^https?:/.test(req.url())) errors.push(req.url())
    })
    try {
      await page.goto(url)
      await page.click('[data-game="' + mode + '"]')
      await page.click('[data-school="' + map + '"]')
      assert.equal(await page.isEnabled('#launch'), eligible)
      if (!eligible) {
        assert.equal(await page.innerText('#hall-info'), reason)
      } else {
        await page.click('#launch')
        await page.waitForSelector('#loader[hidden],#retry', { state: 'attached', timeout: 90000 })
        if (await page.locator('#retry').count()) throw Error(await page.innerText('#loading-box p'))
        assert.equal(new URL(page.url()).hash, gameHash(mode, map))
        assert.equal(await page.getAttribute('body', 'data-screen'), mode)
        assert.equal(await page.locator('#canvas canvas').count(), 1)
        await page.evaluate(
          () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
        )
      }
      assert.deepEqual(errors, [])
      console.log('✓', label, eligible ? '已启动' : '已禁用，' + reason)
    } catch (error) {
      failures.push(label + ' ' + error.message)
    } finally {
      await page.close()
    }
  }
} finally {
  await browser.close()
}
assert.deepEqual(failures, [])
