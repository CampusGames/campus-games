// Index static rotated path and obstacle rectangles after the upstream model is built.
const buckets = new WeakMap()
export function near(items, x, z) {
  let cells = buckets.get(items)
  if (!cells) {
    cells = new Map()
    for (const o of items) {
      const radius = Math.hypot(o.w, o.d) + 1
      for (let u = Math.floor((o.x - radius) / 10); u <= Math.floor((o.x + radius) / 10); u++)
        for (let v = Math.floor((o.z - radius) / 10); v <= Math.floor((o.z + radius) / 10); v++) {
          const k = u * 1024 + v
          if (!cells.has(k)) cells.set(k, [])
          cells.get(k).push(o)
        }
    }
    buckets.set(items, cells)
  }
  return cells.get(Math.floor(x / 10) * 1024 + Math.floor(z / 10)) || []
}
