import { finish } from './materials.js'

// The local +Z face is the street-facing side in all these components.
export function entrance(b, x, y, z, w, h, wood = false, leaves = 4) {
  const frame = wood ? '#5e3129' : '#858989',
    surround = wood ? '#cbb89c' : '#d3d1c8'
  b.box(x, y, z, w + 0.45, h + 0.24, 0.29, surround)
  b.box(x, y, z + 0.15, w, h, 0.12, frame)
  const step = w / leaves
  for (let j = 0; j < leaves; j++) {
    const u = x + (j + 0.5) * step - w / 2
    b.box(u, y + 0.1, z + 0.23, step - 0.11, h * 0.71, 0.055, '#435563')
    b.box(u, y + h * 0.76, z + 0.23, step - 0.11, h * 0.205, 0.055, '#475a64')
    if (wood) {
      b.box(u, y + 0.11, z + 0.27, step - 0.06, h * 0.21, 0.08, frame)
      b.box(u, y + h * 0.49, z + 0.27, step - 0.06, 0.07, 0.055, frame)
      b.box(u, y + h * 0.7, z + 0.27, 0.05, h * 0.28, 0.055, frame)
    }
    b.box(
      u + (j % 2 ? -0.32 : 0.32) * step,
      y + h * 0.29,
      z + 0.325,
      0.046,
      h * 0.21,
      0.07,
      wood ? '#c9a978' : '#dee2dc',
    )
  }
  b.box(x, y + h + 0.13, z + 0.09, w + 0.73, 0.18, 0.66, surround)
}

export function cornice(b, x, y, z, w, d) {
  b.box(x, y - 0.38, z, w + 0.18, 0.35, d + 0.18, '#887d6c')
  b.box(x, y - 0.25, z, w + 0.66, 0.21, d + 0.66, '#d2c3aa')
  b.box(x, y, z, w + 1.04, 0.22, d + 1.04, '#eadfc9')
}

// Stepped stone corbels seen below the ceramic eaves at Lion Hill.
export function brackets(b, x, y, z, w, n, sign = 1) {
  b.box(x, y - 0.64, z, w, 0.68, 0.36, '#72624f')
  b.box(x, y - 0.61, z + sign * 0.16, w, 0.12, 0.26, '#c3b195')
  b.box(x, y - 0.04, z + sign * 0.36, w + 0.26, 0.15, 0.58, '#66523f')
  for (let j = 0; j < n; j++) {
    const u = x - w / 2 + (w * (j + 0.5)) / n
    b.box(u, y - 0.89, z + sign * 0.31, 0.29, 0.55, 0.51, '#b19b7d')
    b.box(u, y - 0.54, z + sign * 0.49, 0.54, 0.26, 0.72, '#ddc7a3')
    b.box(u, y - 0.28, z + sign * 0.58, 0.87, 0.22, 0.93, '#bca887')
  }
}

export function mullions(b, x, y, z, w, h, n, floors = 1, frame = '#c3c1b1') {
  b.wall([x - w / 2, z], [x + w / 2, z], y, h, '#ebeef1', finish.curtain, floors, n)
  for (let i = 0; i <= n; i++) b.box(x - w / 2 + (i * w) / n, y, z + 0.07, 0.13, h, 0.21, frame)
  for (let i = 0; i <= floors; i++) b.box(x, y + (i * h) / floors, z + 0.06, w, 0.14, 0.22, frame)
}
