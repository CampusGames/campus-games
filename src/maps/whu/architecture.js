import { Batch, generator, TAU } from './geometry.js'
import { wanlin, zall, songqing } from './venues.js'
import { administration, science } from './heritage.js'
import { finish } from './materials.js'
import { entrance, cornice, brackets, mullions } from './details.js'
import { faculties, faculty } from './faculties.js'
import { streetLights } from './streets.js'
import { districtBuilding } from './district.js'
const stone = '#e6d9c1',
  shadow = '#bcae96',
  roofBlue = '#308681',
  trim = '#e2d6b8',
  dark = '#32525b',
  glaze = '#377f7a',
  gold = '#daa95b'
const special = new Set([
  104108001, 153744434, 103753737, 19232955, 19232956, 103753740, 1383419887, 1383419888, 103753734,
  103940632, 1444076093, 103752732, 1389860246, 869323037, 1488493449,
])
export function architecture(scene, data, ground) {
  const b = new Batch(scene),
    rng = generator(1893)
  const box = b.box.bind(b),
    drum = b.drum.bind(b),
    bar = b.bar.bind(b)
  // Swept, tiled hip roofs with an overhanging edge, upturned corners and hip ridges.
  function roof(x, y, z, w, d, h, color = roofBlue, flare = 1) {
    const ridge = Math.max(w - d * 0.72, w * 0.19) / 2
    const profile = [0, 0.22, 0.5, 0.76, 1]
    function point(s, t, k) {
      const width = w * 0.5 * (1 - t) + ridge * t
      return [
        x + width * s,
        y +
          h * (0.56 * t + 0.44 * t * t) +
          flare * (Math.pow(Math.abs(s), 5) * (1 - t) ** 2 + 0.36 * t ** 3 * Math.abs(s) ** 7),
        z + k * d * 0.5 * (1 - t),
      ]
    }
    for (const k of [-1, 1]) {
      for (let j = 0; j < 12; j++) {
        const s = j / 6 - 1,
          a = (j + 1) / 6 - 1
        const p = point(s, 0, k),
          q = point(a, 0, k)
        bar(p, q, 0.16, '#486c64')
        bar([p[0], p[1] - 0.11, p[2] - k * 0.12], [q[0], q[1] - 0.11, q[2] - k * 0.12], 0.14, '#a18a67')
        bar([p[0], p[1] - 0.26, p[2]], [q[0], q[1] - 0.26, q[2]], 0.13, glaze)
        if (k === 1) bar(point(s, 1, k), point(a, 1, k), 0.22, trim)
        for (let n = 1; n < profile.length; n++) {
          const l = profile[n - 1],
            r = profile[n]
          b.face([point(s, l, k), point(a, l, k), point(a, r, k), point(s, r, k)], color, 3, [
            [(s * w) / 4, (l * d) / 4],
            [(a * w) / 4, (l * d) / 4],
            [(a * w) / 4, (r * d) / 4],
            [(s * w) / 4, (r * d) / 4],
          ])
        }
      }
      for (let n = 1; n < profile.length; n++) {
        const l = profile[n - 1],
          r = profile[n]
        b.face([point(k, l, -1), point(k, l, 1), point(k, r, 1), point(k, r, -1)], color, 3, [
          [-d / 4, (l * d) / 4],
          [d / 4, (l * d) / 4],
          [d / 4, (r * d) / 4],
          [-d / 4, (r * d) / 4],
        ])
        for (const s of [-1, 1]) bar(point(k, l, s), point(k, r, s), 0.16, trim)
      }
      const end = point(k, 1, 1)
      bar(end, [end[0] + k * 0.4, end[1] + flare * 0.9, end[2]], 0.19, trim)
      for (const s of [-1, 1]) {
        const p = point(k, 0, s)
        bar(p, [p[0] + k * 0.39, p[1] + flare * 0.66, p[2] + s * 0.3], 0.11, trim)
      }
    }
  }
  function stairs(x, z, w, depth, n, rise, base = 0) {
    // Extend foundations below the grade on sloping approach paths.
    if (base === 0) {
      const [u, y, v] = b.world(x, 0, z)
      const extra = Math.min(16, Math.ceil((y - ground(u, v)) / 0.155))
      if (extra > 1) {
        const ledge = extra * 0.32
        stairs(x, z + ledge, w, ledge, extra, extra * 0.154, -extra * 0.154)
      }
      box(x, -3.45, z - depth / 2, w - 0.03, 3.38, depth - 0.03, shadow)
    }
    for (let j = 0; j < n; j++) {
      const front = z - (depth * j) / n + 0.016,
        top = base + (rise * (j + 1)) / n
      b.wall([x - w / 2, front], [x + w / 2, front], top - 0.061, 0.043, '#978775')
      box(
        x,
        base - 0.25,
        z - (depth * (j + 0.5)) / n,
        w,
        (rise * (j + 1)) / n + 0.25,
        depth / n + 0.01,
        '#e7d7bf',
      )
    }
  }
  function block(x, y, z, w, h, d, floors = 3, c = stone) {
    box(x, y - 2, z, w + 0.42, 2.65, d + 0.42, shadow)
    box(x, y + 0.64, z, w, h - 0.64, d, c, 1, floors)
    cornice(b, x, y + h - 0.18, z, w, d)
    for (const side of [-1, 1]) {
      const face = z + (side * d) / 2
      for (const k of [-1, 1]) {
        box(x + k * (w / 2 - 0.25), y + 0.61, face, 0.65, h - 0.94, 0.66, '#d0c0a8')
        box(x + k * (w / 2 - 0.25), y + 0.28, face, 0.83, 0.82, 0.85, shadow)
      }
      box(x, y + 0.54, face, w, 0.16, 0.45, trim)
      box(x, y + h - 1.02, face, w, 0.17, 0.42, '#bdad94')
    }
    box(x, y + h + 0.05, z, w + 0.2, 0.5, d + 0.2, '#5d6d61')
  }
  function gardenHall(x, z, w, d, a) {
    b.at(x, 39, z, a)
    for (let side of [-1, 1]) {
      block(0, 0, side * (d / 2 - 4.3), w, 11, 8.6)
      const front = (side * d) / 2
      brackets(b, 0, 11.36, front, w, Math.round(w / 1.36), side)
      for (let i = -4; i <= 4; i++) box((i * w) / 10, 0.72, front, 0.32, 9.65, 0.48, trim)
      roof(0, 11.6, side * (d / 2 - 4.3), w + 2.6, 11.2, 3.45, glaze, 0.64)
    }
    const facade = d / 2
    box(0, 0.42, facade + 0.16, 8.9, 8, 0.51, stone, finish.limestone, 1, 1.14)
    entrance(b, 0, 0.57, facade + 0.49, 4.04, 4.3, true)
    for (const k of [-1, 1]) {
      box(k * 3.26, 0.5, facade + 0.95, 0.78, 6.82, 0.84, trim)
      box(k * 3.26, 0.21, facade + 0.95, 1.18, 1.03, 1.16, shadow)
    }
    box(0, 6.62, facade + 0.76, 8.66, 0.54, 2.54, shadow)
    roof(0, 7.12, facade + 0.67, 9.58, 3.31, 1.3, glaze, 0.51)
    stairs(0, facade + 3.65, 8.85, 3.57, 5, 0.66)
    b.at(x, 39, z, a + Math.PI / 2)
    for (let side of [-1, 1]) {
      block(0, 0, side * (w / 2 - 4.3), d - 16, 11, 8.6)
      brackets(b, 0, 11.36, (side * w) / 2, d - 16, Math.round((d - 16) / 1.52), side)
      roof(0, 11.6, side * (w / 2 - 4.3), d - 7.6, 10.9, 3.5, glaze, 0.6)
    }
  }
  function library() {
    b.at(15.5, 39, -57.8, 0.213)
    box(0, -1, 0, 39.6, 2.25, 38.6, shadow)
    box(0, 0, -11.5, 53, 1.35, 15.6, stone)
    block(0, 1, -12, 52, 13.4, 13.5)
    block(0, 1, 1, 26, 13, 24)
    roof(0, 14.75, -12, 55.6, 16, 5.1, '#328b8e', 1.25)
    box(0, 1.12, 9, 38.3, 11.6, 12.4, stone, 1, 3)
    box(0, 1.13, 15.27, 32.2, 10.57, 0.32, '#ddcfb8', finish.limestone, 2.02, 3.54)
    entrance(b, 0, 1.32, 15.5, 4.92, 4.35, true)
    for (const x of [-10.9, 10.9]) entrance(b, x, 1.28, 15.48, 3.5, 4.1, true)
    b.sign(0, 6.14, 15.72, 2.37, 0.72, '图书馆', '#4e3825', '#c8a364')
    for (const x of [-2.69, 2.69]) {
      box(x, 1.2, 15.64, 0.27, 5.71, 0.32, trim)
      box(x, 1.24, 15.68, 0.47, 0.53, 0.48, shadow)
    }
    box(0, 6.95, 15.71, 5.66, 0.32, 0.57, trim)
    for (const k of [-1, 1]) {
      const face = 19.19 * k
      for (let j = -2; j <= 2; j++) box(face, 1.27, 9 + j * 2.52, 0.68, 11.44, 0.46, stone)
      box(face, 9.55, 9, 0.62, 0.3, 13.3, shadow)
      box(face, 10.15, 9, 0.75, 0.23, 13.3, trim)
    }
    for (const x of [-17, -15.6, -8, -6.65, 6.65, 8, 15.6, 17]) {
      box(x, 1.1, 18.3, 0.74, 9.7, 0.85, stone)
      box(x, 1.18, 18.3, 1, 1.05, 1.05, shadow)
      box(x, 9.75, 18.3, 1.3, 1, 1.45, trim)
      box(x, 2.17, 18.3, 1.18, 0.22, 1.19, trim)
      box(x, 9.28, 18.3, 0.96, 0.38, 1.03, shadow)
      box(x, 9.53, 18.3, 1.27, 0.25, 1.25, trim)
      box(x, 10.04, 19.07, 0.62, 0.62, 0.1, shadow)
      box(x, 10.16, 19.14, 0.38, 0.38, 0.12, stone)
    }
    box(0, 10.35, 17.8, 38.7, 1.55, 3.25, '#bcb092')
    for (let x = -18; x <= 18; x += 1.2) box(x, 11.85, 19.15, 0.58, 0.86, 1.4, stone)
    for (const x of [-11.84, 0, 11.84]) {
      const w = x ? 6.3 : 11.34
      mullions(b, x, 10.55, 19.49, w, 0.91, Math.round(w / 2.06), 1, '#8d7960')
      box(x, 9.78, 18, w, 0.53, 3.87, trim)
      box(x, 10.27, 18.77, w, 0.16, 1.7, shadow)
    }
    brackets(b, 0, 12.79, 19.24, 38.1, 27)
    box(0, 12.57, 12, 39, 0.64, 15.3, glaze)
    roof(0, 13.23, 12, 42.6, 17.7, 5.15, '#2e9193', 1.52)
    for (const s of [-1, 1]) {
      const x = s * 17.96
      b.face(
        [
          [x - 4.73, 13.3, 18.88],
          [x + 4.73, 13.3, 18.88],
          [x, 17.45, 18.88],
        ],
        stone,
      )
      b.face(
        [
          [x - 2.64, 13.81, 18.95],
          [x + 2.64, 13.81, 18.95],
          [x, 16.36, 18.95],
        ],
        dark,
      )
      for (const k of [-1, 1]) {
        const p = [x + k * 5.02, 13.36, 19.21],
          q = [x, 17.86, 19.21]
        bar(p, q, 0.24, trim)
        bar([x + k * 4.97, 13.13, 19.46], [x, 17.57, 19.46], 0.1, glaze)
      }
      box(x, 13.41, 19.04, 0.19, 3.33, 0.21, trim)
      box(x, 14.22, 19.04, 4.67, 0.19, 0.18, trim)
    }
    stairs(0, 24, 24, 4.9, 9, 1.24)
    for (const side of [-1, 1]) {
      box(13.7 * side, -0.12, 21, 3.5, 1.37, 5.5, trim)
      for (const t of [-1, 1]) {
        box(side * 18.9, 1, 9 + t * 5.9, 1.24, 13.5, 1.24, stone)
        box(side * 18.9, 14, 9 + t * 5.9, 1.5, 1, 1.5, trim)
      }
    }
    // Octagonal reading room, clerestory and crown.
    const oct = (y, r, t, h, c) => drum(0, y, -1.7, r, t, h, 8, c, TAU / 16)
    oct(13, 12.25, 12.25, 7, stone)
    oct(19.8, 12.7, 12.7, 0.6, trim)
    oct(20.35, 11.8, 11.8, 2.15, dark)
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8 + 0.213
      b.at(15.5 - 1.7 * Math.sin(0.213), 39, -57.8 - 1.7 * Math.cos(0.213), a)
      for (let j = -2; j <= 2; j++) box(j * 2.15, 20, 10.95, 0.55, 2.65, 0.62, stone)
      box(0, 19, 11.37, 9.6, 0.48, 0.64, trim)
      box(0, 19.71, 11.25, 9.54, 0.23, 0.98, shadow)
      brackets(b, 0, 22.85, 11.73, 9.37, 8)
      for (const x of [-4.11, 4.11]) box(x, 15.7, 11.38, 0.54, 3.27, 0.52, trim)
      box(0, 17.79, 11.33, 9.35, 0.19, 0.45, shadow)
      for (let j = -4; j <= 4; j++) box(j * 1.06, 22, 11.56, 0.6, 1.08, 1.6, stone)
      for (let j = -5; j < 5; j++) {
        const pt = (s, t) => [
          s * (1 - t * 0.78),
          22.95 + 5.6 * (t * 0.52 + t * t * 0.48) + 1.7 * Math.pow(Math.abs(s) / 5.6, 4) * (1 - t),
          13.5 * (1 - t * 0.78),
        ]
        let x = j * 1.118
        for (let k = 0; k < 5; k++) {
          let l = k / 5,
            r = (k + 1) / 5
          b.face([pt(x, l), pt(x + 1.118, l), pt(x + 1.118, r), pt(x, r)], '#238589', 3, [
            [x / 2, l * 5],
            [x / 2 + 0.56, l * 5],
            [x / 2 + 0.56, r * 5],
            [x / 2, r * 5],
          ])
          if (j === -5) bar(pt(x, l), pt(x, r), 0.19, trim)
        }
        bar(pt(x, 0), pt(x + 1.118, 0), 0.23, trim)
        if (j === -5) bar(pt(x, 0), [-6.15, 25.62, 14.4], 0.17, trim)
      }
    }
    b.at(15.5, 39, -57.8, 0.213)
    oct(28.3, 3.4, 3.15, 0.8, trim)
    oct(29, 2.27, 2.27, 1.3, stone)
    oct(30.3, 2.6, 2.16, 0.52, trim)
    oct(30.82, 1.06, 0.72, 3.14, '#735d42')
    for (let j = 0; j < 7; j++) oct(30.89 + j * 0.44, 1.38 - j * 0.071, 1.4 - j * 0.071, 0.16, '#b4935b')
    oct(33.93, 0.88, 0.16, 0.72, gold)
    gardenHall(103.4, -54.8, 32, 40, 0.214)
    gardenHall(-52.9, -25.7, 34, 48, 0.09)
  }
  function dormitories() {
    b.at(33.8, 23, 21.1, 0.222)
    for (const x of [-80.7, -26.9, 26.9, 80.7]) {
      // Four stone-lined light wells. The roof meets the library terrace at the back.
      box(x, -3, -11, 46, 6, 30, shadow)
      box(x, 10, -12, 33, 3.4, 14, '#a18d76')
      for (const s of [-1, 1]) {
        box(x, 1.7, -12 + s * 12.5, 46, 14.55, 8.9, stone, finish.redwood, 4, 13)
        box(x, 16, -12 + s * 12.5, 46, 0.62, 9.36, '#e6d7c4')
        box(x, 16.6, -12 + s * 7.94, 46, 0.58, 0.28, trim)
        box(x + s * 19.5, 1.6, -12, 7, 14.69, 16.3, stone, finish.redwood, 4)
        box(x + s * 19.5, 16, -12, 7.4, 0.62, 16.42, '#ebdcc8')
        box(x + s * 15.9, 16.6, -12, 0.24, 0.51, 16.5, trim)
      }
      box(x, 1, 6, 40, 11, 6, '#f0e6d2', finish.redwood, 3, 12)
      box(x, 11.6, 6, 40, 0.58, 6.4, shadow)
      roof(x, 12.28, 6, 40.3, 7, 1.9, roofBlue, 0.26)
      for (let i = -6; i <= 6; i++) box(x + i * 3.28, 1, 9.05, 0.27, 10.72, 0.38, trim)
      box(x, 0.1, 9.2, 40, 1.3, 0.5, shadow)
      for (let j = 0; j <= 3; j++) box(x, 1.05 + j * 3.56, 9.16, 40, 0.21, 0.54, trim)
      for (const side of [-1, 1]) {
        box(x + side * 12.81, 1.4, 9.4, 0.11, 10.5, 0.14, '#806d5b')
        for (let j = 0; j < 3; j++) {
          const u = x + side * (5 + j * 3.33),
            y = 2 + j * 3.63
          box(u, y - 0.12, 9.14, 2.23, 0.18, 0.52, trim)
          bar([u + side * 0.87, y, 9.16], [u + side * 0.35, y, 9.81], 0.062, '#5c3527')
          bar([u + side * 0.87, y + 2.12, 9.16], [u + side * 0.35, y + 2.12, 9.81], 0.062, '#5c3527')
          box(u + side * 0.35, y, 9.81, 0.1, 2.13, 0.11, '#5c3527')
        }
      }
      box(x, 16.54, 4.87, 46, 0.54, 0.36, stone)
      for (let i = -4; i <= 4; i++) box(x + i * 4.6, 16.54, 4.87, 0.42, 0.78, 0.42, stone)
    }
    for (const x of [-53.8, 0, 53.8]) {
      for (const s of [-1, 1]) {
        box(x + s * 5.7, -2, 4.8, 4.9, 19, 10.9, stone, finish.redwood, 5, 1)
        box(x + s * 3.46, -2, 10.36, 0.63, 10, 0.54, trim)
        box(x + s * 7.92, -2, 10.32, 0.5, 19, 0.63, trim)
        box(x + s * 3.55, -2, -10, 0.96, 18.8, 24, '#e4d4ba', finish.redwood, 5)
        box(x + s * 3.37, 1.07, 10.52, 0.76, 6.94, 0.51, '#d8c5a8')
        box(x + s * 3.45, 7.69, 10.52, 0.95, 0.28, 0.76, trim)
        box(x + s * 3.55, 0.1, 10.58, 1.14, 1.6, 0.82, shadow)
        bar([x + s * 2.84, 3.06, 2], [x + s * 2.84, 17, -19], 0.063, '#595145')
        for (let j = 0; j < 7; j++)
          box(x + s * 2.84, 2 + j * 2.28, 2 - j * 3.45, 0.085, 1.1, 0.1, '#595145')
        box(x + s * 4.2, 16.5, -10, 1, 0.7, 27, stone)
      }
      for (let j = 0; j < 20; j++) {
        const arch = (k, r, z) => [
          x + Math.cos((k * Math.PI) / 20) * r,
          7.8 + Math.sin((k * Math.PI) / 20) * r,
          z,
        ]
        let p = arch(j, 3.25, 10.25),
          q = arch(j + 1, 3.25, 10.25)
        b.face([p, q, [q[0], 13, 10.25], [p[0], 13, 10.25]], stone)
        b.face([p, q, arch(j + 1, 3.25, -1), arch(j, 3.25, -1)], '#a79983')
        b.face(
          [
            arch(j, 3.25, 10.39),
            arch(j + 1, 3.25, 10.39),
            arch(j + 1, 3.82, 10.39),
            arch(j, 3.82, 10.39),
          ],
          j % 2 ? '#d2bf9f' : '#dfcfb6',
        )
      }
      box(x, 13, 4.75, 6.6, 4.05, 11, stone, finish.limestone, 1, 1)
      for (const k of [-1, 1]) {
        box(x + k * 1.97, 13.27, 10.32, 0.97, 2.4, 0.24, trim, finish.redwood, 1, 1)
        box(x + k * 3.42, 7.86, 10.4, 0.43, 9.11, 0.47, shadow)
      }
      for (let j = 0; j < 16; j++) {
        const point = (n, r) => [
          x + Math.cos((n * TAU) / 16) * r,
          14.52 + Math.sin((n * TAU) / 16) * r,
          10.42,
        ]
        b.face([point(j, 0.83), point(j + 1, 0.83), [x, 14.52, 10.42]], '#536364')
        bar(point(j, 0.87), point(j + 1, 0.87), 0.087, '#b7a388')
      }
      box(x, 16.9, 4.8, 16.7, 0.66, 11.7, trim)
      box(x, 17.48, 4.8, 13.42, 2.6, 8.6, stone, finish.redwood, 1, 7)
      box(x, 19.9, 4.8, 14.25, 0.55, 9.3, glaze)
      brackets(b, x, 20.28, 9.09, 13.46, 12)
      roof(x, 20.42, 4.8, 15.85, 10.45, 3.42, roofBlue, 1.08)
      stairs(x, 15, 6.45, 13, 22, 3.2, -1.23)
      stairs(x, 2, 6.45, 21, 63, 13.9, 2)
      box(x, 15.8, -23, 6.5, 0.47, 8, trim)
    }
  }
  function paifang() {
    b.at(-508.9, 7, 699.2, -0.88)
    for (const x of [-6.9, -3.8, 3.8, 6.9]) {
      const h = Math.abs(x) < 4 ? 9.2 : 8.66
      box(x, -0.1, 0, 0.65, h, 0.64, '#ece6dc')
      for (let i = 0; i < 6; i++) box(x, i * 0.24, 0, 0.98 - i * 0.06, 0.25, 2.35 - i * 0.27, stone)
      drum(x, h - 0.98, 0, 0.44, 0.44, 1.36, 12, trim)
      for (let i = 0; i < 5; i++) drum(x, h + i * 0.22 - 1, 0, 0.455, 0.46, 0.05, 16, shadow)
      for (let j = 0; j < 14; j++) {
        const a = (j * TAU) / 14
        box(x + 0.433 * Math.sin(a), h - 1.01, 0.433 * Math.cos(a), 0.048, 1.39, 0.048, '#afa99b')
      }
      for (const s of [-1, 1]) {
        box(x, 0.07, s * 0.73, 0.91, 0.23, 1.44, trim)
        bar([x, 0.41, s * 1.13], [x, 1.77, s * 0.36], 0.23, trim)
      }
    }
    for (const x of [-5.32, 0, 5.32]) {
      const y = x ? 4.58 : 5.12,
        w = x ? 2.6 : 7.04
      box(x, y, 0, w, 2.25, 0.54, '#f4efe4')
      box(x, y - 0.12, 0, w, 0.19, 0.64, '#b5b0a6')
      box(x, y + 1.31, 0, w, 0.17, 0.85, '#8c8c7d')
      for (const side of [-1, 1]) {
        for (let j = 0; j < w / 0.188; j++) {
          const u = x - w / 2 + 0.082 + j * 0.188
          bar([u, y + 1.92, 0], [u, y + 1.45, side * 0.71], 0.088, j % 2 ? '#3c8b84' : '#317974')
          bar([u, y + 1.43, side * 0.68], [u, y + 1.41, side * 0.73], 0.101, '#4d9d95')
        }
      }
      box(x, y + 2, 0, w, 0.28, 0.51, '#ece9df')
    }
    b.sign(0, 5.18, 0.283, 6.68, 1.14, '學大漢武立國', '#302c26', '#f2ecdf')
    b.at(-508.9, 7, 699.2, Math.PI - 0.88)
    b.sign(0, 5.18, 0.283, 6.68, 1.14, '醫農工理法文')
  }
  function grounds() {
    b.at(15.5, 39, -57.8, 0.213)
    // Paved square with planted borders flanking the main library.
    for (const s of [-1, 1]) {
      for (const x of [23.3, 25.2]) {
        box(x * s, 0.03, 10, 1.91, 0.52, 28, shadow)
        box(x * s, 0.53, 10, 1.82, 0.88, 27.85, '#82a64c')
      }
      for (const x of [21.4, 54.6]) {
        box(x * s, 0, 29, 13, 0.53, 2.1, '#b6ab9b')
        box(x * s, 0.49, 29, 12.8, 1.12, 1.98, '#75943e')
      }
      for (let j = 0; j < 5; j++) {
        const x = (30 + j * 4.05) * s
        box(x, 0, 21, 0.11, 0.07, 6.8, '#fff9e7')
      }
      for (const j of [0, 2, 3]) {
        const x = (32.1 + j * 4.05) * s,
          z = 21 + rng()
        const c = ['#f1ebdf', '#82949a', '#516473', '#fcf7f4'][Math.floor(rng() * 4)]
        box(x, 0.29, z, 1.97, 0.68, 4.39, c)
        box(x, 0.89, z, 1.78, 0.57, 2.89, '#476372')
        box(x, 1.43, z, 1.83, 0.13, 2.42, c)
        for (const side of [-1, 1])
          for (const end of [-1, 1])
            box(x + side * 0.91, 0.08, z + 1.45 * end, 0.25, 0.55, 0.63, '#3f4746')
      }
      for (const x of [10, 36, 57]) {
        drum(x * s, 0.1, 30, 0.12, 0.078, 4.51, 6, '#3b514d')
        drum(x * s, 4.57, 30, 0.21, 0.4, 0.7, 6, '#fff5cf')
        drum(x * s, 5.26, 30, 0.46, 0.08, 0.39, 6, '#3b514d')
      }
    }
    b.at(-508.9, 7, 699.2, -0.88)
    for (const s of [-1, 1]) {
      box(s * 13, -0.2, 0, 4.7, 0.62, 37, shadow)
      box(s * 13, 0.42, 0, 4.45, 0.29, 36.7, '#81a754')
      for (let i = -4; i <= 4; i++) {
        drum(s * 13, 0.64, i * 3.81, 1.79, 1.37, 1.15, 9, '#5a8b41')
        drum(s * 13, 1.73, i * 3.81, 1.37, 0.3, 0.51, 9, '#87ae52')
      }
    }
    b.at(281.1, 19, 253, 0.108 + Math.PI)
    for (const s of [-1, 1]) {
      for (const k of [18, 23]) {
        box(s * k, -0.4, 6, 2.5, 1.02, 38, shadow)
        box(s * k, 0.59, 6, 2.24, 1.1, 37.71, '#658945')
      }
    }
    // Concrete steps in the horseshoe-shaped stands of the 912 field.
    b.at(265.8, 9, 108.7, -1.445)
    for (const side of [-1, 1])
      for (let j = 0; j < 6; j++) {
        for (let i = -14; i < 14; i++) {
          function p(a, r, y) {
            return [side * (41 + r * Math.cos(a * 0.104)), y, r * Math.sin(a * 0.104)]
          }
          const r = 49.25 + j * 1.12,
            y = 0.69 + j * 0.52
          b.face([p(i, r, y), p(i + 1, r, y), p(i + 1, r + 1.12, y), p(i, r + 1.12, y)], '#d7bd9f')
          b.face([p(i, r, y), p(i + 1, r, y), p(i + 1, r, y - 0.75), p(i, r, y - 0.75)], '#b39a87')
        }
      }
  }
  function branchLibraries() {
    // The information branch has a recessed glazed centre and a white outer frame.
    b.at(-220.6, ground(-220.6, 1171), 1171, -0.002)
    const ivory = '#f0f2ef',
      edge = '#d8dbd9'
    box(0, -3, 2, 90, 4, 27, edge)
    box(0, 1, 2, 90, 19.8, 27, ivory, 2, 5)
    box(0, -1, -13, 60, 21.8, 10.2, ivory, 2, 5)
    box(0, 20.7, 1, 91, 1.8, 28, edge)
    box(0, 22.5, 2, 88, 0.23, 25, '#b8c1c1')
    box(0, 1, 15.6, 85, 19.54, 0.6, '#d2d5d7', finish.curtain, 4, 16)
    mullions(b, 0, 1, 16.03, 25.12, 18.91, 8, 4, '#71818d')
    entrance(b, 0, 1, 16.33, 7.15, 4.21)
    for (let i = -5; i <= 5; i++) box(i * 2.22, 5.38, 18, 0.65, 0.14, 0.81, '#fff9d2')
    for (let i = -8; i <= 8; i++) box(i * 1.44, 3, 16, 0.16, 18, 0.24, '#a2aeaf')
    for (const s of [-1, 1]) {
      box(s * 41, 0, 16, 8.8, 22.7, 5, ivory, finish.limestone, 4.1, 1.08)
      box(s * 16, 0, 16.9, 7, 18.2, 2.05, ivory, finish.limestone, 3.31, 0.85)
      box(s * 28.5, 16.2, 16.5, 19.4, 2, 2.4, ivory)
      for (let i = 0; i < 7; i++) box(s * (19.1 + i * 2.89), 0.65, 16.65, 1.23, 15.6, 2.28, ivory)
      box(s * 27.8, 0.45, 17.1, 19, 2.23, 1.42, edge)
    }
    box(0, 19.45, 16.1, 91, 3.25, 5.1, ivory, finish.limestone, 0.62, 10.88)
    box(0, 5.45, 17.34, 27, 1.28, 3.7, ivory)
    for (const tile of [-1, 1]) {
      const u = tile * 28.5
      for (const v of [5.82, 10.9, 15.94]) box(u, v, 16.66, 18.31, 0.19, 1.2, '#898e90')
      box(tile * 16, 0, 18, 6.9, 0.72, 0.28, '#a5a49f')
    }
    box(0, 19.18, 17.98, 73.7, 0.31, 1.43, edge)
    b.sign(0, 19.74, 18.67, 10.9, 2.66, '图书馆', '#b45247', ivory)
    stairs(0, 22, 26, 5, 7, 1)
    // Stepped volumes and vertical limestone piers of the engineering branch.
    b.at(-211.1, ground(-211.1, -450.1), -450.1, 0.101)
    for (const [x, z, w, d, h, n] of [
      [-6, -13, 38, 16, 20.5, 5],
      [-28, -9, 25, 10, 16, 4],
      [-27, 4.8, 15, 24.6, 16, 4],
      [18, -6, 12, 22, 16, 4],
      [26, 13, 28, 16, 16, 4],
      [24, -2, 10, 15, 16, 4],
    ]) {
      box(x, -3, z, w, 4, d, shadow)
      box(x, 1, z, w, h - 1, d, '#e9e1cd', 1, n)
      box(x, h - 1.3, z, w + 0.76, 0.47, d + 0.76, stone)
      box(x, h, z, w + 1.3, 0.47, d + 1.3, shadow)
      box(x, h + 0.47, z, w + 0.8, 0.25, d + 0.8, '#acae9c')
      const cols = Math.round(w / 3.14)
      for (let j = 0; j <= cols; j++)
        box(x - w / 2 + (w * j) / cols, 1, z + d / 2, 0.52, h - 2, 0.67, stone)
    }
    box(-5, 1, -4.35, 14.3, 5, 1.6, '#e2dfdb', finish.curtain, 1, 4)
    entrance(b, -5, 1, -3.44, 6.87, 4.11, true)
    b.sign(-5, 5.84, -2.08, 5.46, 0.61, '工学分馆', '#645039', stone)
    for (const k of [-1, 1]) {
      box(-5 + 5.96 * k, 5.96, -4.44, 0.6, 14.6, 1.27, stone)
      for (let i = 0; i <= 4; i++) box(-5 + 5.96 * k, 6.18 + i * 3.31, -4.4, 0.78, 0.28, 1.4, shadow)
    }
    box(-5, 5.76, -3.85, 16.2, 0.72, 3.5, stone)
    for (const x of [-11, 1]) box(x, 0.4, -2.5, 0.52, 5.6, 0.56, stone)
    stairs(-5, 1, 15, 4, 7, 1)
  }
  function others() {
    b.at(424, 20, 70, 0.115 - Math.PI / 2)
    for (const k of [-1, 1]) {
      block(24 * k, 0, 0, 22, 16, 61, 4)
      roof(k * 24, 16.5, 0, 24, 63, 4.9, glaze, 0.8)
    }
    block(0, 0, 0, 28, 21, 46, 4)
    roof(0, 21.5, 1, 32, 49, 6.5, roofBlue, 1)
    block(0, 0, 25, 34, 16, 15, 3)
    roof(0, 16.6, 25, 37, 18, 5, glaze, 1.2)
    for (const x of [-24, 24]) {
      brackets(b, x, 16.27, 30.42, 21.5, 12)
      box(x, 1.2, 30.5, 16.32, 13.92, 0.53, stone, finish.redwood, 3, 5)
      for (const k of [-1, 1]) box(x + 8 * k, 0.17, 30.74, 0.81, 15.6, 0.78, trim)
    }
    box(0, 0.58, 32.69, 30.42, 14.36, 0.63, stone, finish.redwood, 3, 8)
    for (let i = -3; i <= 3; i++) {
      box(i * 4.6, 0.74, 33.7, 0.8, 14.48, 0.77, trim)
      box(i * 4.6, 1, 33.73, 1.07, 1, 1.1, shadow)
      box(i * 4.6, 13.81, 33.73, 1.15, 1.1, 1.25, stone)
    }
    for (const k of [5.49, 10.35]) {
      box(0, k, 33.36, 30.57, 0.43, 2.46, trim)
      for (let i = -23; i <= 23; i++) box(i * 0.635, k + 0.36, 34.46, 0.068, 0.88, 0.09, dark)
      box(0, k + 1.19, 34.46, 30, 0.09, 0.1, dark)
    }
    brackets(b, 0, 16.22, 32.81, 33, 24)
    roof(0, 10.32, 33.54, 32.8, 4.12, 1.25, glaze, 0.41)
    entrance(b, 0, 0.83, 33.11, 6.16, 3.53, true)
    b.sign(0, 4.41, 33.71, 3.04, 0.93, '人文馆', '#d7ba81', '#473728')
    stairs(0, 37.1, 25, 4.61, 6, 0.87)
    songqing(b, stairs)
    zall(b, ground, stairs)
    b.at()
    b.polygon(data.pier, 0, 1.3, '#b9b6a6', '#e7ded0')
    for (const [x, z, w, d, a, h] of data.tracks) {
      b.at(x, h, z, a)
      for (const s of [-1, 1]) {
        const x = s * 52
        bar([x, 2.6, -3.7], [x, 2.6, 3.7], 0.11, '#fff')
        for (const k of [-1, 1]) box(x, 0, k * 3.7, 0.21, 2.63, 0.21, '#fff')
        for (let j = 0; j < 5; j++)
          box(
            0,
            -0.1,
            s * (d / 2 + 2 + j * 1.15),
            w * 0.39,
            0.6 + j * 0.55,
            1.18,
            j % 2 ? '#ded3bc' : '#bfb8a9',
          )
      }
    }
  }
  for (const building of data.buildings) {
    const [id, , , kind, [x, z, , , a]] = building
    if (kind === 4 || special.has(id) || (id >= 1389536025 && id <= 1389536031)) continue
    if (faculties.has(id)) {
      faculty(b, building, ground, roof, stairs)
      continue
    }
    districtBuilding(b, building, ground, roof)
    if (id === 11873107) {
      b.at(x, ground(x, z), z, a)
      box(0, 0, 62.3, 29, 18, 2, '#e1e3df', finish.curtain, 4, 8)
      entrance(b, 0, 1.28, 63.47, 8.51, 3.98, true)
      for (let i = 1; i <= 3; i++) box(0, 4.63 * i, 63.65, 28.6, 0.41, 0.8, '#b69582')
      box(0, 19.5, 58, 22, 3.22, 10, stone, finish.screen, 1, 5)
      roof(0, 22.7, 58, 24.4, 12.7, 2.33, glaze, 0.5)
      for (let k = -4; k <= 4; k++) box(k * 3.45, 0.2, 63.78, 1.3, 18.25, 1.82, stone)
      box(0, 18.42, 58, 32, 1.1, 14, stone)
      stairs(0, 70, 34, 6, 9, 1.4)
    }
    if (id === 19725659) {
      b.at(-49.1, 13, 490.4, 1.36)
      // The main library steps down towards Luojia Square in several wings.
      function wing(u, v, w, d, h, n) {
        const lid = '#367966'
        const bays = Math.max(2, Math.round(w / 4.58))
        box(u, 14, v, w, h - 14, d, '#f2eee0', finish.screen, n, bays)
        for (const side of [-1, 1]) {
          box(u + side * (w * 0.5 - 1.64), 14, v, 3.74, h - 14, d + 0.92, stone, finish.stone, n, 1)
          for (let i = 1; i < bays; i++)
            box(u - w / 2 + (w * i) / bays, 14, v + (side * d) / 2, 0.64, h - 14, 0.85, stone)
          for (let j = 1; j < n; j++)
            box(u, 14 + (j * (h - 14)) / n, v + (side * d) / 2, w, 0.23, 0.62, trim)
        }
        box(u, h, v, w + 1, 0.52, d + 1, trim)
        box(u, h + 0.45, v, w - 0.35, 1.67, d - 0.35, lid)
        box(u, h + 2.11, v, w - 3.23, 0.48, d - 3.23, '#9f9a8e')
        roof(u, h + 0.54, v, w + 2.3, d + 2.44, 1.97, '#528570', 0.37)
        box(u, h + 2.27, v, w - 5.6, 0.38, d - 5.61, '#9f9c92')
      }
      wing(59, -31, 43, 54, 48, 9)
      box(59, 50, -31, 34, 2.7, 46, stone, 1, 1)
      box(59, 52.7, -31, 36, 0.95, 48, glaze)
      wing(65, 31, 49, 34, 32, 5)
      box(63, 34, 31, 31, 2.6, 29, stone, 1, 1)
      box(63, 36.6, 31, 33, 0.95, 31, glaze)
      wing(-55, 11, 61, 31, 27, 3)
      wing(-46, -34, 33, 46, 26, 3)
      box(-46, 28, -37, 29, 3, 36, stone, 1, 1)
      box(-46, 31, -37, 31, 1.1, 38, glaze)
      wing(-4, 48, 47, 34, 29, 4)
      wing(27, -53, 46, 16, 17, 1)
      b.at(-49.1, 13, 490.4, 1.36 + Math.PI)
      box(9, 0.6, 66, 35.66, 13.41, 1.42, stone, finish.limestone, 2.6, 4.5)
      for (const x of [3.31, 9, 14.69]) {
        mullions(b, x, 1.13, 66.87, 4.86, 9.71, 2, 2)
        entrance(b, x, 1.26, 67.05, 4.83, 4.31, true)
      }
      for (let j = -3.5; j <= 3.5; j++) {
        const x = 9 + j * 4.85
        box(x, 0.44, 69.35, 1.16, 12.91, 1.39, stone, finish.limestone, 2.41, 0.17)
        box(x, 0.74, 69.35, 1.46, 1.25, 1.66, shadow)
        box(x, 11.58, 69.35, 1.57, 0.61, 1.78, trim)
        box(x, 12.16, 69.35, 1.87, 0.84, 1.95, stone)
      }
      box(9, 12.92, 68, 38.71, 1.84, 5.37, trim)
      brackets(b, 9, 15.04, 70.46, 38, 28)
      roof(9, 15.14, 67.46, 41.74, 9.31, 1.87, '#518671', 0.38)
      box(9, 16.13, 63.61, 31.71, 2.32, 7.62, stone, finish.stone, 1, 14)
      roof(9, 18.51, 63.18, 34.38, 10.8, 1.72, '#518671', 0.4)
      stairs(9, 75.4, 38, 6.15, 9, 1.28)
      b.sign(9, 13.12, 70.77, 9.83, 1.42, '武汉大学图书馆', '#816241', trim)
    }
  }
  b.flush()
  library()
  dormitories()
  administration(b, block, roof, stairs)
  science(b, block, roof, stairs)
  paifang()
  wanlin(b, stairs)
  branchLibraries()
  grounds()
  others()
  streetLights(b, data, ground)
  b.flush()
}
