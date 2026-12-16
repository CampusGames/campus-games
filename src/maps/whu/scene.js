import { world, dataURL } from './world.js'
import { clamp } from '../../core/grid.js'
import { getRenderer } from '../../view/renderer.js'
import sources from './SOURCES.md?raw'

function walkingHeight(ground) {
  const c = Math.cos(0.222),
    s = Math.sin(0.222)
  return (x, z) => {
    const u = c * (x - 33.8) - s * (z - 21.1),
      v = s * (x - 33.8) + c * (z - 21.1)
    const y = ground(x, z)
    if (v < 15 && v > -27 && Math.abs(u - Math.round(u / 53.8) * 53.8) < 3.23 && Math.abs(u) < 58)
      return Math.max(y, v > 2 ? 21.77 + (3.2 * (15 - v)) / 13 : 25 + 13.9 * clamp((2 - v) / 21, 0, 1))
    return y
  }
}

export async function createScene(map, progress = () => {}) {
  const { scene, data, ground, update } = await world(getRenderer())
  await progress('正在计算步行区域')
  const height = walkingHeight(ground)
  // One metre raster over the entire 3.2 km campus. A separate continuous height
  // sampler preserves slopes and steps without a full-resolution elevation copy.
  const { x, z, size } = map.bounds,
    left = x - size / 2,
    top = z - size / 2
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.translate(-left, -top)
  function polygon(rings, clear = false) {
    ctx.beginPath()
    for (const ring of rings) {
      ctx.moveTo(...ring[0])
      for (const pt of ring) ctx.lineTo(...pt)
      ctx.closePath()
    }
    ctx.globalCompositeOperation = clear ? 'destination-out' : 'source-over'
    ctx.fill('evenodd')
  }
  for (const rings of data.lake) polygon(rings)
  polygon(data.pier, true)
  for (const [id, , , , , rings] of data.buildings) {
    if (id === 1389860246 || (id >= 1389536025 && id <= 1389536027)) continue
    polygon(rings)
  }
  ctx.globalCompositeOperation = 'source-over'
  ctx.lineWidth = 0.9
  for (const line of data.hedges) {
    ctx.beginPath()
    ctx.moveTo(...line[0])
    for (const p of line.slice(1)) ctx.lineTo(...p)
    ctx.stroke()
  }
  for (const [x, z] of data.lamps) ctx.fillRect(x - 0.36, z - 0.36, 0.72, 0.72)
  for (const [x, z] of data.trees) ctx.fillRect(x - 0.42, z - 0.42, 0.84, 0.84)
  const pixels = ctx.getImageData(0, 0, size, size).data
  const mask = new Uint8Array(size * size)
  for (let i = 0; i < mask.length; i++) mask[i] = Number(pixels[4 * i + 3] > 80)
  canvas.width = 1
  function walk(x, z) {
    if (mask[Math.floor(z - top) * size + Math.floor(x - left)]) return null
    if (x > 650 && x < 845 && z < -360) return Math.max(height(x, z), 1.3)
    return height(x, z)
  }
  return {
    scene,
    height,
    walk,
    update,
    far: 9500,
    fogScale: 0.72,
    attribution: { label: '© OpenStreetMap contributors', sources, dataURL },
  }
}
