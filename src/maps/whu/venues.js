import { finish } from './materials.js'
import { entrance } from './details.js'

const jade = '#348887',
  chalk = '#eee9dc',
  slate = '#35424c'
const tileUV = (u, v) => [
  [0, 0],
  [u, 0],
  [u, v],
  [0, v],
]

// The entrance faces the short end of the hall. The raised curved gable
// extends above the stepped tiled roof on both ends.
export function songqing(b, stairs) {
  const angle = Math.PI / 2 - 1.44
  const box = b.box.bind(b),
    bar = b.bar.bind(b)
  b.at(-173, 16, 157.5, angle)
  box(0, -3, 0, 29, 3.62, 49, '#ada393')
  box(0, 0.6, 0, 28.5, 6.7, 48, '#cdbea6', finish.stone, 1)
  box(0, 6.6, 0, 23.5, 4.8, 47, '#ece5d8', finish.redwood, 1)
  box(0, 10.7, 0, 17, 2.31, 46, '#d9cfbe', finish.stone, 1)
  for (const s of [-1, 1]) {
    for (const [w, start, rise, run] of [
      [16.8, 5.3, 2, 5.2],
      [12.45, 9.3, 2.15, 4.1],
      [9, 13.05, 3, 9],
    ]) {
      const p = (z, t) => [s * (w - run * t), start + rise * (0.6 * t + 0.4 * t * t), z]
      for (let i = 0; i < 3; i++) {
        const t = i / 3,
          k = t + 1 / 3
        b.face([p(-24, t), p(24, t), p(24, k), p(-24, k)], jade, finish.tile, tileUV(27, run / 5))
      }
      bar(p(-24, 0), p(24, 0), 0.16, '#36595c')
      bar(p(-24, 1), p(24, 1), 0.2, chalk)
    }
    for (let i = -5; i <= 5; i++) {
      box(14.35 * s, 0.4, i * 4.28, 0.56, 5.2, 0.58, '#b7a993')
      box(14.6 * s, 4.4, i * 4.28, 1.2, 0.53, 0.8, chalk)
    }
    for (const t of [-1, 1]) {
      box(s * 14.4, -2, t * 19.8, 6.5, 7.1, 9.6, '#c2b8a7', finish.stone, 1, 2)
      box(s * 14.4, 5, t * 19.8, 7, 0.38, 10.2, chalk)
    }
  }
  for (const side of [0, Math.PI]) {
    b.at(-173, 16, 157.5, angle + side)
    const gable = (x) => 17.3 - 0.032 * x * x - 1.46 * Math.exp(-(((Math.abs(x) - 13) / 1.27) ** 2))
    const arch = (x) => 13.92 - 0.049 * x * x
    for (let k = -32; k < 32; k++) {
      const x = k / 2,
        u = x + 0.5
      const p = [x, gable(x), 24.66],
        q = [u, gable(u), 24.66]
      b.face([[x, 5, 24.66], [u, 5, 24.66], q, p], chalk)
      b.face([p, q, [u, q[1], 23.78], [x, p[1], 23.78]], '#d2ccbe')
      bar(p, q, 0.22, chalk)
      bar([x, p[1] - 0.5, 24.77], [u, q[1] - 0.5, 24.77], 0.09, '#b9b3a8')
      if (k >= -20 && k < 20) {
        const a = [x, arch(x), 24.76],
          d = [u, arch(u), 24.76]
        b.face([[x, 7.8, 24.75], [u, 7.8, 24.75], d, a], '#503b33')
        bar(a, d, 0.23, chalk)
        bar([x, a[1] + 0.55, 25], [u, d[1] + 0.55, 25], 0.29, jade)
        if (k % 2 === 0) box(x, 7.8, 24.82, 0.105, arch(x) - 7.8, 0.11, '#937464')
      }
    }
    for (let i = 0; i < 8; i++) {
      const w = Math.sqrt((13.82 - 8.22 - i * 0.69) / 0.049)
      box(0, 8.22 + i * 0.69, 24.85, 2 * w, 0.09, 0.12, '#816353')
    }
    for (const x of [-10, -3.9, 3.9, 10]) box(x, 7.64, 24.88, 0.85, arch(x) - 7.53, 0.66, chalk)
    box(0, 7.24, 24.9, 23, 0.69, 0.56, '#d3cbbb')
    for (const x of [-15.1, -10.6, 10.6, 15.1]) {
      const y = gable(x)
      box(x, y - 0.76, 24.41, 1.34, 1.55, 1.35, chalk)
      box(x, y - 0.37, 25.1, 0.88, 0.9, 0.21, '#b8b7ac')
      box(x, y - 0.25, 25.23, 0.63, 0.66, 0.16, chalk)
      b.drum(x, y + 0.71, 24.41, 0.6, 0.44, 0.86, 8, chalk)
    }
    b.face(
      [
        [-18.35, 5, 27],
        [18.35, 5, 27],
        [17.6, 7.12, 23.87],
        [-17.6, 7.12, 23.87],
      ],
      jade,
      finish.tile,
      tileUV(22, 2),
    )
    bar([-18.35, 4.9, 27], [18.35, 4.9, 27], 0.18, '#345052')
    box(0, 4.37, 24.5, 34.5, 0.73, 1.6, '#524b3b')
    for (const x of [-7.25, 0, 7.25]) entrance(b, x, 0.52, 24.44, 5.64, 3.6, true)
    stairs(0, 28.7, 24.5, 4.3, 5, 0.62)
  }
}

