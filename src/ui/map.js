import { $ } from './icons.js'
import { focus } from '../core/camera.js'
import { clamp } from '../core/grid.js'

// Capture the initial anchor for each gesture. Adding/removing a finger starts
// a fresh anchor, but a pinch must never become a tap on the last release.
function gestures(el, begin, tap) {
  const pointers = new Map()
  let origin, move, dragged
  function point() {
    const [a, b] = pointers.values()
    return b
      ? {
          x: (a.x + b.x) / 2,
          y: (a.y + b.y) / 2,
          distance: Math.max(1, Math.hypot(b.x - a.x, b.y - a.y)),
        }
      : { x: a.x, y: a.y, distance: 1 }
  }
  function anchor() {
    origin = point()
    move = begin(origin)
  }
  el.onpointerdown = (e) => {
    if (e.button !== 0 || pointers.size === 2) return
    el.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, e)
    dragged = pointers.size > 1
    anchor()
  }
  el.onpointermove = (e) => {
    if (!pointers.has(e.pointerId)) return
    pointers.set(e.pointerId, e)
    const now = point()
    if (Math.hypot(now.x - origin.x, now.y - origin.y) > 5) dragged = true
    if (dragged) move(now)
  }
  el.onpointerup = (e) => {
    if (!pointers.has(e.pointerId)) return
    el.onpointermove(e)
    pointers.delete(e.pointerId)
    if (pointers.size) anchor()
    else if (!dragged) tap(e)
  }
  el.onlostpointercapture = el.onpointercancel = (e) => {
    if (!pointers.delete(e.pointerId)) return
    if (pointers.size) anchor()
  }
}

function movePanel(panel, invalidate) {
  const handle = $('#mini-move')
  function dock() {
    panel.classList.remove('moved')
    invalidate()
  }
  handle.onclick = (e) => {
    if (e.detail === 0) dock()
  }
  gestures(
    handle,
    (start) => {
      const x = panel.offsetLeft,
        y = panel.offsetTop
      return (p) => {
        panel.style.setProperty('--map-x', x + p.x - start.x + 'px')
        panel.style.setProperty('--map-y', y + p.y - start.y + 'px')
        panel.classList.add('moved')
        invalidate()
      }
    },
    dock,
  )
}

export function minimap(view, go, invalidate, pick) {
  const { map, terrain, control } = view
  const { size, x, z } = map.bounds
  const west = x - size / 2,
    north = z - size / 2
  const panel = $('#mini'),
    canvas = $('#mini canvas'),
    ctx = canvas.getContext('2d')
  const follow = $('#mini-follow'),
    plus = $('#mini-plus'),
    minus = $('#mini-minus')
  let zoom = 1.5,
    center = null,
    frame,
    image
  const url = map.picture('overview')
  if (url) {
    image = new Image()
    image.onload = invalidate
    image.src = url
  } else {
    image = document.createElement('canvas')
    const n = 240
    image.width = image.height = n
    const g = image.getContext('2d')
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const open = terrain.walk(west + (i * size) / n, north + (j * size) / n) != null
        g.fillStyle = open ? '#f3f1e9' : '#c7d1d9'
        g.fillRect(i, j, 1, 1)
      }
  }
  function draw() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    const ratio = Math.min(2, devicePixelRatio)
    const width = Math.round(w * ratio),
      height = Math.round(h * ratio)
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    ctx.setTransform(width / w, 0, 0, height / h, 0, 0)
    const a = control.pose,
      p = a.mode === 'orbit' ? focus(a) : a
    const c = center || p
    const span = Math.max(w, h) * zoom,
      scale = span / size
    const left = clamp((c.x - west) * scale - w / 2, 0, span - w)
    const top = clamp((c.z - north) * scale - h / 2, 0, span - h)
    frame = { left, top, scale, w, h }
    ctx.fillStyle = '#d4e6c9'
    ctx.fillRect(0, 0, w, h)
    if (image.naturalWidth || image.width) ctx.drawImage(image, -left, -top, span, span)
    const large = panel.classList.contains('large')
    ctx.save()
    ctx.translate(-left, -top)
    for (const item of map.places) {
      ctx.beginPath()
      ctx.arc(
        (item.target[0] - west) * scale,
        (item.target[2] - north) * scale,
        large ? 5 : 3,
        0,
        2 * Math.PI,
      )
      ctx.fillStyle = '#6695d8'
      ctx.fill()
      ctx.strokeStyle = 'white'
      ctx.lineWidth = large ? 2 : 1.25
      ctx.stroke()
    }
    ctx.translate((p.x - west) * scale, (p.z - north) * scale)
    ctx.rotate(a.yaw)
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.arc(0, 0, large ? 50 : 28, -2.16, -0.98)
    ctx.closePath()
    ctx.fillStyle = '#2167ed44'
    ctx.fill()
    ctx.beginPath()
    ctx.arc(0, 0, large ? 8 : 5, 0, Math.PI * 2)
    ctx.fillStyle = '#2066f2'
    ctx.fill()
    ctx.lineWidth = large ? 3 : 2
    ctx.strokeStyle = '#fff'
    ctx.stroke()
    ctx.restore()
    follow.hidden = !center
    minus.disabled = zoom <= 1
    plus.disabled = zoom >= 6
  }

  // Use the very same crop for drawing, dragging, zoom anchors and picking.
  function world(point, rect) {
    return {
      x: west + (frame.left + point.x - rect.left) / frame.scale,
      z: north + (frame.top + point.y - rect.top) / frame.scale,
    }
  }
  function anchor(start) {
    const rect = canvas.getBoundingClientRect()
    const fixed = world(start, rect),
      initial = zoom
    return (p) => {
      zoom = clamp((initial * p.distance) / start.distance, 1, 6)
      const scale = (Math.max(frame.w, frame.h) * zoom) / size
      center = {
        x: fixed.x - (p.x - rect.left - frame.w / 2) / scale,
        z: fixed.z - (p.y - rect.top - frame.h / 2) / scale,
      }
      draw()
    }
  }
  function locate(e) {
    const { x: u, z: v } = world(e, canvas.getBoundingClientRect())
    if (pick?.(u, v)) return
    let best,
      radius = e.pointerType === 'touch' ? 12 : 8
    for (const item of map.places) {
      const dist = Math.hypot(item.target[0] - u, item.target[2] - v) * frame.scale
      if (dist < radius) {
        best = item
        radius = dist
      }
    }
    go(
      best || {
        target: [u, terrain.height(u, v) + 3, v],
        orbit: [-control.pose.yaw, 0.69, Math.min(120, size * 0.21)],
        walk: [u, v, control.pose.yaw],
      },
    )
  }
  function recenter() {
    center = null
    draw()
  }
  function resize(factor) {
    zoom = clamp(zoom * factor, 1, 6)
    draw()
  }
  gestures(canvas, anchor, locate)
  movePanel(panel, invalidate)
  canvas.onwheel = (e) => {
    e.preventDefault()
    const step = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? frame.h : 1)
    const factor = Math.exp(-clamp(step * 0.003, -0.45, 0.45))
    if (clamp(zoom * factor, 1, 6) !== zoom)
      anchor({ x: e.clientX, y: e.clientY, distance: 1 })({
        x: e.clientX,
        y: e.clientY,
        distance: factor,
      })
  }
  plus.onclick = () => resize(1.4)
  minus.onclick = () => resize(1 / 1.4)
  follow.onclick = recenter
  return { draw, recenter }
}
