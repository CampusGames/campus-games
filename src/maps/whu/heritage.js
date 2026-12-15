import { TAU } from './geometry.js'
import { finish } from './materials.js'
import { brackets, cornice, entrance, mullions } from './details.js'

const stone = '#e1d4bc',
  trim = '#e8dcc4',
  edge = '#bcae96',
  slate = '#535a60',
  celadon = '#35887e'

function dome(b, x, y, z, r, h, color, rib) {
  const p = (i, j) => {
    const a = (i * TAU) / 32,
      t = (j * Math.PI) / 20
    return [x + r * Math.cos(t) * Math.cos(a), y + h * Math.sin(t), z + r * Math.cos(t) * Math.sin(a)]
  }
  for (let i = 0; i < 32; i++)
    for (let j = 0; j < 10; j++) {
      b.face([p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)], color)
      if (i % 2 === 0) b.bar(p(i, j), p(i, j + 1), r * 0.0053, rib)
    }
}

export function administration(b, block, roof, stairs) {
  const box = b.box.bind(b),
    drum = b.drum.bind(b)
  const angle = 0.108 + Math.PI
  const at = (a) => b.at(281.1, 19, 253, angle + a)
  at(0)
  block(0, 0, -16, 84, 11, 14)
  roof(0, 11.6, -16, 86, 16, 4.5, celadon, 0.6)
  for (const s of [-1, 1]) {
    block(34 * s, 0, 3, 14, 10, 45, 2)
    at(Math.PI / 2)
    roof(-2, 10.56, 34 * s, 49, 16.5, 4.1, celadon, 0.6)
    at(0)
    entrance(b, 34 * s, 0.62, 25.71, 2.83, 4.45, true, 2)
    stairs(34 * s, 28.55, 5, 2.72, 5, 0.68)
    brackets(b, 34 * s, 10.43, 25.58, 14, 11)
    box(34 * s, 7.21, 25.6, 14, 0.33, 0.55, edge)
  }

  box(0, -2, 3.85, 29.4, 20.5, 35.3, stone, finish.stone, 4)
  box(0, -1, 21.53, 29.72, 19.4, 0.6, stone, finish.limestone, 3.5, 3.25)
  cornice(b, 0, 18.16, 4, 29.95, 36.3)
  for (const s of [-1, 1]) {
    const u = 7.28 * s
    mullions(b, u, 4.98, 21.93, 6.84, 11.98, 3, 3, '#756e5d')
    for (let j = -1.5; j <= 1.5; j++) box(u + 2.28 * j, 4.9, 22.07, 0.39, 12.28, 0.53, edge)
    for (let i = 0; i < 4; i++) box(u, 4.85 + i * 4, 22.19, 7.2, 0.31, 0.51, trim)
    box(12.29 * s, 0.1, 21.83, 3.05, 17.51, 0.44, stone, finish.limestone, 3.22, 0.34)
    box(3.45 * s, 4.63, 22.17, 0.58, 11.1, 0.72, trim)
  }
  mullions(b, 0, 7.21, 22.17, 5, 5.58, 2, 2)
  entrance(b, 0, 4.51, 22.25, 4.09, 3.23, true)
  box(0, 13.21, 22.1, 7.72, 3.43, 0.49, edge)
  b.sign(0, 13.43, 22.47, 7.15, 2.86, '學大漢武', '#96463b', stone)
  // Split stair flights flank a vaulted passage beneath the landing.
  box(0, 3.52, 26, 19.86, 1.07, 8.31, trim)
  box(0, 4.48, 26, 20.46, 0.27, 8.79, edge)
  box(0, -0.8, 22.87, 8.4, 4.32, 0.41, '#4b4640')
  for (const s of [-1, 1]) {
    const x = s * 13.36
    box(s * 4.96, -2, 26, 3.93, 5.62, 8.26, stone, finish.limestone, 1.11, 0.47)
    stairs(s * 8.26, 36.66, 4.48, 6.46, 26, 4.73)
    for (const k of [-1, 1]) {
      const u = s * 8.26 + k * 2.24
      b.bar([u, 1, 36.76], [u, 5.61, 30.18], 0.15, trim)
      for (let j = 0; j < 6; j++) box(u, j * 0.87, 36.55 - j * 1.23, 0.28, 1.21, 0.28, edge)
    }
    box(x, -2, 28.75, 5.8, 11.53, 7.12, stone, finish.limestone, 2, 0.7)
    box(x, 3.38, 28.75, 6.17, 0.44, 7.5, trim)
    box(x, 8.99, 28.75, 6.04, 0.67, 7.38, edge)
    box(x, 4.21, 32.41, 2.71, 4.33, 0.34, stone, finish.stone)
    for (const j of [-1, 1]) box(x + j * 0.53, 0.89, 32.41, 0.35, 1.92, 0.14, slate)
    drum(x, 9.58, 28.75, 3.07, 3.24, 0.46, 24, trim)
    dome(b, x, 10.04, 28.75, 3.08, 2.81, slate, '#626469')
    drum(s * 5.24, 0, 35, 0.13, 0.095, 5.38, 8, '#333735')
    for (const j of [-1, 0, 1]) {
      const y = 5.34 - 0.44 * Math.abs(j)
      b.bar([s * 5.24, y - 0.97, 35], [s * 5.24 + j * 0.52, y, 35], 0.065, '#333735')
      drum(s * 5.24 + j * 0.52, y, 35, 0.17, 0.29, 0.39, 8, '#fff8e6')
      drum(s * 5.24 + j * 0.52, y + 0.39, 35, 0.29, 0.1, 0.24, 8, '#f7f1e6')
    }
  }
  for (let i = 0; i < 20; i++) {
    const p = (j) => [
      3 * Math.cos((j * Math.PI) / 20),
      2.16 + 1.41 * Math.sin((j * Math.PI) / 20),
      30.14,
    ]
    const a = p(i),
      c = p(i + 1)
    b.face([a, c, [c[0], 3.63, c[2]], [a[0], 3.63, a[2]]], stone)
    b.bar(a, c, 0.14, edge)
  }
  for (let i = -4; i <= 4; i++) box(i * 1.37, 4.72, 30.2, 0.28, 1.08, 0.28, trim)
  box(0, 5.64, 30.2, 11.34, 0.18, 0.36, trim)
  box(0, 18.38, 4, 28.64, 4.32, 34.62, stone, finish.stone, 1)
  box(0, 18.9, 4, 29.6, 0.44, 35.61, trim)
  brackets(b, 0, 22.52, 21.44, 28.6, 22)
  const blue = '#495f84'
  roof(0, 22.7, 4, 33.1, 38, 4.36, blue, 0.73)
  box(0, 25.18, 4, 22, 1.29, 25, slate)
  roof(0, 26.31, 4, 26.43, 28.3, 4.53, '#627999', 0.53)
  for (const s of [-1, 1])
    for (let j = -3; j <= 3; j++) {
      b.bar([j * 4.37, 23.14, 4 + s * 19], [j * 2.9, 25.61, 4 + s * 12], 0.11, trim)
      b.bar([j * 3.72, 26.64, 4 + s * 14.14], [j * 0.84, 30.92, 4], 0.102, trim)
    }
  for (let j = 0; j < 5; j++)
    drum(0, 30.73 + j * 0.42, 4, 1.54 - j * 0.218, 1.41 - j * 0.225, 0.42, 12, slate)
}