// The three folded eaves narrow at the corners. Generate the roof and the
// louvred upper walls from one profile to keep the silhouettes aligned.
export function zall(b, ground, stairs) {
  const box = b.box.bind(b),
    bar = b.bar.bind(b)
  const y = ground(-590, 299) + 1.68,
    a = -1.39
  b.at(-590.2, y, 299.3, a)
  box(0, -4, 0, 92, 5, 74, '#c6c6bf')
  box(0, 0.99, 0, 91.5, 13, 72, '#e0e2de', finish.curtain, 2, 18)
  for (let tier = 0; tier < 3; tier++) {
    const w = 59.5 - tier * 3.8,
      d = 45 - tier * 2.65,
      h = 12.2 + tier * 4.35
    for (const s of [-1, 1]) {
      const point = (t, u) => [
        (w - t * 10) * u,
        h + (1 - t) * 9.6 + Math.pow(Math.abs(u), 6) * 0.94,
        t * d * s,
      ]
      for (let j = -22; j < 22; j++) {
        const u = j / 22,
          v = (j + 1) / 22
        const p = point(1, u),
          q = point(1, v),
          r = point(0, v),
          l = point(0, u)
        b.face([p, q, r, l], tier === 0 ? '#23717c' : '#2e818c', finish.tile, tileUV(1.43, 20))
        bar(l, p, 0.083, '#62929a')
        bar(p, q, 0.27, '#76a5a5')
        b.face([p, q, [q[0], q[1] - 1, q[2]], [p[0], p[1] - 1, p[2]]], '#1e454b')
        const inset = d - 2.3
        const bottom = tier === 0 ? 5.6 : h - 5.5
        b.face(
          [
            [p[0], bottom, inset * s],
            [q[0], bottom, inset * s],
            [q[0], q[1], inset * s],
            [p[0], p[1], inset * s],
          ],
          slate,
        )
      }
      for (const side of [-1, 1]) {
        const outer = point(1, side),
          peak = point(0, side)
        const lower = tier === 0 ? 6 : h - 5.5
        const e = [outer[0] - side * 2.1, lower, s * (d - 2.3)],
          f = [peak[0] - side * 2.1, lower, 0]
        b.face([outer, peak, f, e], slate)
        bar(outer, peak, 0.33, '#54777a')
        for (let j = 0; j < 10; j++) {
          const p = (t) => [side * (w - 10 * t - 0.2), h + 9.6 * (1 - t) + 0.9 - j * 0.39, t * d * s]
          bar(p(0), p(1), 0.077, '#222d34')
        }
        for (let j = 0; j <= 4; j++) {
          const t = j / 4
          bar([side * (w - 10 * t - 1.61), lower, s * (d - 2.3) * t], point(t, side), 0.26, '#6e767a')
        }
      }
    }
    bar([-w, h + 10.46, 0], [w, h + 10.46, 0], 0.28, '#73a4a6')
  }
  box(0, 30.56, 0, 57, 1.2, 6.6, '#233e4b')
  box(0, 31.69, 0, 55, 0.36, 5.76, '#94b3c0')
  for (let j = -6; j <= 6; j++) box(j * 4.38, 31.9, 0, 0.22, 0.33, 5.8, slate)
  for (const rot of [0, Math.PI]) {
    b.at(-590.2, y, 299.3, a + rot)
    box(0, -5, 40.8, 92, 6, 4.6, '#c6c6bf')
    box(0, 1, 40.8, 92, 5.5, 4.6, '#d4d5ce', finish.curtain, 1, 18)
    for (let k = -5; k <= 5; k++) {
      box(k * 9, 1, 43, 1.06, 5.55, 1.34, chalk)
      box(k * 9, 6, 42.8, 0.31, 6.54, 0.61, '#59646e')
    }
    box(0, 6, 43, 92, 1, 1.4, chalk)
    for (let k = 0; k < 8; k++) box(0, 7.35 + k * 0.57, 42.8, 92, 0.14, 0.33, '#1f2d38')
    b.at(-590.2, y, 299.3, a + rot + Math.PI / 2)
    for (let i = -4; i <= 4; i++) {
      const x = i * 9,
        z = 55 - Math.abs(i) * 1.94
      box(x, -5, z - 5, 9.1, 6, 11, '#bcbcb2')
      box(x, 1, z - 5, 9, 5.2, 10, '#e4e5e4', finish.curtain, 1, 2)
      box(x, 5.98, z, 9.5, 0.91, 2.2, chalk)
      for (const s of [-1, 1]) box(x + s * 4.21, 0.65, z, 0.64, 5.57, 2.12, chalk)
      if (Math.abs(i) < 2) entrance(b, x, 1, z + 0.19, 7.4, 4.51)
    }
    box(0, -4, 50.5, 36, 4.99, 9.65, '#bdbbb2')
    box(0, -4, 59.4, 36, 4, 8.51, '#bdbbb2')
    stairs(0, 63.4, 36, 8.3, 8, 1.04)
    for (const s of [-1, 1])
      for (let i = 0; i < 16; i++) {
        const p = (t) => [s * t * 44, 6.88 + i * 0.64, 57.8 - t * 9.92 + i * 0.118]
        const end = Math.min(1, (14.71 - i * 0.64) / 9.6)
        bar(p(0), p(end), 0.078, '#222c36')
      }
    box(0, 12.05, 57.63, 18, 3.6, 3.67, slate)
    b.sign(0, 12.35, 59.52, 17.6, 3.13, '卓尔体育馆', '#e2c287', slate)
  }
}

