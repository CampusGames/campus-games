import { surface } from '../../view/standard.js'
import { finish, finishes, reflections } from './materials.js'
import * as T from 'three'

export const TAU = Math.PI * 2
export function generator(seed = 1360) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
export function texture(size, draw, h = size) {
  const c = document.createElement('canvas')
  c.width = size
  c.height = h
  draw(c.getContext('2d'), size, h)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  map.wrapS = map.wrapT = T.RepeatWrapping
  return map
}
function tiles() {
  return texture(256, (ctx, s) => {
    for (let i = 0; i < 8; i++) {
      const grad = ctx.createLinearGradient(32 * i, 0, 32 * i + 32, 0)
      for (const [t, c] of [
        [0, '#9a9a9a'],
        [0.24, '#efefef'],
        [0.55, '#fafafa'],
        [0.85, '#dedede'],
        [1, '#aaa'],
      ])
        grad.addColorStop(t, c)
      ctx.fillStyle = grad
      ctx.fillRect(i * 32, 0, 32, s)
    }
    const rand = generator(1928)
    for (let col = 0; col < 8; col++)
      for (let row = 0; row < 8; row++) {
        const x = col * 32,
          y = row * 32
        ctx.fillStyle = 'rgba(5,20,17,' + rand() * 0.18 + ')'
        ctx.fillRect(x, y, 32, 32)
        ctx.fillStyle = '#061d2360'
        ctx.fillRect(x, y, 32, 3)
        ctx.fillStyle = '#edf6e96b'
        ctx.fillRect(x + 4, y - 2, 23, 2)
        ctx.fillStyle = '#f0ffff4a'
        ctx.fillRect(x + 8, y + 5, 3, 21)
      }
  })
}
// Batch static faces by material to keep rendering costs independent of window count.
export class Batch {
  constructor(scene) {
    this.scene = scene
    this.batches = new Map()
    this.maps = finishes(texture, generator, tiles)
    this.finishCount = this.maps.length
    this.colors = new Map()
    this.at()
  }
  at(x = 0, y = 0, z = 0, a = 0) {
    this.x = x
    this.y = y
    this.z = z
    this.a = a
    this.c = Math.cos(a)
    this.s = Math.sin(a)
  }
  world(x, y, z) {
    return [this.x + x * this.c + z * this.s, this.y + y, this.z - x * this.s + z * this.c]
  }
  face(points, color, m = 0, uv) {
    let b = this.batches.get(m)
    if (!b) {
      b = { p: [], uv: [], col: [], idx: [] }
      this.batches.set(m, b)
    }
    const n = b.p.length / 3
    if (!this.colors.has(color)) this.colors.set(color, new T.Color(color).toArray())
    const rgb = this.colors.get(color)
    for (let i = 0; i < points.length; i++) {
      const p = points[i]
      b.p.push(
        this.x + p[0] * this.c + p[2] * this.s,
        this.y + p[1],
        this.z - p[0] * this.s + p[2] * this.c,
      )
      b.col.push(...rgb)
      if (m) b.uv.push(...(uv?.[i] || [0, 0]))
      if (i >= 2) b.idx.push(n, n + i - 1, n + i)
    }
  }
  flush() {
    for (const [id, b] of this.batches) {
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3))
      g.setAttribute('color', new T.Float32BufferAttribute(b.col, 3))
      if (id) g.setAttribute('uv', new T.Float32BufferAttribute(b.uv, 2))
      g.setIndex(b.idx)
      g.computeVertexNormals()
      const m = new T.MeshLambertMaterial({ map: this.maps[id], side: T.DoubleSide, vertexColors: true })
      if (id < this.finishCount) {
        surface(m, id === finish.tile ? 'tiles' : 'stone')
        if (id && ![finish.tile, finish.aluminium, finish.limestone].includes(id)) reflections(m)
      }
      const mesh = new T.Mesh(g, m)
      mesh.castShadow = mesh.receiveShadow = true
      this.scene.add(mesh)
    }
    this.batches.clear()
  }
  wall(a, b, y, h, color, m = 0, floors = 1, bays) {
    const len = Math.hypot(a[0] - b[0], a[1] - b[1])
    const u = bays || Math.max(1, Math.round(len / 3.15))
    const offset =
      m && m !== finish.limestone && m !== finish.aluminium
        ? Math.floor(Math.abs(this.x + a[0] + a[1])) % 4
        : 0
    this.face(
      [
        [a[0], y, a[1]],
        [b[0], y, b[1]],
        [b[0], y + h, b[1]],
        [a[0], y + h, a[1]],
      ],
      color,
      len < 1.5 ? 0 : m,
      [
        [offset, 0],
        [u + offset, 0],
        [u + offset, floors],
        [offset, floors],
      ],
    )
  }
  box(x, y, z, w, h, d, color, m = 0, floors = 1, bays) {
    const a = x - w / 2,
      b = x + w / 2,
      l = z - d / 2,
      r = z + d / 2
    this.wall([a, r], [b, r], y, h, color, m, floors, bays)
    this.wall([b, l], [a, l], y, h, color, m, floors, bays)
    this.wall([b, r], [b, l], y, h, color, m, floors)
    this.wall([a, l], [a, r], y, h, color, m, floors)
    this.face(
      [
        [a, y + h, r],
        [b, y + h, r],
        [b, y + h, l],
        [a, y + h, l],
      ],
      color,
    )
    this.face(
      [
        [a, y, l],
        [b, y, l],
        [b, y, r],
        [a, y, r],
      ],
      color,
    )
  }
  polygon(rings, y, h, wall, roof = wall, m = 0, floors = 1) {
    const holes = rings.map((r) => r.map(([x, z]) => new T.Vector2(x, z)))
    const tris = T.ShapeUtils.triangulateShape(holes[0], holes.slice(1))
    const flat = holes.flat()
    for (const t of tris)
      this.face(
        t.map((k) => [flat[k].x, y + h, flat[k].y]),
        roof,
      )
    for (const r of rings)
      r.forEach((p, i) => this.wall(p, r[(i + 1) % r.length], y, h, wall, m, floors))
  }
  drum(x, y, z, r, top, h, n, color, start = 0) {
    const point = (i, d, h) => [
      x + Math.cos((i * TAU) / n + start) * d,
      y + h,
      z + Math.sin((i * TAU) / n + start) * d,
    ]
    for (let i = 0; i < n; i++) {
      this.face([point(i, r, 0), point(i, top, h), point(i + 1, top, h), point(i + 1, r, 0)], color)
      if (top) this.face([point(i, top, h), [x, y + h, z], point(i + 1, top, h)], color)
    }
  }
  // A slender rectangular beam with an arbitrary direction in local space.
  bar(a, b, r, color) {
    const v = new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize()
    const x = new T.Vector3()
      .crossVectors(v, Math.abs(v.y) > 0.99 ? new T.Vector3(0, 0, 1) : new T.Vector3(0, 1, 0))
      .setLength(r)
    const y = new T.Vector3().crossVectors(v, x).setLength(r)
    function pt(p, i) {
      return new T.Vector3()
        .fromArray(p)
        .addScaledVector(x, i % 4 < 2 ? 1 : -1)
        .addScaledVector(y, (i + 1) % 4 < 2 ? 1 : -1)
        .toArray()
    }
    for (let i = 0; i < 4; i++) this.face([pt(a, i), pt(a, i + 1), pt(b, i + 1), pt(b, i)], color)
  }
  sign(x, y, z, w, h, txt, ink = '#253a39', bg = '#e8deca') {
    const id =
      this.maps.push(
        texture(
          768,
          (ctx, s, b) => {
            ctx.fillStyle = bg
            ctx.fillRect(0, 0, s, b)
            ctx.fillStyle = ink
            ctx.textAlign = 'center'
            ctx.textBaseline = 'middle'
            ctx.font =
              'bold ' +
              Math.min(b * 0.83, (s / txt.length) * 0.87) +
              'px STKaiti, KaiTi, Songti SC, serif'
            for (let i = 0; i < txt.length; i++)
              ctx.fillText(txt[i], (s * (i + 0.5)) / txt.length, b * 0.54)
          },
          Math.round((768 * h) / w),
        ),
      ) - 1
    this.face(
      [
        [x - w / 2, y, z],
        [x + w / 2, y, z],
        [x + w / 2, y + h, z],
        [x - w / 2, y + h, z],
      ],
      '#fff',
      id,
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
    )
  }
}
