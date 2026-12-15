import { clamp } from '../../core/grid.js'

export function controls(root, control, actions, signal) {
  const keys = new Set()
  const buttons = new Set()
  let drag = null,
    stick = null,
    dx = 0,
    dz = 0,
    tap = false
  const surface = root.querySelector('.play-surface')
  const pad = root.querySelector('.game-pad')
  function on(el, type, fn) {
    el.addEventListener(type, fn, { signal })
  }
  function clear() {
    keys.clear()
    buttons.clear()
    tap = false
    drag = stick = null
    dx = dz = 0
    pad.firstElementChild.style.transform = ''
  }
  function lock() {
    if (!document.pointerLockElement && surface.requestPointerLock) {
      try {
        surface.requestPointerLock()?.catch(() => {})
      } catch {
        /* drag fallback */
      }
    }
  }
  on(document, 'pointerlockchange', () => {
    if (!document.pointerLockElement && actions.playing()) actions.pause()
  })
  on(window, 'blur', () => {
    if (actions.playing()) actions.pause()
  })
  on(document, 'visibilitychange', () => {
    if (document.hidden && actions.playing()) actions.pause()
  })
  on(window, 'keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return
    if (e.code === 'Escape' || e.code === 'KeyP') {
      if (!e.repeat) actions.pause()
      return
    }
    if (!actions.playing()) return
    if (e.code === 'Space') {
      e.preventDefault()
      if (!e.repeat) control.startJump()
    }
    if (e.code === 'KeyJ' && !e.repeat) tap = true
    keys.add(e.code)
  })
  on(window, 'keyup', (e) => keys.delete(e.code))
  on(surface, 'contextmenu', (e) => e.preventDefault())
  on(surface, 'pointerdown', (e) => {
    if (!actions.playing() || e.button !== 0) return
    if (e.pointerType !== 'touch') {
      tap = true
      buttons.add(e.pointerId)
      lock()
    }
    if (!document.pointerLockElement) {
      // A mouse lock may already be pending. Browsers reject pointer capture
      // during that transition. Track the drag on window for the fallback.
      if (e.pointerType === 'touch') surface.setPointerCapture(e.pointerId)
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY }
    }
  })
  on(window, 'pointermove', (e) => {
    if (!actions.playing() || document.pointerLockElement || drag?.id !== e.pointerId) return
    control.turn((e.clientX - drag.x) * 0.0042, (e.clientY - drag.y) * 0.0042)
    drag.x = e.clientX
    drag.y = e.clientY
  })
  on(document, 'mousemove', (e) => {
    if (document.pointerLockElement === surface && actions.playing())
      control.turn(e.movementX * 0.0025, e.movementY * 0.0025)
  })
  function stickMove(e) {
    if (e.pointerId !== stick) return
    const r = pad.getBoundingClientRect()
    const x = e.clientX - r.x - r.width / 2,
      z = e.clientY - r.y - r.height / 2
    const scale = Math.max(32, Math.hypot(x, z))
    dx = x / scale
    dz = -z / scale
    pad.firstElementChild.style.transform = 'translate(' + dx * 32 + 'px,' + -dz * 32 + 'px)'
  }
  on(pad, 'pointerdown', (e) => {
    stick = e.pointerId
    pad.setPointerCapture(stick)
    stickMove(e)
  })
  on(pad, 'pointermove', stickMove)
  on(root.querySelector('.jump-button'), 'pointerdown', () => control.startJump())
  on(root.querySelector('.fire-button'), 'pointerdown', (e) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    buttons.add(e.pointerId)
    tap = true
  })
  function release(e) {
    if (e.pointerId === stick) {
      dx = dz = 0
      stick = null
      pad.firstElementChild.style.transform = ''
    }
    if (e.pointerId === drag?.id) drag = null
    buttons.delete(e.pointerId)
  }
  on(window, 'pointerup', release)
  on(window, 'pointercancel', release)
  on(window, 'mouseup', () => {
    if (document.pointerLockElement) buttons.clear()
  })
  const key = (code) => Number(keys.has(code))
  function update(dt) {
    const f = key('KeyW') - key('KeyS') + dz,
      r = key('KeyD') - key('KeyA') + dx
    const spin = key('ArrowRight') - key('ArrowLeft'),
      pitch = key('ArrowDown') - key('ArrowUp')
    if (spin || pitch) control.turn(spin * dt * 1.9, pitch * dt * 1.35)
    control.stepJump(dt)
    if (f || r)
      control.move(
        f,
        r,
        0,
        key('ShiftLeft') || key('ShiftRight') || Math.hypot(dx, dz) > 0.96,
        clamp(dt, 0, 0.1),
      )
    const fire = buttons.size > 0 || keys.has('KeyJ') || tap
    tap = false
    return { fire, reload: keys.has('KeyR') }
  }
  return { lock, clear, update }
}
