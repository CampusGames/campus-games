import { eye } from '../../core/camera.js'

export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const bearing = (a, b) => Math.atan2(b.x - a.x, a.z - b.z)
const step = 1.2
const travel = 66

// Sample just the connected part of the current campus around the start.
// The floor is carried along each edge so a bridge cannot join the path below.
export function arena(control) {
  const { walk, pose } = control
  const start = { x: pose.x, z: pose.z, y: pose.y - eye, i: 0, j: 0, id: 0, adj: [] }
  const points = [start],
    lookup = new Map([[0, start]])
  const key = (i, j) => i * 1000 + j
  function cross(a, x, z) {
    let y = a.y
    for (let n = 1; n <= 4; n++) {
      const h = walk(a.x + ((x - a.x) * n) / 4, a.z + ((z - a.z) * n) / 4, y)
      if (!Number.isFinite(h) || Math.abs(h - y) > 0.64) return null
      y = h
    }
    return y
  }
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]
  for (const a of points) {
    for (const [u, v] of dirs) {
      const i = a.i + u,
        j = a.j + v,
        k = key(i, j)
      if ((i * i + j * j) * step * step > travel * travel) continue
      let b = lookup.get(k)
      if (b && b.id < a.id) continue
      const x = start.x + i * step,
        z = start.z + j * step
      const y = cross(a, x, z)
      if (y === null) continue
      if (!b) {
        b = { x, z, y, i, j, id: points.length, adj: [] }
        points.push(b)
        lookup.set(k, b)
      }
      if (Math.abs(b.y - y) > 0.5) continue
      a.adj.push(b.id)
      b.adj.push(a.id)
    }
  }
  function nearest(p) {
    const close = lookup.get(key(Math.round((p.x - start.x) / step), Math.round((p.z - start.z) / step)))
    if (close) return close
    let best = start,
      d = Infinity
    for (const q of points) {
      const score = (p.x - q.x) ** 2 + (p.z - q.z) ** 2
      if (score < d) {
        d = score
        best = q
      }
    }
    return best
  }
  const queue = new Int32Array(points.length),
    prev = new Int32Array(points.length)
  function route(a, b) {
    const origin = nearest(a).id,
      target = nearest(b).id
    prev.fill(-1)
    prev[origin] = origin
    queue[0] = origin
    for (let i = 0, count = 1; i < count && prev[target] < 0; i++) {
      const at = queue[i]
      for (const n of points[at].adj) {
        if (prev[n] !== -1) continue
        queue[count++] = n
        prev[n] = at
      }
    }
    const path = []
    for (let i = target; i !== origin && i >= 0; i = prev[i]) path.push(points[i])
    return path
  }
  // All units use eye coordinates. The same terrain query blocks both sides.
  function clear(a, b) {
    const n = Math.ceil(distance(a, b) * 3)
    let floor = a.y - eye
    for (let i = 1; i < n; i++) {
      const t = i / n
      const y = walk(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t, floor)
      if (!Number.isFinite(y) || y > a.y + (b.y - a.y) * t - 0.2) return false
      floor = y
    }
    return true
  }
  return { points, start, route, clear, nearest }
}
