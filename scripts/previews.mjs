import { sources } from './sources.mjs'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { writeFileSync } from 'node:fs'

const server = await createServer({
  mode: process.argv.includes('--public') ? 'public' : 'development',
  server: { host: '127.0.0.1', port: 5186, hmr: false },
  logLevel: 'error',
})
await server.listen()
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage()
  page.on('console', (e) => {
    if (e.type() === 'error') {
      console.error(e.text())
      process.exitCode = 1
    }
  })
  await page.route('**/previews', (r) => r.fulfill({ contentType: 'text/html', body: '<body></body>' }))
  await page.goto(server.resolvedUrls.local[0] + 'previews')
  const editable = new Set(
    sources('map')
      .filter((m) => !m.installed)
      .map((m) => m.id),
  )
  const maps = await page.evaluate(async () =>
    (await import('/src/registry.js')).maps.map((m) => ({
      id: m.id,
      local: m.local,
      ids: m.places.map((p) => p.id),
      overview: !!m.picture('overview'),
    })),
  )
  for (const { id, local, ids, overview } of maps) {
    if (process.argv[2] && !process.argv[2].startsWith('--') && id !== process.argv[2]) continue
    if (!local && !editable.has(id)) {
      if (process.argv.includes(id)) throw Error('请在独立地图仓库修改预览图，锁定的版本为只读')
      continue
    }
    const base = 'src/maps/' + id + (local ? '/local/' : '/')
    console.log('生成预览', base)
    await page.evaluate(async (id) => {
      const { maps } = await import('/src/registry.js')
      const { runtime, defaults } = await import('/src/view/runtime.js')
      const { clampFov } = await import('/src/core/camera.js')
      const map = maps.find((m) => m.id === id)
      document.body.style.cssText = 'margin:0;width:800px;height:510px'
      const view = await runtime(map, document.body, defaults)
      const { control, camera, renderer, terrain } = view
      window.capture = async (name) => {
        const p = map.places.find((x) => x.id === name)
        if (p && !control.jump(p, 'walk')) throw Error('不可达地标 ' + name)
        const out = document.createElement('canvas')
        if (name === 'overview') {
          const { OrthographicCamera } = await import('/node_modules/three/build/three.module.js')
          const { size, x, z } = map.bounds,
            d = size / 2
          const cam = new OrthographicCamera(-d, d, d, -d, 1, size * 3)
          cam.position.set(x, size, z)
          cam.up.set(0, 0, -1)
          cam.lookAt(x, 0, z)
          renderer.setSize(768, 768, false)
          // Re-centre distance-based tree detail and shadows for the whole map.
          terrain.update?.(1, cam)
          renderer.shadowMap.needsUpdate = true
          const fog = terrain.scene.fog.density
          terrain.scene.fog.density = 0
          renderer.render(terrain.scene, cam)
          terrain.scene.fog.density = fog
          out.width = out.height = 768
        } else {
          const fov = p && terrain.placeFov?.(p, camera.aspect)
          const walkIn = p && (Number.isFinite(fov) || terrain.walkIn?.(p))
          if (!walkIn) control.jump(p || map.home, 'orbit')
          camera.fov = Number.isFinite(fov) ? clampFov(fov) : walkIn ? 66 : 52
          camera.updateProjectionMatrix()
          view.draw(1)
          out.width = p ? 206 : 800
          out.height = p ? 135 : 510
        }
        const ctx = out.getContext('2d')
        ctx.imageSmoothingQuality = 'high'
        ctx.drawImage(renderer.domElement, 0, 0, out.width, out.height)
        return out.toDataURL('image/webp', 0.85).split(',')[1]
      }
    }, id)
    for (const name of [
      'preview',
      ...ids,
      ...(!overview || process.argv.includes('--overview') ? ['overview'] : []),
    ]) {
      const image = await page.evaluate((n) => window.capture(n), name)
      writeFileSync(base + name + '.webp', Buffer.from(image, 'base64'))
    }
  }
} finally {
  await browser.close()
  await server.close()
}
