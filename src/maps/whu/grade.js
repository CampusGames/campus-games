import { clamp } from '../../core/grid.js'

// The same triangles support terrain, pavement, foundations and walking.
// Keep the original adaptive spacing, aligned to the 4 m elevation samples.
function axis(from) {
  const a = [from - 4000, from - 300]
  for (let x = from; x < from + 3200; ) {
    a.push(x)
    x += Math.abs(x) < 360 ? 4 : Math.abs(x) < 1200 ? 8 : 16
  }
  return [...a, from + 3200, from + 3500, from + 7200]
}
export const X = axis(-1500)
export const Z = axis(-1100)

export function cell(axis, x) {
  let i = 0,
    j = axis.length - 1
  while (j - i > 1) {
    const mid = (i + j) >> 1
    if (x < axis[mid]) j = mid
    else i = mid
  }
  return i
}

export function terrainHeight(grid) {
  const sample = (x, z) => grid[((z + 1100) / 4) * 801 + (x + 1500) / 4] * 0.01
  return (x, z) => {
    x = clamp(x, -1500, 1700)
    z = clamp(z, -1100, 2100)
    const i = Math.min(cell(X, x), X.length - 4),
      j = Math.min(cell(Z, z), Z.length - 4)
    const a = X[i],
      b = X[i + 1],
      c = Z[j],
      d = Z[j + 1]
    const u = (x - a) / (b - a),
      v = (z - c) / (d - c)
    return (
      sample(a, c) * (1 - Math.max(u, v)) +
      sample(b, d) * Math.min(u, v) +
      (u > v ? (u - v) * sample(b, c) : (v - u) * sample(a, d))
    )
  }
}

// Suppress bumps from the underlying DEM and abrupt cross slopes beside
// levelled playing fields. Combine all contributions before changing the grid
// so junctions and paired carriageways share a single grade.
export function gradeStreets(grid, streets) {
  const height = terrainHeight(grid),
    weights = new Map()
  for (const [, name, kind, width, line] of streets) {
    if (!name || !['road', 'oneway', 'divided', 'blossom'].includes(kind)) continue
    const samples = []
    for (let i = 1; i < line.length; i++) {
      const [x, z] = line[i - 1],
        dx = line[i][0] - x,
        dz = line[i][1] - z
      const n = Math.ceil(Math.hypot(dx, dz) / 3)
      for (let j = 0; j < n; j++) {
        const u = x + (dx * j) / n,
          v = z + (dz * j) / n
        samples.push([u, v, height(u, v)])
      }
    }
    const reach = width / 2 + 6
    for (let i = 0; i < samples.length; i++) {
      const [x, z] = samples[i]
      let sum = 0,
        total = 0
      for (let j = Math.max(0, i - 9); j <= Math.min(samples.length - 1, i + 9); j++) {
        const w = 10 - Math.abs(i - j)
        sum += w * samples[j][2]
        total += w
      }
      for (let v = Math.ceil((z - reach) / 4) * 4; v <= z + reach; v += 4)
        for (let u = Math.ceil((x - reach) / 4) * 4; u <= x + reach; u += 4) {
          if (u < -1500 || v < -1100 || u > 1700 || v > 2100) continue
          const falloff = clamp((reach - Math.hypot(u - x, v - z)) / 6, 0, 1)
          if (!falloff) continue
          const index = ((v + 1100) / 4) * 801 + (u + 1500) / 4
          const record = weights.get(index) || [0, 0, 0]
          record[0] += (falloff * sum) / total
          record[1] += falloff
          record[2] = Math.max(record[2], falloff)
          weights.set(index, record)
        }
    }
  }
  for (const [i, [total, weight, amount]] of weights)
    grid[i] += Math.round(clamp((total / weight) * 100 - grid[i], -250, 250) * amount)
}
