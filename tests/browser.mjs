import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { preview } from 'vite'

const offline = process.argv.includes('--offline')
const server = offline ? null : await preview({ preview: { host: '127.0.0.1', port: 4192 } })
const url = offline ? pathToFileURL(resolve('campus-games.html')).href : server.resolvedUrls.local[0]
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
const errors = []
const out = '.playtest/' + (offline ? 'offline' : 'public')
mkdirSync(out, { recursive: true })
try {
  const context = await browser.newContext({ viewport: { width: 1190, height: 780 }, offline })
  const page = await context.newPage()
  await page.clock.install()
  page.setDefaultTimeout(45000)
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.message)
  })
  page.on('console', (m) => {
    if (m.type() === 'error') {
      errors.push(m.text().slice(0, 400))
      console.error(errors.at(-1))
    }
  })
  page.on('request', (r) => {
    if (offline && /^http/.test(r.url())) errors.push(r.url().slice(0, 160))
  })
  const ready = async () => {
    await page.waitForSelector('#loader[hidden],#retry', { state: 'attached', timeout: 70000 })
    assert.equal(await page.locator('#retry').count(), 0)
    assert.equal(await page.locator('#canvas canvas').count(), 1)
  }
  const click = (s) => page.locator(s).first().click()
  const shot = async (name) => {
    await page.waitForTimeout(240)
    await page.screenshot({ path: out + '/' + name + '.jpg', quality: 90 })
  }
  const save = async (selector, name) => {
    const got = page.waitForEvent('download')
    await click(selector)
    const file = await got
    await file.saveAs(out + '/' + name)
    return out + '/' + name
  }
  // Derive the expected list from source files independently of Vite's registry.
  const available = readdirSync('src/maps', { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .flatMap(({ name }) => {
      const root = 'src/maps/' + name + '/'
      const bundled = existsSync(root + 'scene.js') || existsSync(root + 'model.glb')
      if (!bundled && !(offline && existsSync(root + 'local/scene.js'))) return []
      return [JSON.parse(readFileSync(root + 'map.json', 'utf8'))]
    })
  const ids = available.map((map) => map.id).sort()
  for (const id of ['whu', 'zgca']) assert.ok(ids.includes(id), '缺少内置校园 ' + id)
  const hasLocal = offline && existsSync('src/maps/zgca/local/scene.js')
  const campus = process.env.PLAYTEST_CAMPUS || (hasLocal ? 'zgca' : 'whu')
  const byId = new Map(available.map((map) => [map.id, map]))
  assert.ok(byId.has(campus), '找不到测试校园 ' + campus)
  const expected = (id) => byId.get(id).places.length
  await page.goto(url)
  await page.waitForSelector('#launch')
  assert.equal(await page.title(), '校园游戏 · Campus Games')
  await page.evaluate(async () => {
    // A standalone copy must also load its tab icon without a sibling assets directory.
    const favicon = new Image()
    favicon.src = document.querySelector('link[rel="icon"]').href
    const logos = [
      favicon,
      document.querySelector('.hall-logo img'),
      document.querySelector('#brand img'),
    ]
    await Promise.all(logos.map((image) => image.decode()))
  })
  const cards = await page
    .locator('[data-school]')
    .evaluateAll((els) => els.map((el) => el.dataset.school))
  assert.deepEqual([...cards].sort(), ids)
  assert.deepEqual(
    cards.map((id) => byId.get(id).order),
    available.map((map) => map.order).sort((a, b) => a - b),
  )
  await click('[data-game="explore"]')
  await click('[data-school="' + campus + '"]')
  await click('#launch')
  await ready()
  assert.equal(await page.locator('#school span').textContent(), byId.get(campus).name)
  assert.equal(await page.locator('#list .place').count(), expected(campus))
  await click('#school')
  assert.deepEqual(
    await page.locator('[data-campus]').evaluateAll((els) => els.map((el) => el.dataset.campus)),
    cards,
  )
  await click('#close')
  await shot('campus')
  // Panning, scaling and moving the panel must leave the main camera untouched.
  const mainPosition = await page.locator('#coords').textContent()
  const mini = page.locator('#mini canvas')
  const bitmap = () => mini.evaluate((el) => el.toDataURL())
  const startImage = await bitmap()
  const drag = async (el, dx, dy) => {
    const { x, y, width, height } = await el.boundingBox()
    await page.mouse.move(x + width / 2, y + height / 2)
    await page.mouse.down()
    await page.mouse.move(x + width / 2 + dx, y + height / 2 + dy, { steps: 4 })
    await page.mouse.up()
  }
  await drag(mini, 30, -18)
  assert.ok(await page.isVisible('#mini-follow'))
  assert.ok((await bitmap()) !== startImage)
  await click('#mini-follow')
  const centered = await bitmap()
  await click('#mini-plus')
  assert.ok((await bitmap()) !== centered)
  await click('#mini-minus')
  const original = await mini.boundingBox()
  await drag(page.locator('#mini-move'), -120, -40)
  assert.ok((await mini.boundingBox()).x < original.x - 100)
  await click('#mini-move')
  assert.equal((await mini.boundingBox()).x, original.x)
  await page.keyboard.press('m')
  assert.ok((await mini.boundingBox()).width > original.width)
  await drag(mini, -44, 20)
  await page.mouse.wheel(0, -160)
  await page.waitForTimeout(150)
  assert.equal(await page.locator('#coords').textContent(), mainPosition)
  await click('#mini-follow')
  await page.keyboard.press('Escape')
  await page.waitForSelector('#expand[aria-expanded=false]')
  console.log('初始地图、地标和小地图拖动缩放检查通过')
  await click('#layers')
  await click('[data-style="clay"]')
  await click('[data-key="collision"]')
  await shot('clay')
  await click('[data-style="wire"]')
  await click('[data-key="trees"]')
  await shot('wire')
  await click('#restore')
  await click('#layers')
  await click('#add')
  await page.mouse.click(645, 421)
  await page.fill('#comment', '台阶 · 校正 <strong>示例</strong>')
  await click('#save')
  assert.equal(await page.locator('.record strong').count(), 0)
  const notes = await save('#export', 'review.json')
  const obj = JSON.parse(readFileSync(notes, 'utf8'))
  assert.equal(obj.map, campus)
  assert.equal(obj.notes.length, 1)
  await page.setInputFiles('#file', notes)
  await click('[data-go]')
  await click('#editor')
  await click('#newPlace')
  await page.fill('#place-name', '测试视角')
  await click('#commit')
  await ready()
  await page.fill('#search input', '测试视角')
  assert.equal(await page.locator('#list .place').count(), 1)
  await click('#editor')
  await click('#newBox')
  await page.selectOption('#kind', 'door')
  await click('#commit')
  await ready()
  await click('#editor')
  const config = await save('#savemap', 'map.json')
  assert.equal(JSON.parse(readFileSync(config, 'utf8')).objects[0].type, 'door')
  page.on('dialog', (d) => d.accept())
  await click('#clear')
  await ready()
  await click('#editor')
  await page.setInputFiles('#infile', config)
  await page.waitForSelector('#popup[hidden]', { state: 'attached', timeout: 8000 })
  await ready()
  await click('#editor')
  await page.waitForSelector('#objectEdit')
  await click('#clear')
  await ready()
  console.log('图层、标注与配置往返通过')
  await click('#list .place')
  await click('[data-mode="walk"]')
  await shot('walk')
  const current = () => page.locator('#coords').textContent()
  const before = await current()
  assert.match(await page.locator('#hint').innerText(), /空格跳跃/)
  // Sample the actual jump at its apex and after landing, even under software rendering.
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 5000))
  await page.keyboard.down('Space')
  await page.clock.fastForward(300)
  assert.notEqual(await current(), before)
  await page.clock.fastForward(400)
  assert.equal(await current(), before)
  // A second keydown without a keyup is an OS auto-repeat.
  await page.keyboard.down('Space')
  await page.clock.fastForward(300)
  assert.equal(await current(), before)
  await page.keyboard.up('Space')
  await page.clock.resume()
  await page.keyboard.press('3')
  await page.keyboard.press('Space')
  assert.equal(await page.getAttribute('[data-mode="fly"]', 'aria-pressed'), 'true')
  await page.keyboard.press('2')
  await page.focus('#search input')
  await page.keyboard.press('Space')
  assert.equal(await page.inputValue('#search input'), ' ')
  await page.fill('#search input', '')
  await page.keyboard.press('Escape')
  assert.equal(await current(), before)
  await page.keyboard.down('w')
  await page.waitForFunction((start) => document.querySelector('#coords').textContent !== start, before)
  await page.keyboard.up('w')
  assert.notEqual(await current(), before)
  await click('[data-mode="fly"]')
  const low = await current()
  await page.keyboard.down('e')
  await page.waitForFunction((start) => document.querySelector('#coords').textContent !== start, low)
  await page.keyboard.up('e')
  await click('#school')
  await click('[data-campus="whu"]')
  await ready()
  assert.match(await page.locator('#school').innerText(), /武汉大学/)
  assert.equal(await page.locator('#list .place').count(), expected('whu'))
  await shot('whu')
  await page.fill('#search input', '樱花大道')
  await click('#list .place')
  await click('[data-mode="walk"]')
  await shot('cherry')
  await click('#notes')
  if (campus !== 'whu') {
    assert.equal(await page.locator('.record').count(), 0)
    await click('#school')
    await click('[data-campus="' + campus + '"]')
    await ready()
    await click('#notes')
  }
  assert.equal(await page.locator('.record').count(), 1)
  await click('[data-delete]')
  await click('#notes')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(250)
  await page.waitForSelector('#unfold')
  await shot('mobile')
  await click('#unfold')
  await click('#list .place')
  await click('[data-mode="walk"]')
  const overflow = await page.evaluate(
    () =>
      Array.from(document.querySelectorAll('header button, nav button')).filter(
        (b) =>
          b.offsetWidth &&
          (b.getBoundingClientRect().left < 0 || b.getBoundingClientRect().right > innerWidth),
      ).length,
  )
  assert.equal(overflow, 0)
  await click('#brand')
  await click('[data-game="royale"]')
  await click('#launch')
  await page.waitForSelector('#match #resume', { timeout: 75000 })
  assert.equal(await page.locator('#alive').innerText(), '12')
  await click('#resume')
  await page.mouse.click(150, 316)
  await page.keyboard.press('j')
  await page.waitForFunction(() => Number(document.querySelector('.power strong').textContent) < 16)
  await page.keyboard.press('p')
  await click('#restart')
  await page.waitForSelector('.ready #resume')
  await click('#leave-game')
  await page.waitForSelector('#launch')
  assert.equal(await page.locator('#match').count(), 0)
  console.log('首页、光圈对决、暂停和重开检查通过')
  // The primary test campus and WHU have detailed checks above. Open each remaining campus too.
  for (const map of available) {
    if (map.id === 'whu' || map.id === campus) continue
    await click('[data-game="explore"]')
    await click('[data-school="' + map.id + '"]')
    await click('#launch')
    await ready()
    assert.equal(await page.locator('#school span').textContent(), map.name)
    assert.equal(await page.locator('#list .place').count(), map.places.length)
    await click('#brand')
    await page.waitForSelector('#launch')
    console.log('新增校园加载通过', map.id)
  }
  await page.close()
  // Double-clicking either index.html must reach a self-contained page without HTTP.
  const direct = await browser.newPage({ offline: true })
  direct.on('pageerror', (err) => errors.push(err.message))
  direct.on('request', (req) => {
    if (/^https?:/.test(req.url())) errors.push(req.url().slice(0, 160))
  })
  const folder = offline ? '.' : 'dist'
  await direct.goto(pathToFileURL(resolve(folder, 'index.html')).href + '#whu', {
    waitUntil: 'commit',
  })
  await direct.waitForSelector('#loader[hidden]', { state: 'attached' })
  assert.equal(direct.url(), pathToFileURL(resolve(folder, 'campus-games.html')).href + '#whu')
  assert.equal(await direct.locator('#list .place').count(), expected('whu'))
  await direct.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === 'webgl2' ? null : original.call(this, type, ...args)
    }
  })
  await direct.reload()
  await direct.waitForSelector('#retry')
  assert.match(await direct.locator('#loading-box p').innerText(), /WebGL 2/)
  await direct.getByRole('button', { name: '看校园平面图' }).click()
  await direct.waitForFunction(() => document.querySelector('#loader img')?.naturalWidth > 0)
  await direct.locator('#loading-actions').getByText('北京中关村学院').click()
  await direct.waitForFunction(() => document.querySelector('#loader img')?.naturalWidth > 0)
  assert.match(await direct.locator('#loading-box h2').innerText(), /北京中关村学院/)
  await direct.close()
  assert.deepEqual(errors, [])
  console.log(
    '通过',
    offline ? '断网单文件' : '静态网站',
    '浏览、标注、窄屏、双击入口和无 WebGL 平面图检查',
    hasLocal ? '含两校切换' : '',
  )
} finally {
  await browser.close()
  if (server) await new Promise((done) => server.httpServer.close(done))
}