// Folded, silver-grey skin wrapping a recessed glazed lobby and an open court.
export function wanlin(b, stairs) {
  const a = -0.12
  b.at(-35, 14, 340, a)
  b.box(0, -3, -3, 29, 4.16, 55, '#aaa8a0')
  b.box(0, 1, -2, 28, 10.5, 52, '#e3e9e9', finish.curtain, 2, 7)
  const outer = [
    [-10, -48],
    [-25, -30],
    [-21, -9],
    [-21, 40],
    [10.5, 48],
    [22, 32],
    [25, 9],
  ]
  const base = [
    [-6, 1, -42],
    [-22, 0.3, -25],
    [-21, 0.35, -12],
    [-21, 12, 40],
    [10.5, 12.7, 48],
    [17, 8, 26],
    [18, 2.3, 7],
  ]
  const rim = outer.map(([x, z]) => [x, 21.6 + z * 0.136, z])
  const inner = outer.map(([x, z]) => [x * 0.53, 21.6 + z * 0.136, z * 0.48])
  const well = inner.map(([x, , z]) => [x, 11.33, z])
  for (let i = 0; i < outer.length; i++) {
    const j = (i + 1) % outer.length
    const w = Math.hypot(outer[i][0] - outer[j][0], outer[i][1] - outer[j][1])
    const u = w / 5.6
    const glass = i === 3 || i === 4
    b.face(
      [base[i], base[j], rim[j], rim[i]],
      glass ? '#a1c2bf' : i === 1 ? '#d4d2d2' : '#dee1e2',
      glass ? finish.curtain : finish.aluminium,
      tileUV(glass ? u * 1.65 : u, glass ? 3 : 3.1),
    )
    if (glass)
      for (let jn = 0; jn < 14; jn++) {
        const edge = (arr) => arr[i].map((v, k) => v + ((arr[j][k] - v) * jn) / 14)
        b.bar(edge(base), edge(rim), 0.11, '#81928d')
      }
    b.face([rim[i], rim[j], inner[j], inner[i]], '#ccd2d2', finish.aluminium, tileUV(u, 2))
    b.face([inner[i], inner[j], well[j], well[i]], '#b7b9ba', finish.aluminium, tileUV(u * 0.5, 1.65))
    b.face([well[i], well[j], [0, 11.33, 0]], '#b4b7b6')
    b.face([base[j], base[i], [0, 6, 0]], '#888785', finish.aluminium, tileUV(u, 4))
    b.bar(rim[i], rim[j], 0.11, '#e2e0df')
  }
  for (let j = -6; j <= 6; j++) {
    b.bar([j * 2.2, 1, 24.6], [j * 2.65, 11.3, 28], 0.087, '#b4bcb9')
  }
  entrance(b, 0, 1, 24.24, 9, 4.16)
  stairs(0, 39, 28, 14.4, 10, 1.12)
  b.at(-35, 14, 340, a - Math.PI / 2)
  const ink = '#344049',
    face = '#cfd2d2'
  b.sign(29, 18.7, 21.06, 12, 1.52, '万林艺术博物馆', ink, face)
  for (const x of [26.9, 29.1, 31.3]) {
    b.bar([x - 1, 23.59, 21.15], [x + 0.06, 20.96, 21.15], 0.36, ink)
    b.bar([x + 0.06, 20.96, 21.15], [x + 1, 23.59, 21.15], 0.36, ink)
  }
}
