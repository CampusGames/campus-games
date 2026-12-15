import { draft, editor } from './ui/editor.js'
import './ui/ui.css'
import { maps } from './registry.js'
import { runtime, defaults } from './view/runtime.js'
import { modes, focus } from './core/camera.js'
import { loading } from './ui/loading.js'
import { lobby } from './ui/lobby.js'
import { bindInput } from './ui/input.js'
import { minimap } from './ui/map.js'
import { review, download, downloadJSON } from './ui/review.js'
import { $, icon, esc, fillIcons } from './ui/icons.js'

fillIcons()
const compact = matchMedia('(max-width:780px),(max-height:560px)')
const touch = matchMedia('(pointer:coarse)')
let view,
  dirty = true,
  active = null,
  labels = [],
  mini,
  records,
  toastTimer
const app = {
  get active() {
    return active
  },
  ready: false,
  placing: false,
  popup: '',
  invalidate() {
    dirty = true
  },
  dialog,
  panel,
  closePopup,
  buildLabels,
  setModeUI,
  toast(text) {
    const el = $('#message')
    const parent = $('#dialog').open ? $('#dialog') : $('#viewport')
    parent.append(el)
    el.hidden = false
    el.textContent = text
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => (el.hidden = true), 3200)
  },
  escape() {
    if (app.placing) place(false)
    else if (app.popup) closePopup()
    else if ($('#mini').classList.contains('large')) expandMini(false)
    else if (document.activeElement?.tagName === 'INPUT') document.activeElement.blur()
    else fold(!$('#landmarks').hidden)
  },
  search() {
    fold(false)
    $('#search input').focus()
  },
  pick(x, y) {
    const point = view.point(x, y)
    if (!point) {
      app.toast('没有选中模型，请点击地表或建筑')
      return
    }
    place(false)
    records.edit(point)
  },
  shortcuts: {
    KeyF: () => $('#door').click(),
    KeyH: home,
    KeyM: () => $('#expand').click(),
    KeyL: () => $('#layers').click(),
    KeyN: () => $('#add').click(),
    Digit1: () => mode('orbit'),
    Digit2: () => mode('walk'),
    Digit3: () => mode('fly'),
  },
}
const input = bindInput(app)
function dialog(title, html) {
  $('#message').hidden = true
  closePopup()
  $('#dialog strong').textContent = title
  $('#form').innerHTML = html
  $('#dialog').showModal()
}
function closePopup() {
  $('#popup').hidden = true
  $('.opened')?.classList.remove('opened')
  app.popup = ''
  app.invalidate()
}
function panel(name, title, contents) {
  closePopup()
  if (compact.matches) fold(true)
  app.popup = name
  const el = $('#popup')
  el.innerHTML =
    '<div class="aside-head"><strong>' +
    title +
    '</strong><button aria-label="关闭">' +
    icon('close') +
    '</button></div>' +
    contents
  el.querySelector('button').onclick = closePopup
  el.hidden = false
  $('#' + name).classList.add('opened')
  return el
}
function fold(collapsed) {
  $('#landmarks').hidden = collapsed
  $('#unfold').hidden = !collapsed
  app.invalidate()
}
function place(placing) {
  app.placing = placing
  if (placing) {
    closePopup()
    if (compact.matches) fold(true)
  }
  $('#viewport').classList.toggle('placing', placing)
  $('#placement').hidden = !placing
  $('#labels').hidden = placing
}
function home() {
  if (!app.ready) return
  place(false)
  view.reset()
  active = null
  view.camera.fov = 52
  view.camera.updateProjectionMatrix()
  setModeUI()
  closePopup()
  list()
}
function go(item) {
  if (!app.ready) return
  const ok = view.control.jump(item, view.control.pose.mode, view.getScale())
  if (!ok) {
    app.toast('附近没有可步行位置，请尝试飞行')
    return
  }
  active = item.id ? item : null
  expandMini(false)
  mini.recenter()
  closePopup()
  place(false)
  if (compact.matches) fold(true)
  list()
  app.invalidate()
}
function list() {
  const term = $('#search input').value.trim().toLowerCase()
  const places = view.map.places.filter((o) => o.name.toLowerCase().includes(term))
  $('#count').textContent = places.length
  const container = $('#list')
  container.replaceChildren()
  for (const p of places) {
    const btn = document.createElement('button')
    btn.className = 'place' + (active === p ? ' active' : '')
    const thumb = view.map.picture(p.id)
    btn.innerHTML =
      (thumb
        ? '<img class="thumb" alt="" src="' + thumb + '">'
        : '<span class="thumb">' + icon('pin') + '</span>') +
      '<span>' +
      esc(p.name) +
      '</span>' +
      icon('right')
    btn.onclick = () => go(p)
    container.append(btn)
  }
  if (!places.length) container.innerHTML = '<p>没有匹配的地标</p>'
}
function mode(name) {
  if (!app.ready) return
  const c = view.control
  if (
    !c.change(
      name,
      active ||
        (!active && name === 'walk' && c.pose.mode === 'orbit' && isHome() ? view.map.places[0] : null),
    )
  ) {
    app.toast('附近没有可步行位置，请先选择地标')
    return
  }
  view.camera.fov = 52
  view.camera.updateProjectionMatrix()
  setModeUI()
  closePopup()
  if (compact.matches) fold(true)
}
function isHome() {
  const p = focus(view.control.pose),
    [x, , z] = view.map.home.target
  return Math.hypot(p.x - x, p.z - z) < 0.01
}
function setModeUI() {
  mini.recenter()
  const name = view.control.pose.mode
  document.querySelectorAll('[data-mode]').forEach((btn) => {
    const selected = btn.dataset.mode === name
    btn.setAttribute('aria-pressed', selected)
    // A keyboard switch must not leave Space bound to the previous mode button.
    if (!selected && document.activeElement === btn) btn.blur()
  })
  const hints = {
    orbit: icon('mouse') + '左键旋转<b></b>右键平移<b></b>滚轮缩放',
    walk: icon('walk') + 'WASD 移动<b></b>拖动环视<b></b>Shift 加速<b></b>空格跳跃',
    fly: icon('fly') + 'WASD 飞行<b></b>Q 下降 · E 上升<b></b>Shift 加速',
  }
  $('#hint').innerHTML = hints[name]
  $('#joystick').hidden = !touch.matches || name === 'orbit'
  $('#lift').hidden = !touch.matches || name !== 'fly'
  app.invalidate()
}
function buildLabels() {
  const container = $('#labels')
  container.replaceChildren()
  labels = []
  function add(position, title, fn, issue, poi) {
    const btn = document.createElement('button')
    btn.className = issue ? 'label issue' : 'label'
    btn.innerHTML = icon(issue ? 'notes' : 'pin') + esc(title)
    btn.onclick = fn
    container.append(btn)
    labels.push({ btn, position, issue, poi })
  }
  records.notes.forEach((item, i) =>
    add(item.point, '#' + (i + 1) + ' ' + item.category, () => records.edit(item.point, item), true),
  )
  for (const p of view.map.places) add(p.target, p.name, () => go(p), false, p)
}
function overlay() {
  const { options, control, camera } = view,
    p = control.pose
  const w = $('#canvas').clientWidth,
    h = $('#canvas').clientHeight
  const used = []
  const avoid = ['#landmarks', '#popup', '#mini', '#movement', '#unfold', '#rail']
  for (const id of avoid) {
    const el = $(id)
    if (el.hidden) continue
    used.push([
      el.offsetLeft - (id === '#movement' ? el.offsetWidth / 2 : 0),
      el.offsetTop,
      el.offsetWidth,
      el.offsetHeight,
    ])
  }
  for (const { btn, position, issue, poi } of labels) {
    const loc = view.project(position)
    if (
      !issue &&
      p.mode === 'orbit' &&
      Math.hypot(position[0] - p.x, position[2] - p.z) > p.radius * 1.58
    ) {
      btn.hidden = true
      continue
    }
    if (
      !loc ||
      !(issue ? options.notes : options.labels) ||
      (p.mode === 'walk' && !issue && Math.hypot(position[0] - p.x, position[2] - p.z) > 95)
    ) {
      btn.hidden = true
      continue
    }
    const [x, y] = loc,
      width = issue ? 119 : 99
    const rect = [x - width / 2, y - 57, width, 62]
    btn.hidden =
      x < width / 2 ||
      x > w - width / 2 ||
      y < 60 ||
      y > h - 28 ||
      used.some(
        ([a, b, c, d]) =>
          rect[0] + width > a - 7 && rect[0] < a + c + 7 && rect[1] + 62 > b && rect[1] < b + d,
      )
    if (btn.hidden) continue
    btn.classList.toggle('active', !!active && active === poi)
    btn.style.left = Math.round(x) + 'px'
    btn.style.top = Math.round(y) + 'px'
    used.push(rect)
  }
  const nearby = view.objects.nearby(p)
  $('#door').hidden = !nearby
  if (nearby) $('#door').textContent = 'F · ' + (nearby.open ? '关闭' : '打开') + nearby.spec.name
  $('#north svg').style.transform = 'rotate(' + -p.yaw + 'rad)'
  $('#coords').textContent =
    'X ' + p.x.toFixed(1) + '   Y ' + p.y.toFixed(1) + '   Z ' + p.z.toFixed(1) + ' m'
  const metres = (2 * (p.mode === 'orbit' ? p.radius : 10) * Math.tan((camera.fov * Math.PI) / 360)) / h
  const length = 10 ** Math.floor(Math.log10(metres * 100))
  const scale = [5, 2, 1].map((n) => n * length).find((n) => n <= metres * 100) || length
  $('#scale').hidden = p.mode !== 'orbit'
  $('#scale').textContent = Number(scale.toFixed(2)) + ' m'
  $('#scale').style.width = Math.max(34, scale / metres) + 'px'
  if (options.mini) mini.draw()
}
function choose() {
  const buttons = maps.map((map, i) => {
    const thumb = map.picture('preview') || map.picture('overview')
    const image = thumb
      ? '<img class="thumb" alt="" src="' + esc(thumb) + '">'
      : '<span class="thumb">' + icon('map') + '</span>'
    const selected = map.id === view.map.id
    return `<button data-map="${i}" data-campus="${esc(map.id)}" class="place ${selected ? 'active' : ''}">
      ${image}<span>${esc(map.name)}<small>${esc(map.subtitle)}</small></span>${icon(selected ? 'check' : 'right')}
    </button>`
  })
  dialog('切换校园', buttons.join(''))
  document.querySelectorAll('[data-map]').forEach(
    (el) =>
      (el.onclick = () => {
        $('#dialog').close()
        const map = maps[el.dataset.map]
        if (map.id !== view.map.id) open(map)
      }),
  )
}
function layers() {
  const opts = view.options
  const styles = [
    ['material', 'image', '材质'],
    ['clay', 'box', '白模'],
    ['wire', 'wire', '线框'],
  ]
  const toggles = [
    ['labels', 'pin', '地标名称'],
    ['notes', 'notes', '问题标注'],
    ['trees', 'trees', '植被'],
    ['mini', 'map', '小地图'],
    ['collision', 'grid', '通行检查'],
  ]
  const sliders = [
    ['light', '日光强度', 50, 145],
    ['fog', '空气雾度', 0, 200],
    ['saturation', '色彩饱和度', 0, 150],
    ['speed', '旋转速度', 30, 180],
  ]
  const el = panel(
    'layers',
    '图层与显示',
    '<div class="actions">' +
      styles
        .map(
          ([id, symbol, name]) =>
            '<button class="segment ' +
            (opts.style === id ? 'chosen' : '') +
            '" data-style="' +
            id +
            '">' +
            icon(symbol) +
            name +
            '</button>',
        )
        .join('') +
      '</div>' +
      toggles
        .map(
          ([id, symbol, name]) =>
            '<label class="line"><span>' +
            icon(symbol) +
            name +
            '</span><input type="checkbox" data-key="' +
            id +
            '" ' +
            (opts[id] ? 'checked' : '') +
            '></label>',
        )
        .join('') +
      '<p>通行检查显示视点附近 52 米范围。绿色可走，红色受阻。</p><hr>' +
      sliders
        .map(
          ([id, label, min, max]) =>
            '<label class="line">' +
            label +
            '<input type="range" min="' +
            min +
            '" max="' +
            max +
            '" value="' +
            opts[id] +
            '" data-key="' +
            id +
            '"><output>' +
            opts[id] +
            '%</output></label>',
        )
        .join('') +
      '<div class="actions"><button id="restore">' +
      icon('undo') +
      '恢复默认</button><button id="tune">' +
      icon('download') +
      '导出参数</button></div>',
  )
  const update = () => {
    view.apply()
    $('#mini').hidden = !opts.mini
    app.invalidate()
  }
  el.querySelectorAll('[data-style]').forEach(
    (btn) =>
      (btn.onclick = () => {
        opts.style = btn.dataset.style
        update()
        layers()
      }),
  )
  el.querySelectorAll('[data-key]').forEach(
    (input) =>
      (input.oninput = () => {
        opts[input.dataset.key] = input.type === 'checkbox' ? input.checked : Number(input.value)
        if (input.nextElementSibling) input.nextElementSibling.value = input.value + '%'
        update()
      }),
  )
  $('#restore').onclick = () => {
    Object.assign(opts, defaults)
    update()
    layers()
  }
  $('#tune').onclick = () =>
    downloadJSON(view.map.id + '-display.json', {
      light: opts.light,
      fog: opts.fog,
      saturation: opts.saturation,
    })
}
function help() {
  const map = view.map,
    attr = view.terrain.attribution
  dialog(
    '操作指南',
    `<p>环绕浏览时，左键拖动旋转，右键或 Shift 拖动平移，滚轮缩放。触屏用单指旋转，双指平移或缩放。</p>
 <p>选择地标后切换步行，可到达对应的参观点。步行或飞行时拖动画面环顾，WASD 移动，按住 Shift 加速。步行时按空格跳跃，落地后可再次起跳。飞行时 Q 下降，E 上升。触屏可用左下摇杆。</p>
 <p>拖动小地图查看周边，点按可跳转。用加减按钮、滚轮或双指缩放。点右上角的定位按钮恢复跟随。拖左上角的手柄移动窗口，点击手柄归位。</p>
 <div class="line">环绕 / 步行 / 飞行 <kbd>1 / 2 / 3</kbd></div>
 <div class="line">初始视角 / 小地图 <kbd>H / M</kbd></div><div class="line">搜索地标 / 交互门 <kbd>斜杠 / F</kbd></div>
 <div class="line">图层 / 添加标注 / 取消 <kbd>L / N / Esc</kbd></div>
 <p>标注会保存位置和相机视角。导出的 JSON 可在同版校园导入复查。截图仅保存三维画面。</p>
 <div class="actions"><button id="mobile-shot">${icon('camera')}保存画面</button><button id="saveview">${icon('download')}导出视点</button></div>
 <hr><strong>${esc(map.name)}</strong>
 <p>非官方近似模型，建筑、道路、层高和通行数据存在估算，仅用于三维浏览。请勿用于导航或测量。</p>
 ${attr ? '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors · ODbL</a><a download="campus.json" href="' + attr.dataURL + '">下载原始地图数据</a><details><summary>完整来源说明</summary><pre>' + esc(attr.sources) + '</pre></details>' : map.id === 'zgca' ? '<a href="https://liwenyu2002.github.io/zgca-campus-3d/" target="_blank" rel="noopener">查看上游校园漫游 · liwenyu2002</a>' : '<p>' + esc(map.credit || '校园游戏原创场景') + '</p>'}`,
  )
  $('#mobile-shot').onclick = photo
  $('#saveview').onclick = () => {
    const p = view.control.pose,
      q = focus(p)
    downloadJSON(map.id + '-view.json', {
      map: map.id,
      pose: p,
      fov: view.camera.fov,
      ...(p.mode === 'orbit' ? { target: [q.x, q.y, q.z], orbit: [-p.yaw, -p.pitch, p.radius] } : {}),
    })
  }
}
function photo() {
  view.draw(performance.now() / 1000)
  const canvas = view.renderer.domElement
  const out = document.createElement('canvas')
  out.width = canvas.width
  out.height = canvas.height
  const ctx = out.getContext('2d')
  ctx.filter = canvas.style.filter
  ctx.drawImage(canvas, 0, 0)
  const map = view.map
  if (view.terrain.attribution) {
    ctx.font = '14px sans-serif'
    ctx.fillStyle = '#162339aa'
    ctx.fillRect(0, out.height - 30, 260, 30)
    ctx.fillStyle = 'white'
    ctx.fillText(view.terrain.attribution.label, 10, out.height - 10)
  }
  out.toBlob((blob) => download(map.id + '-' + Date.now() + '.png', blob))
}
let match
const showLobby = lobby(maps, (map, mode) => open(map, null, mode), dialog)
function returnHome() {
  const previous = view?.map
  const lastMode = document.body.dataset.screen
  app.ready = false
  match?.dispose()
  match = null
  view?.dispose()
  view = app.view = null
  closePopup()
  $('#loader').hidden = true
  clearTimeout(window.campusGamesBootTimeout)
  document.body.dataset.screen = 'lobby'
  document.title = '校园游戏 · Campus Games'
  const url = new URL(location.href)
  url.hash = ''
  history.replaceState(null, '', url)
  showLobby(previous, lastMode)
}
async function open(source, pose = null, screen = 'explore') {
  $('#lobby').hidden = true
  document.body.dataset.screen = screen
  match?.dispose()
  match = null
  const map = { ...source, ...draft(source) }
  app.ready = false
  place(false)
  closePopup()
  const loader = loading(map, maps)
  $('#school span').textContent = map.name
  document.title = map.name + ' · 校园游戏'
  document.querySelectorAll('header button').forEach((btn) => (btn.disabled = true))
  const opts = screen === 'explore' && view ? view.options : { ...defaults }
  view?.dispose()
  try {
    await loader.progress('正在读取校园模型和贴图')
    Object.assign(opts, { light: 100, fog: 100, saturation: 100 }, map.display)
    view = app.view = await runtime(map, $('#canvas'), opts, loader.progress)
    if (screen === 'royale') {
      await loader.progress('正在准备光圈和 AI 对手')
      const { startMatch } = await import('./modes/royale/index.js')
      match = startMatch(view, returnHome, () => open(source, null, 'royale'))
      document.title = '光圈对决 · ' + map.name
      history.replaceState(null, '', '#royale/' + map.id)
      loader.finish()
      return
    }
    if (pose) {
      view.control.restorePose(pose)
      if (pose.mode === 'walk') {
        const safe = view.control.nearest(pose.x, pose.z, pose.y - 1.68)
        if (safe) Object.assign(view.control.pose, safe)
        else view.reset()
      }
    }
    active = null
    records = review(app)
    records.refresh()
    $('#search input').value = ''
    list()
    fold(compact.matches)
    $('#mini').hidden = !opts.mini
    expandMini(false)
    $('#source').textContent = [map.name, view.terrain.attribution?.label].filter(Boolean).join(' · ')
    mini = minimap(view, go, app.invalidate)
    setModeUI()
    view.draw(performance.now() / 1000)
    view.renderer.shadowMap.needsUpdate = true
    overlay()
    app.ready = true
    loader.finish()
    document.querySelectorAll('header button').forEach((btn) => (btn.disabled = false))
    history.replaceState(null, '', '#' + map.id)
  } catch (err) {
    console.error(err)
    loader.fail(err)
  }
}
$('#editor').onclick = () => {
  if (app.popup === 'editor') {
    closePopup()
    return
  }
  const source = maps.find((m) => m.id === view.map.id)
  editor(app, source, (pose) => open(source, pose))
}
$('#door').onclick = () => {
  const msg = view.objects.toggle(view.control.pose)
  if (msg) {
    app.toast(msg)
    view.collision.refresh()
    view.apply()
    app.invalidate()
  }
}
$('#school').onclick = choose
$('#fold').onclick = () => fold(true)
$('#unfold').onclick = () => {
  closePopup()
  fold(false)
}
$('#search input').oninput = list
$('#search input').onkeydown = (e) => {
  if (e.key === 'Enter') $('#list .place')?.click()
}
$('#brand').onclick = returnHome
$('#home').onclick = home
$('#help').onclick = $('#source').onclick = help
$('#notes').onclick = () => (app.popup === 'notes' ? closePopup() : records.show())
$('#layers').onclick = () => (app.popup === 'layers' ? closePopup() : layers())
$('#add').onclick = () => place(!app.placing)
$('#placement button').onclick = () => place(false)
$('#photo').onclick = photo
$('#close').onclick = () => $('#dialog').close()
$('#dialog').onclick = (e) => {
  const r = $('#dialog').getBoundingClientRect()
  if (
    e.target === $('#dialog') &&
    (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
  )
    $('#dialog').close()
}
function expandMini(large) {
  $('#mini').classList.toggle('large', large)
  $('#expand').setAttribute('aria-expanded', large)
  $('#expand').innerHTML = icon(large ? 'min' : 'expand')
  app.invalidate()
}
$('#expand').onclick = () => {
  $('#mini').hidden = false
  view.options.mini = true
  expandMini(!$('#mini').classList.contains('large'))
}
$('#north').onclick = () => {
  const c = view.control
  if (c.pose.mode === 'orbit') c.orbit(focus(c.pose), 0, c.pose.pitch, c.pose.radius)
  else c.pose.yaw = 0
  app.invalidate()
}
$('#fit').onclick = () => {
  const { bounds: b } = view.map
  active = null
  closePopup()
  list()
  view.camera.fov = 52
  view.camera.updateProjectionMatrix()
  view.control.jump({ target: [b.x, 0, b.z], orbit: [0, 1.54, b.size * 1.08] }, 'orbit', view.getScale())
  setModeUI()
}
$('#plus').onclick = () => {
  view.zoom(0.78)
  app.invalidate()
}
$('#minus').onclick = () => {
  view.zoom(1.28)
  app.invalidate()
}
if (!document.fullscreenEnabled) $('#full').hidden = true
$('#full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    app.toast('当前浏览器无法全屏')
  }
}
document.addEventListener(
  'fullscreenchange',
  () => ($('#full').innerHTML = icon(document.fullscreenElement ? 'min' : 'full')),
)
document.querySelectorAll('[data-mode]').forEach((b) => (b.onclick = () => mode(b.dataset.mode)))
window.onresize = () => {
  if (app.ready || match) {
    view.resize()
    app.invalidate()
  }
}
compact.onchange = () => fold(compact.matches)
let last = 0
function frame(ms) {
  const elapsed = (ms - last) / 1000
  last = ms
  if (match && !document.hidden) match.frame(elapsed, ms / 1000)
  if (app.ready && !document.hidden) {
    // Keep the ballistic arc on real time. Only cap input to limit travel during a slow frame.
    if (view.control.stepJump(elapsed)) dirty = true
    if (input(Math.min(0.08, elapsed))) dirty = true
    if (dirty) {
      view.draw(ms / 1000)
      overlay()
      dirty = false
    }
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
const route = location.hash.slice(1).split('/')
const initialMap = maps.find((m) => m.id === route.at(-1))
if (initialMap) open(initialMap, null, route[0] === 'royale' ? 'royale' : 'explore')
else returnHome()
