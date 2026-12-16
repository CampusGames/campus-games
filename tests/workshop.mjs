// Exercise the same public commands that an independent map and mode author will use.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'

const work = mkdtempSync(join(tmpdir(), 'campus-content-'))
const map = join(work, 'map-ginkgo')
const mode = join(work, 'mode-hunt')
const lock = join(work, 'community', 'official.lock.json')
const next = join(work, 'community', 'next.lock.json')
const out = join(work, 'dist-content')
const run = (script, ...args) =>
  execFileSync(process.execPath, [resolve('scripts/' + script + '.mjs'), ...args], {
    cwd: work,
    stdio: 'pipe',
  })
const build = (...args) => run('compose', 'build', ...args)
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
try {
  mkdirSync(join(work, 'community'))
  for (const [kind, dir, id] of [
    ['map', map, 'ginkgo'],
    ['mode', mode, 'hunt'],
  ]) {
    run('export-content', kind, 'template', dir)
    execFileSync(process.execPath, ['creator.mjs', 'rename', id], { cwd: dir })
  }
  run('compose', 'lock', lock, map, mode)
  build(lock)
  const page = await browser.newPage({ offline: true, viewport: { width: 390, height: 820 } })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push(r.url())
  })
  const url = pathToFileURL(join(out, 'campus-games.html')).href
  const open = async () => {
    await page.goto('about:blank')
    await page.goto(url)
    await page.waitForSelector('#launch')
  }
  const pairs = () => JSON.parse(readFileSync(join(out, 'compatibility.json'), 'utf8')).pairs
  assert.deepEqual(pairs(), [
    { mode: 'explore', map: 'ginkgo', eligible: true, reason: '' },
    { mode: 'hunt', map: 'ginkgo', eligible: true, reason: '' },
  ])
  await open()
  assert.deepEqual(await page.locator('[data-game]').allTextContents(), ['校园漫游', '校园寻宝'])
  assert.deepEqual(
    await page.locator('[data-school]').evaluateAll((nodes) => nodes.map((n) => n.dataset.school)),
    ['ginkgo'],
  )
  await page.click('[data-game="hunt"]')
  await page.click('#launch')
  await page.waitForSelector('.campus-hunt')
  assert.equal(new URL(page.url()).hash, '#play/hunt/ginkgo')
  for (let i = 0; i < 5 && !(await page.getByText('全部找到了！').count()); i++) {
    await page.locator('.campus-hunt section button:enabled').first().click()
  }
  assert.ok(await page.getByText('全部找到了！').isVisible())
  await page.locator('.campus-hunt > div button').click()
  assert.equal(await page.locator('.campus-hunt').count(), 0)
  console.log('✓ 独立模板改名、按清单组装、断网游玩和退出')
  const manifest = join(mode, 'src/modes/hunt/mode.json')
  const source = readFileSync(manifest, 'utf8')
  const meta = join(mode, 'package.json')
  const old = readFileSync(meta, 'utf8')
  const version = JSON.parse(source)
  version.name = '新版寻宝'
  version.requires.minPlaces = 3
  writeFileSync(manifest, JSON.stringify(version))
  writeFileSync(meta, JSON.stringify({ ...JSON.parse(old), version: '1.1.0' }))
  assert.throws(() => build(lock), /锁定/)
  await open()
  assert.equal(await page.locator('[data-game="hunt"]').innerText(), '校园寻宝')
  run('compose', 'lock', next, map, mode)
  build(next)
  await open()
  assert.equal(await page.locator('[data-game="hunt"]').innerText(), '新版寻宝')
  await page.click('[data-game="hunt"]')
  assert.ok(await page.isDisabled('#launch'))
  assert.match(await page.locator('#hall-info').innerText(), /3 个地标/)
  assert.equal(pairs()[1].eligible, false)
  assert.equal(pairs()[1].reason, await page.innerText('#hall-info'))
  console.log('✓ 原版本拒绝漂移，更新版本后校验地标要求')
  writeFileSync(meta, old)
  writeFileSync(manifest, source)
  build(lock)
  await open()
  assert.equal(await page.locator('[data-game="hunt"]').innerText(), '校园寻宝')
  build(map)
  await open()
  assert.equal(pairs().length, 1)
  assert.deepEqual(await page.locator('[data-game]').allTextContents(), ['校园漫游'])
  assert.deepEqual(errors, [])
  console.log('✓ 恢复原版本、移除独立玩法、无外部请求')
} finally {
  await browser.close()
  rmSync(work, { recursive: true, force: true })
}
