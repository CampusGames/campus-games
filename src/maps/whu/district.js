import { generator } from './geometry.js'
import { clamp } from '../../core/grid.js'
import { entrance } from './details.js'
import { finish } from './materials.js'

const warm = ['#f4e7cf', '#e6daca', '#e6ddcd', '#f3e3c9']
const cool = ['#ebe8e3', '#dcdedc', '#f7f3ee', '#d9d1c2']
const deck = ['#b0b1aa', '#9fa6a2', '#b2a79a', '#aca9a2', '#b0b3af']

// Keep appearance stable when contributors insert a new footprint or reorder OSM data.
export function appearance(id, name, kind, h, d, tags = {}) {
  const rand = generator(id)
  const choose = (a) => a[Math.floor(rand() * a.length)]
  const hall =
    /公寓|宿舍|[一二三四五六七八九十]舍|学生新|教工/.test(name) ||
    kind === 3 ||
    ['apartments', 'dormitory', 'residential'].includes(tags.building)
  const old = !hall && kind === 2 && !/体育馆|附馆/.test(name)
  const brick = !hall && !old && kind === 1 && h < 22 && rand() < 0.17
  const academic = /学院|教学|实验|中心|研究|图书|科技|医院/.test(name) || tags.building === 'university'
  const type = hall
    ? finish.residence
    : old
      ? finish.redwood
      : brick
        ? finish.brick
        : academic && h > 23
          ? finish.screen
          : academic || h > 18 || d > 19
            ? finish.classroom
            : finish.stone
  const color = (key) => (/^#[0-9a-f]{6}$/i.test(tags[key]) ? tags[key] : null)
  const roof = color('roof:colour')
  return {
    type,
    wall:
      color('building:colour') ||
      (brick ? '#fff9ee' : choose(old || hall || type === finish.stone ? warm : cool)),
    roof: roof || choose(deck),
    pitch: roof || (old ? '#387b76' : kind === 3 && rand() < 0.46 ? '#ae6952' : null),
    floors:
      Number(tags['building:levels']) ||
      Math.max(1, Math.round(h / (hall ? 3.16 : academic ? 3.95 : 3.56))),
  }
}

function contains(rings, x, z) {
  let inside = false
  for (const ring of rings)
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [u, v] = ring[i],
        [p, q] = ring[j]
      if (v > z !== q > z && x < ((p - u) * (z - v)) / (q - v) + u) inside = !inside
    }
  return inside
}

// Project surveyed doors back onto the simplified outline. The main entrance
// gets a wider canopy, and smaller doors can share a single long facade.
export function portals(ring, entries = []) {
  const edges = ring
    .map(([x, z], i) => {
      const [u, v] = ring[(i + 1) % ring.length]
      const dx = u - x,
        dz = v - z
      return { x, z, dx, dz, length: Math.hypot(dx, dz) }
    })
    .filter((e) => e.length >= 2.3)
  const doors = []
  for (const [x, z, type] of entries) {
    let best,
      distance = 1
    for (const e of edges) {
      const t = clamp(((x - e.x) * e.dx + (z - e.z) * e.dz) / e.length ** 2, 0, 1)
      const diff = Math.hypot(x - e.x - t * e.dx, z - e.z - t * e.dz)
      if (diff < distance) {
        distance = diff
        best = { edge: e, t, main: type === 'main' }
      }
    }
    if (best) doors.push(best)
  }
  if (!doors.length) {
    const edge = edges.sort((a, b) => b.length - a.length)[0]
    if (edge?.length >= 11) doors.push({ edge, t: 0.5, main: true })
  }
  return doors
}

