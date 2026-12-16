export function checkMap(map) {
  const { bounds: b } = map
  const used = new Set(['overview', 'preview', 'surface'])
  function inside(x, z) {
    return Math.abs(b.x - x) <= b.size / 2 && Math.abs(b.z - z) <= b.size / 2
  }
  function checkId(id) {
    if (used.has(id)) throw Error('重复或保留的标识符 ' + id)
    used.add(id)
  }
  for (const p of [map.home, ...map.places]) {
    if (p.id) {
      checkId(p.id)
      if (!inside(p.walk[0], p.walk[1])) throw Error('步行点超出边界 · ' + p.name)
    }
    if (!inside(p.target[0], p.target[2])) throw Error('视点目标超出边界 · ' + (p.name || '初始视角'))
  }
  for (const o of map.objects) {
    checkId(o.id)
    if (!inside(o.base[0], o.base[2])) throw Error('物体超出边界 · ' + o.name)
  }
  return map
}

export function contains(o, x, z, y) {
  const [u, v, w] = o.base,
    [width, height, depth] = o.dimensions
  if (y > v + height || y + 1.65 < v) return false
  const s = Math.sin(o.angle),
    c = Math.cos(o.angle),
    dx = x - u,
    dz = z - w
  return Math.abs(c * dx - s * dz) < width / 2 + 0.27 && Math.abs(s * dx + c * dz) < depth / 2 + 0.27
}

// A local landmark may have been promoted to the official map since the last import.
// Keep the local camera on this machine and retain the official ordering.
export function mergePlaces(official, additions) {
  const places = [...official]
  const index = new Map(places.map((p, i) => [p.id, i]))
  const seen = new Set()
  for (const place of additions) {
    if (seen.has(place.id)) throw Error('本机地标标识重复 ' + place.id)
    seen.add(place.id)
    if (index.has(place.id)) places[index.get(place.id)] = place
    else places.push(place)
  }
  return places
}
