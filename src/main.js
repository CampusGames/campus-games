import { draft, editor } from './ui/editor.js'
import './ui/ui.css'
import { maps } from './registry.js'
import { games } from './games.js'
import { gameHash, readRoute, incompatible } from './core/games.js'
import { modes, focus, orbitPose } from './core/camera.js'
import { loading } from './ui/loading.js'
import { lobby } from './ui/lobby.js'
import { bindInput } from './ui/input.js'
import { minimap } from './ui/map.js'
import { review, download, downloadJSON } from './ui/review.js'
import { $, icon, esc, fillIcons } from './ui/icons.js'

const loadViewer = () => import('./view/runtime.js')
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
  openEditor,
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
    records.edit(point)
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
  if (app.popup) panelTrigger(app.popup).setAttribute('aria-expanded', 'false')
  app.popup = ''
  app.invalidate()
}
function panelTrigger(name) {
  return $(name === 'layers' ? '#layers' : '#contribute')
}
function panel(name, title, contents) {
  place(false)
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
  el.scrollTop = 0
  panelTrigger(name).setAttribute('aria-expanded', 'true')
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
  records.edit(point, { pose, fov: 52, source: 'minimap' })
  return true
}
function home() {
  if (!app.ready) return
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
  const enter = view.terrain.walkIn?.(item)
  const leaving = !enter && view.terrain.indoors?.(view.control.pose)
  const ok = view.control.jump(item, enter ? 'walk' : view.control.pose.mode, view.getScale())
  if (!ok) {
    app.toast('附近没有可步行位置，请尝试飞行')
    return
  }
  if (enter || leaving) {
    view.camera.fov = enter ? 66 : 52
    view.camera.updateProjectionMatrix()
    setModeUI()
  }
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
  const indoors = view.terrain.indoors?.(p)
  for (const { btn, position, issue, poi } of labels) {
    if (!issue && (indoors || view.terrain.hidePin?.(poi, p))) {
      btn.hidden = true
      continue
    }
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
 <p>点地图上的地标名称，或在「校园地标」列表中选一处，即可跳转。切换到「步行漫游」可在附近走动。</p>
 <p>步行或飞行时拖动画面环顾，WASD 移动，按住 Shift 加速。步行时按空格跳跃，落地后可再次起跳。飞行时 Q 下降，E 上升。触屏可用左下摇杆。</p>
 <p>拖动小地图查看周边，点按可跳转。用加减按钮、滚轮或双指缩放。点右上角的定位按钮恢复跟随。拖左上角的手柄移动窗口，点击手柄归位。</p>
 <div class="line">环绕 / 步行 / 飞行 <kbd>1 / 2 / 3</kbd></div>
 <div class="line">初始视角 / 小地图 <kbd>H / M</kbd></div><div class="line">搜索地标 / 交互门 <kbd>斜杠 / F</kbd></div>
 <div class="line">查看 / 修改 / 取消 <kbd>L / N / Esc</kbd></div>
 <p>在「查看」中切换图层和调整画面。点击右上角的相机图标可保存三维场景截图。</p>
 <p>点击「修改」，在场景或小地图上选点。写清位置和改法，附照片、视频或 PDF 交给管理员审核。离线时可导出 ZIP。</p>
 <p>只想记下问题时，填写说明后点「仅保存标注」。从「修改 → 本机工具」管理标注、导入视点或微调地图。</p>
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
const showLobby = lobby(maps, (map, mode) => open(map, null, mode), dialog, toggleFullscreen)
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
async function open(source, pose = null, screen = 'explore') {
  const game = games.find((item) => item.id === screen)
  showScreen(screen)
  match?.dispose()
  match = null
  const map = { ...source, ...draft(source) }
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
        restart: () => open(source, null, screen),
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
function openEditor() {
  const source = maps.find((m) => m.id === view.map.id)
  editor(app, source, (pose) => open(source, pose))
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
$('#layers').onclick = () => (app.popup === 'layers' ? closePopup() : layers())
$('#contribute').onclick = () => {
  if (app.popup === 'notes' || app.popup === 'editor') closePopup()
  else place(!app.placing)
}
$('#local-tools').onclick = () => records.show()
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
    }
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
const route = readRoute(location.hash)
const initialMap = maps.find((m) => m.id === route.map)
if (initialMap && games.some((g) => g.id === route.mode)) {
  open(initialMap, null, route.mode).then(() => {
    if (route.mode !== 'explore' || !route.place || !app.ready) return
    const place =
      view.map.places.find((p) => p.id === route.place) ||
      initialMap.places.find((p) => p.id === route.place)
    if (place) go(place)
  })
} else returnHome()
