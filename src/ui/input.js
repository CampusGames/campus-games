import { $ } from './icons.js'
import { clamp } from '../core/grid.js'

export function bindInput(app) {
  const keys = new Set(),
    pointers = new Map()
  let hit = null,
    stickX = 0,
    stickZ = 0,
    lift = 0
  const canvas = $('#canvas')
  canvas.oncontextmenu = (e) => e.preventDefault()
  canvas.onpointerdown = (e) => {
    if (!app.ready) return
    if (app.popup) app.closePopup()
    document.activeElement?.blur()
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    hit = pointers.size === 1 ? { x: e.clientX, y: e.clientY } : null
  }
  canvas.onpointermove = (e) => {
    const last = pointers.get(e.pointerId)
    if (!last || !app.ready) return
    const { control: c, options } = app.view
    const dx = e.clientX - last.x,
      dy = e.clientY - last.y
    if (hit && Math.hypot(e.clientX - hit.x, e.clientY - hit.y) > 5) hit = null
    if (pointers.size === 2) {
      const other = Array.from(pointers.values()).find((v) => v !== last)
      const dist = Math.hypot(other.x - e.clientX, other.y - e.clientY)
      if (dist > 1) app.view.zoom(Math.hypot(last.x - other.x, last.y - other.y) / dist)
    }
    if (c.pose.mode === 'orbit' && (pointers.size > 1 || e.buttons === 2 || e.shiftKey)) {
      const scale = c.pose.radius / canvas.clientHeight
      c.pan(-dx * scale, dy * scale)
    } else {
      const speed = ((e.pointerType === 'touch' ? 0.005 : 0.0036) * options.speed) / 100
      c.turn(dx * speed, dy * speed)
    }
    last.x = e.clientX
    last.y = e.clientY
    app.invalidate()
  }
  canvas.onpointerup = (e) => {
    pointers.delete(e.pointerId)
    if (hit && app.ready) {
      const rect = canvas.getBoundingClientRect()
      const x = (e.clientX - rect.left) / rect.width,
        y = (e.clientY - rect.top) / rect.height
      if (app.placing) app.pick(x, y)
      else if (
        e.button === 0 &&
        app.view.terrain.interact?.(app.view.control.pose, app.view.camera, x, y)
      )
        app.invalidate()
    }
    hit = null
  }
  canvas.onpointercancel = (e) => {
    pointers.delete(e.pointerId)
    hit = null
  }
  canvas.onwheel = (e) => {
    e.preventDefault()
    if (!app.ready) return
    app.view.zoom(Math.exp(clamp(e.deltaY * 0.0016, -0.4, 0.4)))
    app.invalidate()
  }
  const stick = $('#joystick')
  function moveStick(e) {
    const r = stick.getBoundingClientRect()
    const x = e.clientX - r.left - r.width / 2,
      z = e.clientY - r.top - r.height / 2,
      n = Math.max(30, Math.hypot(x, z))
    stickX = x / n
    stickZ = -z / n
    stick.firstElementChild.style.transform = 'translate(' + stickX * 30 + 'px,' + -stickZ * 30 + 'px)'
  }
  stick.onpointerdown = (e) => {
    stick.setPointerCapture(e.pointerId)
    moveStick(e)
  }
  stick.onpointermove = (e) => {
    if (stick.hasPointerCapture(e.pointerId)) moveStick(e)
  }
  stick.onlostpointercapture = () => {
    stickX = stickZ = 0
    stick.firstElementChild.style.transform = ''
  }
  for (const btn of document.querySelectorAll('#lift [data-dir]')) {
    const direction = Number(btn.dataset.dir)
    function nudge() {
      if (!app.ready) return
      app.view.control.move(0, 0, direction, false, 0.08)
      app.invalidate()
    }
    btn.onpointerdown = (e) => {
      if (e.button !== 0 || !app.ready) return
      btn.setPointerCapture(e.pointerId)
      // Even a tap that starts and ends between frames should move the camera.
      nudge()
      lift = direction
    }
    btn.onclick = (e) => {
      if (e.detail === 0) nudge()
    }
    btn.onlostpointercapture = () => {
      if (lift === direction) lift = 0
    }
  }
  const held = (code) => Number(keys.has(code))
  window.addEventListener('blur', () => {
    keys.clear()
    pointers.clear()
    lift = stickX = stickZ = 0
  })
  window.addEventListener('keyup', (e) => keys.delete(e.code))
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || !app.ready || $('#dialog').open) return
    if (e.code === 'Escape') {
      app.escape()
      return
    }
    if (
      ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName) ||
      e.target.isContentEditable ||
      e.isComposing
    )
      return
    if (e.code === 'Space' && app.view.control.pose.mode === 'walk') {
      e.preventDefault()
      if (!e.repeat) app.view.control.startJump()
      return
    }
    if (e.code === 'Slash') {
      e.preventDefault()
      app.search()
      return
    }
    if (!e.repeat && app.shortcuts[e.code]) {
      e.preventDefault()
      app.shortcuts[e.code]()
      return
    }
    keys.add(e.code)
    if (e.code.startsWith('Arrow')) e.preventDefault()
  })
  return (dt) => {
    if (
      !app.ready ||
      $('#dialog').open ||
      ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)
    ) {
      keys.clear()
      return false
    }
    const f = held('KeyW') - held('KeyS') + stickZ,
      r = held('KeyD') - held('KeyA') + stickX
    const up = clamp(held('KeyE') - held('KeyQ') + lift, -1, 1)
    const dx = held('ArrowRight') - held('ArrowLeft'),
      dy = held('ArrowDown') - held('ArrowUp')
    if (!(dx || dy || f || r || up)) return false
    const c = app.view.control
    if (dx || dy) c.turn(dx * dt * 1.52, dy * dt * 1.18)
    if (f || r || up)
      c.move(f, r, up, held('ShiftLeft') || held('ShiftRight') || Math.hypot(stickX, stickZ) > 0.98, dt)
    return true
  }
}
