import { entrance, mullions } from './details.js'
import { finish } from './materials.js'

const stone = '#e9e5d9',
  cap = '#c3c4bc',
  blue = '#416680'
export const faculties = new Set([19078052, 19078053, 19172631, 20242739])

// Preserve courtyards and irregular footprints. Only the roof volumes, entries
// and street-facing window bays use a separate architectural model.
export function faculty(b, building, ground, roof, stairs) {
  const [id, , , , [x, z, , , a], rings] = building
  const y = ground(x, z)
  const box = b.box.bind(b)
  const low = Math.min(y, ...rings[0].map((p) => ground(...p))) - 1.2
  const lei = id === 20242739,
    cs = id === 19172631,
    law = id === 19078053
  const h = lei ? 17 : cs ? 19 : 23
  b.at()
  b.polygon(rings, low, y - low + 0.75, '#aaa69c')
  b.polygon(
    rings,
    y + 0.74,
    h - 0.74,
    lei ? '#f5f6f3' : stone,
    '#b7b8b2',
    lei || cs ? finish.stone : finish.classroom,
    lei ? 4 : 5,
  )
  for (const r of rings)
    for (let i = 0; i < r.length; i++) b.wall(r[i], r[(i + 1) % r.length], y + h, 0.48, cap)
  b.at(x, y, z, a)

  if (lei) {
    const green = '#249086'
    // A tall laboratory wing adjoining a much lower ring around the court.
    box(46, 16.9, 3, 40, 28, 56, '#f4f4ef', finish.classroom, 7, 9)
    box(46, 44.8, 3, 40.6, 3.71, 56.5, '#d5dddf', finish.curtain, 1, 9)
    box(46, 48.37, 3, 42, 0.55, 58, cap)
    roof(46, 48.87, 3, 44, 60, 3.94, green, 0.12)
    roof(-48, 17.47, 3, 40, 60, 3.15, green, 0.12)
    roof(-3.5, 17.49, -21.4, 57, 23, 2.57, green, 0.1)
    for (const k of [-1, 1]) {
      box(46 + 16 * k, 0.55, 31.8, 6, 44.69, 1.83, '#f3f4ed', finish.limestone, 8.63, 0.77)
      for (let j = 0; j < 10; j++)
        box(46 + 16 * k, 3.1 + j * 4.12, 32.79, 2.06, 2.11, 0.4, stone, finish.stone)
    }
    mullions(b, 46, 1.2, 32.24, 24, 43.55, 6, 10, '#cdd4d2')
    for (let i = 0; i <= 6; i++) box(34 + i * 4, 1.1, 32.43, 0.51, 43.69, 0.96, stone)
    box(31, 1, 33, 5.9, 43.85, 1.52, '#f1f0ec', finish.limestone, 7.62, 0.8)
    for (const [i, c] of Array.from('雷军科技楼').entries())
      b.sign(31, 39 - i * 3.15, 33.85, 2.65, 2.67, c, '#966e35', '#eeece7')
    box(-4, 6.7, 30, 33, 8.9, 6.1, '#e5eceb', finish.curtain, 2, 7)
    for (const v of [6.7, 11, 15.29]) box(-4, v, 32.17, 34.3, 0.66, 2.55, stone)
    for (const u of [-20, -11, -2, 7, 12]) box(u, 0.04, 32.58, 0.93, 15.87, 1.52, stone)
    entrance(b, 20, 1.04, 32.22, 10.93, 4.49)
    box(20, 5.51, 33.38, 15.64, 0.55, 4.8, cap)
    stairs(20, 38, 19, 5.93, 9, 1.07)
    return
  }
  if (cs) {
    for (const side of [-1, 1]) {
      roof(side * 46, h + 0.45, 57.5, 48, 20.6, 3.25, blue, 0.24)
      box(side * 66, 0.1, 56, 10.24, 23, 12, stone, finish.stone, 6, 2)
      roof(side * 66, 23.1, 56, 12, 13.65, 3.6, blue, 0.27)
      for (let j = 0; j < 10; j++) box(side * (25.42 + j * 4.19), 0.7, 66.72, 0.57, 18.36, 1.78, cap)
      box(side * 45.47, 18.79, 66.74, 44, 0.72, 1.97, stone)
    }
    roof(-47, h + 0.46, 8, 48, 20, 3.2, blue, 0.17)
    roof(39, h + 0.46, 8, 49, 20, 3.2, blue, 0.17)
    box(0, 18.92, 45.91, 44, 7.78, 20, stone, finish.classroom, 2, 10)
    roof(0, 26.84, 45.91, 46, 22, 3.3, blue, 0.17)
    box(0, 1, 56.1, 33, 30.14, 1, stone, finish.limestone, 6.3, 3.6)
    box(0, 25.98, 50.12, 33, 5.98, 13.5, stone, finish.stone, 1, 8)
    roof(0, 31.98, 50.12, 35, 16, 4.19, blue, 0.16)
    mullions(b, 0, 5.76, 56.91, 25, 21.05, 5, 5)
    for (let j = 0; j <= 5; j++) box(j * 5 - 12.5, 5.6, 57.24, 0.7, 21.69, 1.07, stone)
    for (let j = 0; j <= 5; j++) box(0, 5.76 + j * 4.21, 57.23, 26.5, 0.88, 1.29, stone)
    for (const k of [-1, 1]) box(k * 14.73, 0.63, 57.14, 2.91, 29.9, 2.21, '#b7ac99')
    box(0, 27.44, 57.51, 29.5, 2.91, 1.73, '#b7ac99')
    b.sign(0, 27.8, 58.45, 24.9, 2.32, '武汉大学计算机学院', '#efe0af', '#a2957e')
    for (const j of [-1, 0, 1]) entrance(b, j * 7, 1.24, 56.81, 6.37, 4.31)
    box(0, 5.64, 58, 38.1, 1.86, 5.03, stone)
    for (let j = -2; j <= 2; j++) box(j * 8.61, 0, 59.65, 0.91, 5.8, 1.15, cap)
    stairs(0, 64.37, 34.5, 5.1, 9, 1.28)
    return
  }

  // The two schools share an academic courtyard. Their portals face one another.
  if (law) {
    for (const s of [-1, 1]) {
      roof(s * 41, 23.55, -22.31, 36.4, 20.3, 3.34, '#618389', 0.14)
      roof(s * 42, 23.55, 7.4, 37, 14.39, 2.47, '#618389', 0.12)
    }
    roof(-4, 23.58, -10.6, 49, 14.6, 2.5, '#618389', 0.14)
    b.at(x, y, z, a + Math.PI)
  } else {
    b.at(x, y, z, 0.094)
    for (const s of [-1, 1]) {
      roof(-3, 23.58, 22.92 * s, 87, 18.7, 2.91, '#618389', 0.18)
      roof(36 * s, 23.63, 0, 21.1, 42, 3.1, '#618389', 0.18)
    }
    box(37, 0.15, 20.76, 8.17, 32.69, 8.32, stone, finish.limestone, 6, 0.91)
    box(37, 1.61, 16.55, 4.89, 29.5, 0.18, '#b1c2c4', finish.curtain, 7, 1)
    mullions(b, 38.41, 1, 25.1, 3.85, 28.65, 1, 7)
    box(37, 32.81, 20.76, 8.87, 0.71, 9.01, cap)
    for (const x of [33.46, 40.54]) box(x, 28.55, 25.23, 0.5, 4.47, 0.66, stone)
  }
  const u = law ? 3.8 : 7.5,
    v = law ? 17.73 : 25.7
  box(u, 0.65, v, 47, 22.48, 1.72, stone, finish.classroom, 5, 11)
  for (let i = 0; i <= 11; i++) box(u + ((i - 5.5) * 47) / 11, 0.62, v + 1, 0.96, 22.53, 1.13, stone)
  for (let j = 1; j <= 5; j++) box(u, 0.65 + j * 4.47, v + 1, 47.44, 0.47, 1.04, cap)
  box(u, 22.98, v + 0.31, 49, 0.56, 4.41, stone)
  for (const s of [-1, 1]) {
    box(u + s * 10.51, 0.38, v + 2.39, 3.38, 14.47, 4.14, stone, finish.limestone, 2.61, 0.46)
    box(u + s * 4.51, 0.41, v + 2.32, 1.16, 11.11, 2.5, stone)
    box(u + s * 10.5, 5.72, v + 4.52, 0.52, 6.42, 0.16, '#89887f')
  }
  box(u, 13.39, v + 2.4, 24.31, 2.31, 4.16, stone)
  box(u, 10.22, v + 2.19, 10, 1.78, 3.18, cap)
  entrance(b, u, 1.14, v + 1.54, 7.55, 4.32)
  b.sign(
    u,
    13.64,
    v + 4.55,
    law ? 12.5 : 19.1,
    1.81,
    law ? '武汉大学法学院' : '武汉大学外国语言文学学院',
    '#a08047',
    stone,
  )
  stairs(u, v + 7.72, 23, 5.61, 9, 1.21)
}
