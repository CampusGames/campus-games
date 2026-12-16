import { sources, workSource } from '../scripts/sources.mjs'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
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
  const context = await browser.newContext({
    viewport: { width: 1190, height: 780 },
    offline,
    hasTouch: offline,
  })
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
  const available = sources('map').flatMap(({ src, local }) => {
    const root = src + '/'
    const bundled = existsSync(root + 'scene.js') || existsSync(root + 'model.glb')
    if (!bundled && !(offline && existsSync(local + '/scene.js'))) return []
    const map = JSON.parse(readFileSync(root + 'map.json', 'utf8'))
    if (offline && existsSync(local + '/scene.js') && existsSync(local + '/places.json')) {
      const extra = JSON.parse(readFileSync(local + '/places.json', 'utf8'))
      const known = new Set(map.places.map((place) => place.id))
      map.places.push(...extra.filter((place) => !known.has(place.id)))
    }
    return [map]
  })
  const ids = available.map((map) => map.id).sort()
  for (const id of ['whu', 'zgca']) assert.ok(ids.includes(id), '缺少官方校园 ' + id)
  const hasLocal = offline && existsSync('src/maps/zgca/local/scene.js')
  const campus = process.env.PLAYTEST_CAMPUS || (hasLocal ? 'zgca' : 'whu')
  const byId = new Map(available.map((map) => [map.id, map]))
  assert.ok(byId.has(campus), '找不到测试校园 ' + campus)
  const expected = (id) => byId.get(id).places.length
  if (!offline) {
    // Inspect the first paint without letting the entry module choose a screen.
    const shell = await browser.newPage()
    await shell.clock.install()
    await shell.route('**/*.js', (route) =>
      route.fulfill({ contentType: 'application/javascript', body: '' }),
    )
    await shell.goto(url)
    assert.ok(await shell.isVisible('#lobby'))
    assert.ok(await shell.isHidden('header'))
    assert.ok(await shell.isHidden('#viewport'))
    await shell.clock.fastForward(12500)
    assert.ok(await shell.isVisible('#loading-actions button'))
    await shell.close()
  }
  await page.goto(url)
  await page.waitForSelector('#launch')
  // A player upgrading from the old editor must see the published campus, even with a valid saved draft.
  const draft = structuredClone(byId.get(campus))
  draft.name = '旧版地图草稿'
  draft.places[0].name = '旧版草稿地标'
  await page.evaluate((map) => {
    for (const variant of ['standard', 'local']) {
      localStorage.setItem('ucs.draft.v1.' + map.id + '.' + variant, JSON.stringify(map))
      const note = {
        id: 'old',
        category: '其他',
        text: '旧版私人标注',
        point: map.home.target,
        pose: { mode: 'orbit', x: 0, y: 30, z: 10, yaw: 0, pitch: -1, radius: 30 },
        fov: 52,
      }
      localStorage.setItem(
        'ucs.review.v1.' + map.id + '.' + variant,
        JSON.stringify({ version: 1, map: map.id, variant, notes: [note] }),
      )
    }
  }, draft)
  const saved = await page.evaluate(() => JSON.stringify(localStorage))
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
  const firstMode = page.locator('[data-game]').first()
  assert.equal(await firstMode.getAttribute('data-game'), 'explore')
  assert.equal(await firstMode.getAttribute('aria-pressed'), 'true')
  const modeLabel = page.locator('header .explore-mode')
  assert.ok(await modeLabel.isHidden())
  assert.equal(await page.locator('#launch span').textContent(), '进入校园')
  await click('#hall-guide')
  assert.match(await page.innerText('#dialog'), /下降 \/ 上升（环绕、飞行）\s*Q \/ E/)
  await click('#close')
  await click('[data-school="' + campus + '"]')
  await click('#launch')
  assert.ok(await page.isHidden('#loading-actions'), '正常加载时不应显示切换校园按钮')
  await ready()
  assert.ok(await modeLabel.isVisible())
  assert.equal(await modeLabel.innerText(), '校园漫游')
  assert.equal(await page.locator('#school span').textContent(), byId.get(campus).name)
  assert.equal(await page.locator('#list .place').count(), expected(campus))
  assert.doesNotMatch(await page.textContent('#list'), /旧版草稿地标/)
  assert.equal(await page.locator('#labels .label').count(), expected(campus))
  assert.equal(await page.locator('#local-tools, #editor, .label.issue').count(), 0)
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
  const height = async () => Number((await page.textContent('#coords')).split(/\s+/)[3])
  const checkLift = async (direction, action) => {
    const start = await height()
    await action()
    await page.waitForFunction(
      ([y, sign]) =>
        (Number(document.querySelector('#coords').textContent.split(/\s+/)[3]) - y) * sign > 0,
      [start, direction],
    )
  }
  assert.match(await page.textContent('#hint'), /Q 下降 · E 上升/)
  assert.match(await page.textContent('#hint'), /Shift 加速/)
  await checkLift(1, () => page.keyboard.down('e'))
  await page.keyboard.up('e')
  await checkLift(-1, () => page.keyboard.down('q'))
  await page.keyboard.up('q')
  await checkLift(1, () => click('#lift [data-dir="1"]'))
  await checkLift(-1, () => click('#lift [data-dir="-1"]'))
  await click('#home')
  await page.waitForFunction(
    (pos) => document.querySelector('#coords').textContent === pos,
    mainPosition,
  )
  console.log('环绕视角按键和按钮升降通过')
  const toolbar = page.locator('header .right button')
  const checkToolbar = async () => {
    assert.deepEqual(await toolbar.allInnerTexts(), ['查看', '修改'])
    assert.ok(await page.isHidden('#popup'))
    assert.ok(await page.isVisible('header #photo'))
    assert.ok(await page.isVisible('header #help'))
    assert.equal(
      await page.isVisible('header #full'),
      await page.evaluate(() => document.fullscreenEnabled),
    )
  }
  await checkToolbar()
  const screenshot = await save('#photo', 'scene.png')
  assert.equal(readFileSync(screenshot).subarray(1, 4).toString(), 'PNG')
  await click('#help')
  assert.ok(await page.isVisible('#saveview'))
  await click('#close')
  await page.keyboard.press('l')
  assert.equal(await page.locator('[data-key="notes"]').count(), 0)
  await click('[data-style="clay"]')
  await click('[data-key="collision"]')
  await shot('clay')
  await click('[data-style="wire"]')
  await click('[data-key="trees"]')
  await shot('wire')
  assert.ok(await page.isHidden('#restore'))
  await click('#view-options summary')
  await click('#restore')
  await click('#contribute')
  assert.ok(await page.isHidden('#popup'))
  assert.ok(await page.isVisible('#placement'))
  await click('#layers')
  assert.ok(await page.isHidden('#placement'))
  await page.keyboard.press('n')
  await page.mouse.click(645, 421)
  assert.ok(await page.isHidden('.consent'))
  assert.equal(await page.locator('#save').count(), 0)
  const guide = page.locator('#material-guide')
  assert.match(await page.textContent('#material-tip'), /照片.*短视频.*平面图/)
  assert.ok(await guide.locator('dl').isHidden())
  await click('#material-guide summary')
  assert.match(await guide.innerText(), /设计图/)
  await click('#material-guide summary')
  await page.selectOption('#material-category', '碰撞通行')
  assert.match(await page.textContent('#material-tip'), /卡住/)
  assert.equal(await page.locator('#attachment-list button').count(), 0)
  await page.fill('#area', '')
  await page.fill('#description', '台阶需要加宽')
  async function suggestionPack(name) {
    if (await page.isVisible('#send-materials')) {
      // Simulate a missing receipt on configured sites. Never send test material to a real inbox.
      await page.route(
        /^https:/,
        (route) =>
          route.fulfill({
            headers: { 'access-control-allow-origin': '*' },
            json: { error: '测试收件服务未返回编号' },
          }),
        { times: 1 },
      )
      await click('#send-materials')
      await page.waitForSelector('#transfer.error')
    }
    return readFileSync(await save('#export-materials', name))
  }
  const textPack = await suggestionPack('suggestion.zip')
  assert.ok(textPack.includes(Buffer.from('台阶需要加宽')))
  assert.ok(!textPack.includes(Buffer.from('旧版私人标注')))
  await click('#close')
  await click('#contribute')
  await click('#mini canvas')
  assert.match(await page.locator('.pin-summary').innerText(), /小地图/)
  if (offline) assert.equal(await page.locator('#send-materials').count(), 0)
  await page.fill('#area', '一层大厅')
  await page.fill('#description', '按照片调整台阶')
  await page.setInputFiles('#attachments', 'package.json')
  assert.match(await page.locator('#transfer').innerText(), /照片/)
  const attachment = workSource('map', 'zgca') + '/gate.webp'
  await page.setInputFiles('#attachments', [attachment, attachment])
  await click('#attachment-list button')
  await page.selectOption('#material-category', '材质贴图')
  assert.match(await page.textContent('#material-tip'), /自然光/)
  assert.equal(await page.locator('#attachment-list button').count(), 1)
  assert.ok(await page.isVisible('.consent'))
  await page.check('#consent')
  const pack = await suggestionPack('submission.zip')
  assert.ok(pack.includes(readFileSync(attachment)))
  assert.ok(pack.includes(Buffer.from('一层大厅')))
  assert.ok(!pack.includes(Buffer.from('旧版私人标注')))
  await click('#close')
  assert.equal(await page.evaluate(() => JSON.stringify(localStorage)), saved)
  console.log('统一地图、纯文字建议和带附件的建议包检查通过')
  await click('#list .place')
  await click('[data-mode="walk"]')
  await shot('walk')
  assert.ok(await page.isHidden('#lift'))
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
  assert.ok(await page.isVisible('#lift'))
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
  // Keep the pointer still through the press animation, then release on the same pin.
  const pin = page.locator('#labels .label:visible').first()
  const name = await pin.textContent()
  const box = await pin.boundingBox()
  const origin = await current()
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await pin.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)))
  assert.deepEqual(await pin.boundingBox(), box, '按住地标时标签不能移位')
  await page.mouse.up()
  assert.deepEqual(await page.locator('#list .place.active').allTextContents(), [name])
  await page.waitForFunction((start) => document.querySelector('#coords').textContent !== start, origin)
  console.log('场景地标按压与视角跳转通过', name)
  await page.fill('#search input', '樱花大道')
  await click('#list .place')
  await click('[data-mode="walk"]')
  await shot('cherry')
  if (campus !== 'whu') {
    await click('#school')
    await click('[data-campus="' + campus + '"]')
    await ready()
  }
  assert.equal(await page.locator('#school span').textContent(), byId.get(campus).name)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(250)
  await page.waitForSelector('#unfold')
  assert.ok(await modeLabel.isVisible())
  await checkToolbar()
  await click('[data-mode="orbit"]')
  await shot('mobile')
  if (offline) {
    await checkLift(1, () => page.tap('#lift [data-dir="1"]'))
    await checkLift(-1, () => page.tap('#lift [data-dir="-1"]'))
  }
  await click('#layers')
  await shot('view-tools')
  await click('#contribute')
  await shot('modify')
  await click('#cancel-placement')
  assert.ok(await page.isHidden('#placement'))
  await click('#contribute')
  await page.keyboard.press('Escape')
  assert.ok(await page.isHidden('#placement'))
  if (offline) {
    await page.tap('#contribute')
    await page.tap('#mini canvas')
    await page.waitForSelector('#choose-files')
    await page.tap('#material-guide summary')
    assert.ok(await guide.locator('dl').isVisible())
    await page.tap('#material-guide summary')
    await page.touchscreen.tap(5, 5)
    assert.ok(await page.isHidden('#dialog'))
  }
  await click('#unfold')
  await click('#list .place')
  await click('[data-mode="walk"]')
  const overflow = await page.evaluate(
    () =>
      Array.from(document.querySelectorAll('header button, .explore-mode, nav button')).filter(
        (b) =>
          b.offsetWidth &&
          (b.getBoundingClientRect().left < 0 || b.getBoundingClientRect().right > innerWidth),
      ).length,
  )
  assert.equal(overflow, 0)
  await click('#brand')
  await click('[data-game="royale"]')
  await click('#launch')
  assert.ok(await modeLabel.isHidden())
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
    '浏览、建议提交、窄屏、双击入口和无 WebGL 平面图检查',
    hasLocal ? '含两校切换' : '',
  )
} finally {
  await browser.close()
  if (server) await new Promise((done) => server.httpServer.close(done))
}
