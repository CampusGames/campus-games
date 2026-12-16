import { materials } from './ui/materials.js'
import './ui/ui.css'
import { maps } from './registry.js'
import { games } from './games.js'
import { gameHash, readRoute, incompatible } from './core/games.js'
import { readReviewView } from './core/review.js'
import { clampFov, focus, orbitPose } from './core/camera.js'
import { loading } from './ui/loading.js'
import { lobby } from './ui/lobby.js'
import { bindInput } from './ui/input.js'
import { minimap } from './ui/map.js'
import { download, downloadJSON } from './ui/download.js'
import { $, icon, esc, fillIcons } from './ui/icons.js'

const loadViewer = () => import('./view/runtime.js')
fillIcons()
const compact = matchMedia('(max-width:780px),(max-height:560px)')
const touch = matchMedia('(pointer:coarse)')
let view,
  dirty = true,
  active = null,
  reviewPin,
  labels = [],
  mini,
  toastTimer
const app = {
  ready: false,
  placing: false,
  popup: false,
  invalidate() {
    dirty = true
  },
  dialog,
  closePopup,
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
    place(false)
    closePopup()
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
    materials(app, point)
  },
  shortcuts: {
    KeyF: () => $('#door').click(),
    KeyH: home,
    KeyM: () => $('#expand').click(),
    KeyL: () => $('#layers').click(),
    KeyN: () => $('#contribute').click(),
    Digit1: () => mode('orbit'),
    Digit2: () => mode('walk'),
    Digit3: () => mode('fly'),
  },
}
const input = bindInput(app)
let pressedBackdrop = false
function dialog(title, html) {
  pressedBackdrop = false
  place(false)
  $('#message').hidden = true
  closePopup()
  $('#dialog strong').textContent = title
  $('#form').innerHTML = html
  $('#dialog').showModal()
}
function closePopup() {
  $('#popup').hidden = true
  $('#layers').setAttribute('aria-expanded', 'false')
  app.popup = false
  app.invalidate()
}
function layerPanel(title, contents) {
  place(false)
  closePopup()
  if (compact.matches) fold(true)
  app.popup = true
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
  el.scrollTop = 0
  $('#layers').setAttribute('aria-expanded', 'true')
  return el
}
function fold(collapsed) {
  $('#landmarks').hidden = collapsed
  $('#unfold').hidden = !collapsed
  app.invalidate()
}
function place(placing) {
  if (app.placing === placing) return
  if (placing) {
    closePopup()
    if (compact.matches) fold(true)
  }
  app.placing = placing
  $('#contribute').setAttribute('aria-expanded', String(placing))
  $('#viewport').classList.toggle('placing', placing)
  $('#placement').hidden = !placing
  $('#labels').hidden = placing
  app.invalidate()
}
function pickMap(x, z) {
  if (!app.placing) return false
  place(false)
  expandMini(false)
  const point = [x, view.terrain.height(x, z), z].map((v) => +v.toFixed(3))
  const pose = orbitPose({ target: point, orbit: [0, 0.8, Math.min(70, view.map.bounds.size / 3)] })
  materials(app, point, pose)
  return true
}
function home() {
  if (!app.ready) return
  clearReviewPin()
  place(false)
  view.reset()
  history.replaceState(null, '', '#' + view.map.id)
  active = null
  view.camera.fov = 52
  view.camera.updateProjectionMatrix()
  setModeUI()
  closePopup()
  list()
}
function go(item) {
  if (!app.ready) return
  const fov = view.terrain.placeFov?.(item, view.camera.aspect)
  const enter = Number.isFinite(fov) || view.terrain.walkIn?.(item)
  const leaving = !enter && view.terrain.indoors?.(view.control.pose)
  const ok = view.control.jump(item, enter ? 'walk' : view.control.pose.mode, view.getScale())
  if (!ok) {
    app.toast('附近没有可步行位置，请尝试飞行')
    return
  }
  if (enter || leaving) {
    view.camera.fov = Number.isFinite(fov) ? clampFov(fov) : enter ? 66 : 52
    view.camera.updateProjectionMatrix()
    setModeUI()
  }
  clearReviewPin()
  active = item.id ? item : null
  expandMini(false)
  mini.recenter()
  closePopup()
  place(false)
  if (compact.matches) fold(true)
  if (item.id) history.replaceState(null, '', '#' + view.map.id + (enter ? '/' + item.id : ''))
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
    orbit:
      icon('mouse') + '左键旋转<b></b>右键平移<b></b>滚轮缩放<b></b>Q 下降 · E 上升<b></b>Shift 加速',
    walk: icon('walk') + 'WASD 移动<b></b>拖动环视<b></b>Shift 加速<b></b>空格跳跃',
    fly: icon('fly') + 'WASD 飞行<b></b>Q 下降 · E 上升<b></b>Shift 加速',
  }
  $('#hint').innerHTML = hints[name]
  $('#joystick').hidden = !touch.matches || name === 'orbit'
  $('#lift').hidden = name === 'walk'
  app.invalidate()
}
function clearReviewPin() {
  reviewPin?.el.remove()
  reviewPin = null
}
function reviewLocation(place) {
  const { control, camera, map } = view
  let location
  try {
    location = readReviewView(map, place)
  } catch {
    app.toast('无法还原选点，请核对校园和地图版本')
    return
  }
  control.restorePose(location.pose)
  camera.fov = location.fov
  camera.updateProjectionMatrix()
  const el = document.createElement('span')
  el.className = 'review-pin'
  el.innerHTML = icon('pin') + '建议位置'
  $('#labels').append(el)
  reviewPin = { el, point: location.point }
  fold(true)
  setModeUI()
}
function buildLabels() {
  clearReviewPin()
  const container = $('#labels')
  container.replaceChildren()
  labels = view.map.places.map((poi) => {
    const btn = document.createElement('button')
    btn.className = 'label'
    btn.innerHTML = icon('pin') + esc(poi.name)
    btn.onclick = () => go(poi)
    container.append(btn)
    return { btn, poi }
  })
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
  const indoors = view.terrain.indoors?.(p)
  if (reviewPin) {
    const loc = view.project(reviewPin.point)
    const { el } = reviewPin
    el.hidden = !loc
    if (loc) {
      el.style.left = loc[0] + 'px'
      el.style.top = loc[1] + 'px'
      used.push([loc[0] - 50, loc[1] - 46, 100, 50])
    }
  }
  for (const { btn, poi } of labels) {
    const position = poi.target
    const distance = Math.hypot(position[0] - p.x, position[2] - p.z)
    if (
      !options.labels ||
      indoors ||
      view.terrain.hidePin?.(poi, p, active) ||
      (p.mode === 'orbit' && distance > p.radius * 1.58) ||
      (p.mode === 'walk' && distance > 95)
    ) {
      btn.hidden = true
      continue
    }
    const loc = view.project(position)
    if (!loc) {
      btn.hidden = true
      continue
    }
    const [x, y] = loc,
      width = 99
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
  const action = !nearby && view.terrain.action?.(p)
  $('#door').hidden = !nearby && !action
  $('#door').disabled = !!action && !action.run && !action.choices
  if (action) $('#door').textContent = ($('#door').disabled ? '' : 'F · ') + action.label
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
  const el = layerPanel(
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
      '<p class="collision-tip">绿色可走，红色受阻。显示附近 52 米范围。</p><hr>' +
      '<details id="view-options"><summary>' +
      icon('settings') +
      '更多显示设置' +
      icon('down') +
      '</summary>' +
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
      '导出参数</button></div></details>',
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
        el.querySelector('.chosen').classList.remove('chosen')
        btn.classList.add('chosen')
        update()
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
  $('#restore').onclick = async () => {
    const { defaults } = await loadViewer()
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
 <p>环绕或飞行时，按 E 上升、Q 下降，按住 Shift 加速。也可以点右侧的上下箭头微调高度，长按连续升降。</p>
 <p>点地图上的地标名称，或在「校园地标」列表中选一处，即可跳转。切换到「步行漫游」可在附近走动。</p>
 <p>步行或飞行时拖动画面环顾，WASD 移动，按住 Shift 加速。步行时按空格跳跃，落地后可再次起跳。触屏可用左下摇杆。</p>
 <p>拖动小地图查看周边，点按可跳转。用加减按钮、滚轮或双指缩放。点右上角的定位按钮恢复跟随。拖左上角的手柄移动窗口，点击手柄归位。</p>
 <div class="line">环绕 / 步行 / 飞行 <kbd>1 / 2 / 3</kbd></div>
 <div class="line">初始视角 / 小地图 <kbd>H / M</kbd></div><div class="line">搜索地标 / 交互门 <kbd>斜杠 / F</kbd></div>
 <div class="line">查看 / 修改 / 取消 <kbd>L / N / Esc</kbd></div>
 <p>在「查看」中切换图层和调整画面。点击右上角的相机图标可保存三维场景截图。</p>
 <p>点击「修改」，在场景或小地图上选点，写下改进建议。可以附照片、视频或 PDF 图纸。管理员审核采纳后，统一发布更新。</p>
 <div class="actions"><button id="saveview">${icon('download')}导出视点</button></div>
 <hr><strong>${esc(map.name)}</strong>
 <p>非官方近似模型，建筑、道路、层高和通行数据存在估算，仅用于三维浏览。请勿用于导航或测量。</p>
 ${attr ? '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors · ODbL</a><a download="campus.json" href="' + attr.dataURL + '">下载原始地图数据</a><details><summary>完整来源说明</summary><pre>' + esc(attr.sources) + '</pre></details>' : map.id === 'zgca' ? '<a href="https://liwenyu2002.github.io/zgca-campus-3d/" target="_blank" rel="noopener">查看上游校园漫游 · liwenyu2002</a>' : '<p>' + esc(map.credit || '校园游戏原创场景') + '</p>'}`,
  )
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
const showLobby = lobby(maps, open, dialog, toggleFullscreen)
function showScreen(screen) {
  document.body.dataset.screen = screen
  document.body.toggleAttribute('data-playing', screen !== 'lobby' && screen !== 'explore')
  $('#lobby').hidden = screen !== 'lobby'
  $('header').hidden = screen !== 'explore'
  $('#viewport').hidden = screen === 'lobby'
}
function returnHome() {
  place(false)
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
  showScreen('lobby')
  document.title = '校园游戏 · Campus Games'
  const url = new URL(location.href)
  url.hash = ''
  history.replaceState(null, '', url)
  showLobby(previous, lastMode)
}
async function open(map, screen = 'explore') {
  const game = games.find((item) => item.id === screen)
  showScreen(screen)
  match?.dispose()
  match = null
  app.ready = false
  place(false)
  closePopup()
  const loader = loading(
    map,
    maps.filter((m) => !incompatible(game, m)),
  )
  $('#school span').textContent = map.name
  document.title = map.name + ' · 校园游戏'
  document.querySelectorAll('header button').forEach((btn) => (btn.disabled = true))
  const previousOptions = screen === 'explore' && view?.options
  view?.dispose()
  try {
    const reason = incompatible(game, map)
    if (reason) throw Error(reason)
    await loader.progress('正在读取校园模型和贴图')
    const { runtime, defaults } = await loadViewer()
    const opts = previousOptions || { ...defaults }
    Object.assign(opts, { light: 100, fog: 100, saturation: 100 }, map.display)
    view = app.view = await runtime(map, $('#canvas'), opts, loader.progress)
    if (game.load) {
      await loader.progress(game.loading)
      const { start } = await game.load()
      if (typeof start !== 'function') throw Error('玩法缺少 start 入口')
      const session = await start({
        view,
        home: returnHome,
        restart: () => open(map, screen),
        settings: game.settings ?? {},
      })
      if (typeof session?.frame !== 'function' || typeof session?.dispose !== 'function') {
        if (typeof session?.dispose === 'function') session.dispose()
        throw Error('玩法必须提供 frame 和 dispose 方法')
      }
      match = session
      document.title = game.name + ' · ' + map.name
      history.replaceState(null, '', gameHash(screen, map.id))
      loader.finish()
      return
    }
    active = null
    buildLabels()
    $('#search input').value = ''
    list()
    fold(compact.matches)
    $('#mini').hidden = !opts.mini
    expandMini(false)
    $('#source').textContent = [map.name, view.terrain.attribution?.label].filter(Boolean).join(' · ')
    mini = minimap(view, go, app.invalidate, pickMap)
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
$('#door').onclick = () => {
  const pose = view.control.pose
  const action = !view.objects.nearby(pose) && view.terrain.action?.(pose)
  if (action) {
    if (!action.choices) {
      action.run?.()
      app.invalidate()
      return
    }
    dialog(
      action.label,
      '<div class="action-choices">' +
        action.choices
          .map((item, i) => '<button data-stop="' + i + '">' + esc(item.name) + '</button>')
          .join('') +
        '</div>',
    )
    for (const btn of document.querySelectorAll('#form [data-stop]'))
      btn.onclick = () => {
        $('#dialog').close()
        action.choices[btn.dataset.stop].run()
        app.invalidate()
      }
    return
  }
  const msg = view.objects.toggle(pose)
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
  place(false)
  closePopup()
  fold(false)
}
$('#search input').oninput = list
$('#search input').onkeydown = (e) => {
  if (e.key === 'Enter') $('#list .place')?.click()
}
$('#brand').onclick = returnHome
$('#home').onclick = home
$('#photo').onclick = photo
$('#full').hidden = !document.fullscreenEnabled
$('#full').onclick = toggleFullscreen
$('#help').onclick = $('#source').onclick = help
$('#layers').onclick = () => (app.popup ? closePopup() : layers())
$('#contribute').onclick = () => place(!app.placing)
$('#cancel-placement').onclick = () => place(false)
$('#close').onclick = () => $('#dialog').close()
function onBackdrop(e) {
  const r = $('#dialog').getBoundingClientRect()
  return (
    e.target === $('#dialog') &&
    (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
  )
}
// A touch can open the form on pointerup, then deliver a click at the same screen position.
$('#dialog').onpointerdown = (e) => {
  pressedBackdrop = onBackdrop(e)
}
$('#dialog').onclick = (e) => {
  if (pressedBackdrop && onBackdrop(e)) $('#dialog').close()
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
  clearReviewPin()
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
async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    app.toast('当前浏览器无法全屏')
  }
}
function updateFullscreen() {
  const full = $('#full')
  full.title = document.fullscreenElement ? '退出全屏' : '全屏'
  full.setAttribute('aria-label', full.title)
  full.innerHTML = icon(document.fullscreenElement ? 'min' : 'full')
}
document.addEventListener('fullscreenchange', updateFullscreen)
document.querySelectorAll('[data-mode]').forEach((b) => (b.onclick = () => mode(b.dataset.mode)))
window.onresize = () => {
  if (app.ready || match) {
    const previous = active && app.ready && view.terrain.placeFov?.(active, view.camera.aspect)
    view.resize()
    if (Number.isFinite(previous) && view.control.pose.mode === 'walk') {
      const next = view.terrain.placeFov(active, view.camera.aspect)
      if (Number.isFinite(next)) {
        view.camera.fov = clampFov(view.camera.fov + next - previous)
        view.camera.updateProjectionMatrix()
      }
    }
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
    if (view.terrain.tick?.(Math.min(0.14, elapsed), view.control)) {
      view.collision.refresh()
      dirty = true
    }
    if (view.control.stepJump(elapsed)) dirty = true
    if (input(Math.min(0.08, elapsed))) dirty = true
    if (dirty) {
      view.draw(ms / 1000)
      overlay()
      dirty = false
    } else if (view.needsFrame(ms / 1000)) view.draw(ms / 1000)
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
const route = readRoute(location.hash)
const initialMap = maps.find((m) => m.id === route.map)
if (initialMap && games.some((g) => g.id === route.mode)) {
  open(initialMap, route.mode).then(() => {
    if (route.mode !== 'explore' || !route.place || !app.ready) return
    if (route.place.startsWith('@')) return reviewLocation(route.place)
    const place = view.map.places.find((p) => p.id === route.place)
    if (place) go(place)
  })
} else returnHome()
