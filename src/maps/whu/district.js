import { generator } from './geometry.js'
import { finish } from './materials.js'

const warm = ['#f4e7cf', '#e6daca', '#e6ddcd', '#f3e3c9']
const cool = ['#ebe8e3', '#dcdedc', '#f7f3ee', '#d9d1c2']
const deck = ['#b0b1aa', '#9fa6a2', '#b2a79a', '#aca9a2', '#b0b3af']

// Keep appearance stable when contributors insert a new footprint or reorder OSM data.
export function appearance(id, name, kind, h, d) {
  const rand = generator(id)
  const choose = (a) => a[Math.floor(rand() * a.length)]
  const hall = /公寓|宿舍|[一二三四五六七八九十]舍|学生新|教工/.test(name) || kind === 3
  const old = kind === 2 && !/体育馆|附馆/.test(name)
  const brick = !hall && !old && kind === 1 && h < 22 && rand() < 0.17
  const academic = /学院|教学|实验|中心|研究|图书|科技|医院/.test(name)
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
  return {
    type,
    wall: brick ? '#fff9ee' : choose(old || hall || type === finish.stone ? warm : cool),
    roof: choose(deck),
    pitch: old ? '#387b76' : kind === 3 && rand() < 0.46 ? '#ae6952' : null,
    floors: Math.max(1, Math.round(h / (hall ? 3.16 : academic ? 3.95 : 3.56))),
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

export function districtBuilding(b, building, ground, roof) {
  const [id, name, height, kind, [x, z, w, d, a], rings] = building
  const y = ground(x, z),
    h = id === 19725659 ? 14 : id === 19078057 ? 11 : height
  const { type, wall, roof: top, floors, pitch } = appearance(id, name, kind, h, d)
  const low = Math.min(...rings[0].map(([u, v]) => ground(u, v)), y) - 1.3
  b.at()
  b.polygon(rings, low, y - low + 0.71, '#a69c8f')
  b.polygon(rings, y + 0.7, h - 0.7, wall, top, type, floors)
  if (!kind) return
  const pitched = pitch && d < 25 && w > 14
  const rim = pitched ? 0.67 : 0.56
  let longest = 0,
    area = 0,
    door
  for (const r of rings) {
    for (let i = 0; i < r.length; i++) {
      const p = r[i],
        q = r[(i + 1) % r.length]
      b.wall(p, q, y + h, rim, '#e6dfd4')
      if (r !== rings[0]) continue
      area += p[0] * q[1] - p[1] * q[0]
      const length = Math.hypot(q[0] - p[0], q[1] - p[1])
      if (length > longest) {
        longest = length
        door = [p, q]
      }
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
  if (longest < 11 || h < 6 || [19725659, 11873107].includes(id)) return
  const [[u, v], [p, q]] = door
  const angle = Math.atan2(q - v, u - p) + (area < 0 ? Math.PI : 0)
  b.at((u + p) / 2, y, (v + q) / 2, angle)
  const width = Math.min(longest * 0.29, 6.8)
  b.box(0, -0.1, 0, width + 0.53, 3.95, 0.39, '#bab5aa')
  b.box(0, 0, 0.24, width, 3.46, 0.16, '#445461', finish.curtain, 1, 2)
  b.box(0, 3.63, 0.73, width + 1.14, 0.29, 1.77, '#dad9cf')
  for (const side of [-1, 1]) b.box(side * width * 0.5, 0, 0.38, 0.34, 3.72, 0.52, '#d6d1c5')
  if (longest > 18) {
    b.box(0, h - 0.31, 0.03, longest, 0.29, 0.44, '#cfcabf')
    if (type === finish.residence) {
      for (let i = 1; i < floors; i++)
        b.box(0, 0.7 + ((h - 0.7) * i) / floors, 0.17, longest, 0.18, 0.53, '#d4cdc2')
    }
  }
}
