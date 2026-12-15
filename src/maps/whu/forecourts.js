// Trim generated tree placements against the reconstructed porticos. The
// renderer and the walk mask both consume the resulting list. Nothing in the
// OSM export is modified. Coordinates are local metres, relative to map origin.
const porches = [
  // centre X/Z, angle, half-width, distance in front of entrance
  [708.88, 44.98, 0.094, 13.6, 7.3],
  [723.86, 91.97, Math.PI + 0.088, 12.2, 8],
  [-578.11, 141.49, 0.165, 18.8, 7.2],
  [-570.26, 544.15, 1.392, 11, 16.7],
  [-117.69, -399.38, 0.122, 17.1, 7.8],
  [-118.46, 484.76, Math.PI + 1.36, 7, 26],
  [-169.6, 183.28, 0.131, 12.8, 7.7],
  [248.3, -22.23, 0.138, 6.7, 17],
].map(([x, z, a, w, d]) => ({ x, z, c: Math.cos(a), s: Math.sin(a), w, d }))

export function clearOfEntrance([x, z]) {
  return !porches.some((p) => {
    const u = x - p.x,
      v = z - p.z
    if (Math.abs(u) > 35 || Math.abs(v) > 35) return false
    const side = u * p.c - v * p.s,
      depth = u * p.s + v * p.c
    return Math.abs(side) < p.w && depth >= -2 && depth < p.d
  })
}