export function science(b, block, roof, stairs) {
  const at = (a) => b.at(245, 25, -46, 0.138 + a)
  at(0)
  const box = b.box.bind(b),
    drum = b.drum.bind(b)
  for (const s of [-1, 1]) {
    block(s * 43, 0, -17, 40, 12.3, 20, 3)
    block(s * 43, 0, 8, 37, 10.6, 13, 2)
    block(s * 21, 0, 2, 12, 9, 17, 2)
    roof(s * 43, 11.3, 8, 39, 15, 3.35, celadon, 0.55)
    brackets(b, s * 43, 11.1, 14.44, 36.9, 24)
    for (let i = -5; i <= 5; i++) box(s * 43 + 3.09 * i, 1, 14.65, 0.48, 8.83, 0.66, stone)
    box(s * 43, 7.78, 14.71, 37.44, 0.42, 0.89, trim)
    box(s * 43, 7.96, 14.53, 37, 2.54, 0.48, stone, finish.stone, 1, 15)
    cornice(b, s * 43, 12.2, -17, 40.2, 20.3)
  }
  block(0, 0, -11, 38, 15, 25)
  drum(0, 0, 6, 16.68, 16.68, 14.18, 12, stone, TAU / 24)
  drum(0, 14, 6, 17.14, 16.92, 0.69, 12, edge, TAU / 24)
  drum(0, 14.62, 6, 13.62, 13.52, 4.38, 24, '#746953', TAU / 48)
  for (let i = 0; i < 24; i++) {
    const angle = (i * TAU) / 24
    const x = 245 + 6 * Math.sin(0.138),
      z = -46 + 6 * Math.cos(0.138)
    b.at(x, 25, z, 0.138 + angle)
    box(0, 14.78, 13.44, 3.58, 4.04, 0.28, stone, finish.stone)
    b.bar([-1.73, 14.68, 14.92], [-1.73, 18.96, 13.62], 0.26, edge)
    if (i % 2 === 0) {
      box(0, 1, 16.19, 8.54, 12.8, 0.41, stone, finish.redwood, 2, 3)
      for (const s of [-1, 1]) box(s * 3.85, 0.8, 16.53, 0.54, 12.91, 0.53, trim)
    }
  }
  at(0)
  drum(0, 18.91, 6, 14.18, 13.76, 0.48, 32, edge)
  dome(b, 0, 19.38, 6, 13.82, 8.12, '#d3c8b6', '#b4ab9b')
  drum(0, 27.36, 6, 2.18, 1.95, 0.28, 24, edge)
  drum(0, 27.64, 6, 1.41, 1.41, 0.18, 24, slate)
  box(0, 0.24, 22, 14.81, 13.76, 2.42, stone, finish.limestone, 2.61, 1.7)
  box(0, 1, 23.23, 11, 9.64, 0.46, '#f1e6d3', finish.redwood, 1, 3)
  entrance(b, 0, 1.08, 23.64, 3.8, 4.84, true)
  for (const x of [-6.54, -2.41, 2.41, 6.54]) box(x, 0.6, 23.76, 0.77, 10.9, 0.74, trim)
  box(0, 10.71, 23.81, 14.27, 0.41, 0.86, trim)
  brackets(b, 0, 13.11, 23.61, 13.77, 11)
  roof(0, 13.28, 22, 16.8, 6.64, 1.78, celadon, 0.26)
  stairs(0, 27.85, 12.81, 4.58, 7, 1.14)
}
