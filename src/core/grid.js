export const clamp = (n, l, h) => Math.min(h, Math.max(l, n))

// Immutable once the map has loaded. Index the ground in quarter-metre samples.
// Voids prevent walking but let light and game effects through.
export class Grid {
  constructor({ x, z, size }) {
    this.left = x - size / 2
    this.top = z - size / 2
    this.size = size
    this.width = size * 4
    this.wall = new Uint8Array(this.width ** 2)
    this.floor = new Float32Array(this.width ** 2)
  }
  at(x, z) {
    return Math.floor((z - this.top) * 4) * this.width + Math.floor((x - this.left) * 4)
  }
  ground(p) {
    return Math.max(0, this.floor[this.at(p.x, p.z)] || 0)
  }
  box(x, z, w, d, c = 1, s = 0) {
    const r = Math.hypot(w, d) * 0.5
    for (
      let i = Math.max(0, Math.floor((x - r - this.left) * 4));
      i < Math.min(this.width, (x + r - this.left) * 4);
      i++
    )
      for (
        let j = Math.max(0, Math.floor((z - r - this.top) * 4));
        j < Math.min(this.width, (z + r - this.top) * 4);
        j++
      ) {
        const dx = this.left + (i + 0.5) / 4 - x,
          dz = this.top + (j + 0.5) / 4 - z
        if (Math.abs(dx * c + dz * s) <= w * 0.5 && Math.abs(dz * c - dx * s) <= d * 0.5)
          this.wall[j * this.width + i] = 1
      }
  }
  bake() {
    const { wall, width, floor } = this
    const buffer = (this.buffer = wall.slice())
    for (let i = 0; i < wall.length; i++) {
      if (!wall[i] && floor[i] > -0.5) continue
      for (let u = -2; u <= 2; u++)
        for (let v = -2; v <= 2; v++) if (u * u + v * v <= 4) buffer[i + u + v * width] = 1
    }
    return this
  }
}

export function generator(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
export function gridSurface(grid) {
  return {
    height: (x, z) => grid.ground({ x, z }),
    walk: (x, z) => (grid.buffer[grid.at(x, z)] ? null : grid.ground({ x, z })),
  }
}