export function districtBuilding(b, building, ground, roof) {
  const [id, name, height, kind, [x, z, w, d, a], rings, tags = {}] = building
  const y = ground(x, z),
    h = id === 19725659 ? 14 : id === 19078057 ? 11 : height
  const { type, wall, roof: top, floors, pitch } = appearance(id, name, kind, h, d, tags)
  const low = Math.min(...rings[0].map(([u, v]) => ground(u, v)), y) - 1.3
  b.at()
  b.polygon(
    rings,
    low,
    y - low + 0.71,
    '#bcb4a5',
    '#bcb4a5',
    finish.limestone,
    Math.max(1, (y - low) / 3.6),
  )
  b.polygon(rings, y + 0.7, h - 0.7, wall, top, type, floors)
  if (!kind) return
  const pitched = pitch && d < 25 && w > 14 && rings.length === 1
  const rim = pitched ? 0.67 : 0.56
  let area = 0
  for (const r of rings) {
    for (let i = 0; i < r.length; i++) {
      const p = r[i],
        q = r[(i + 1) % r.length]
      b.wall(p, q, y + h, rim, '#e6dfd4')
      if (r !== rings[0]) continue
      area += p[0] * q[1] - p[1] * q[0]
    }
  }
  if (pitched) {
    b.at(x, y + h + rim, z, a)
    roof(0, 0, 0, w + 1.2, d + 1.2, Math.min(d * 0.23, 4), pitch, 0.22)
  } else if (id !== 19725659 && w > 16 && d > 7) {
    // Place equipment only where the complete base fits inside the roof,
    // excluding light wells and the empty centre of U-shaped buildings.
    const count = Math.min(4, Math.floor(w / 14)),
      c = Math.cos(a),
      s = Math.sin(a)
    for (let j = 0; j < count; j++) {
      const offset = (j - (count - 1) / 2) * 6
      const u = x + c * offset,
        v = z - s * offset
      if (
        ![
          [2, 1.3],
          [-2, 1.3],
          [2, -1.3],
          [-2, -1.3],
          [0, 0],
        ].every(([p, q]) => contains(rings, u + p * c + q * s, v - p * s + q * c))
      )
        continue
      b.at(u, y + h, v, a)
      b.box(0, 0, 0, 3.6, 1.38, 2.4, '#c8c8be')
      b.box(0, 1.36, 0, 3.83, 0.16, 2.6, '#e1e0d5')
      b.box(0, 1.53, 0, 2.65, 0.07, 1.3, '#788184')
      b.box(0, 0.46, 1.204, 3.05, 0.63, 0.04, '#656e6f')
    }
  }
  if (h < 5 || [19725659, 11873107].includes(id)) return
  const dressed = new Set()
  for (const { edge, t, main } of portals(rings[0], tags.entries)) {
    const { dx, dz, length } = edge
    const angle = Math.atan2(dz, -dx) + (area < 0 ? Math.PI : 0)
    const width = Math.min(length - 0.8, main ? clamp(length * 0.24, 2.8, 6.2) : 2.1)
    const pad = (width + 0.66) / (2 * length),
      anchor = clamp(t, pad, 1 - pad)
    const u = edge.x + dx * anchor,
      v = edge.z + dz * anchor
    const base = ground(u, v)
    if (base + 4 > y + h) continue
    b.at(u, base, v, angle)
    const stone = type === finish.redwood ? '#d0be9f' : '#d8d5c9'
    const depth = main ? 1.95 : 1.05
    b.box(0, -0.45, 0, width + 0.68, 4.08, 0.42, stone)
    entrance(b, 0, 0.17, 0.22, width, 3.05, type === finish.redwood, main ? 4 : 2)
    b.box(0, 3.58, depth / 2, width + 0.95, 0.23, depth, stone)
    b.box(0, 3.79, depth / 2, width + 1.06, 0.09, depth + 0.14, '#818682')
    b.box(0, -0.36, 0.67, width + 0.72, 0.54, 1.46, '#ada89c')
    if (main)
      for (const side of [-1, 1]) {
        b.box(side * (width / 2 + 0.17), 0, 1.35, 0.27, 3.6, 0.35, stone)
        b.box(side * (width / 2 + 0.17), -0.29, 1.35, 0.39, 0.82, 0.41, '#a5a39b')
      }
    if (dressed.has(edge) || length < 14) continue
    dressed.add(edge)
    b.at(edge.x + dx * 0.5, y, edge.z + dz * 0.5, angle)
    b.box(0, h - 0.31, 0.03, length, 0.29, 0.44, '#cfcabf')
    if (type === finish.residence || type === finish.classroom) {
      for (let i = 1; i < floors; i++)
        b.box(0, 0.7 + ((h - 0.7) * i) / floors, 0.16, length, 0.16, 0.48, stone)
    }
  }
}
