import { renderer, scene, materials, light, region, surfacesReady } from './local/src/light.js'
import { model, finish } from './local/src/geometry.js'
import { campus, wind } from './local/src/site.js'
import { district } from './local/src/context.js'
import { bakeCourts } from './local/src/indirect.js'
import { loadMarks } from './local/src/marks.js'
import { leafMap } from './local/src/garden.js'
import { escalator } from './local/src/grandStair.js'
import { ground, hit } from './local/src/walking.js'
import { prepareViewer } from './local/src/viewerGeometry.js'

export async function createScene(map, progress = () => {}) {
  await Promise.all([surfacesReady, loadMarks()])
  materials(leafMap())
  await progress('正在搭建教学楼和庭院')
  campus()
  await progress('正在生成周边街区')
  district()
  await progress('正在处理材质和植被')
  finish()
  bakeCourts(model)
  prepareViewer(model, renderer.getContext())
  await progress('正在计算光照和玻璃反射')
  light(0, 1)
  return {
    scene,
    far: 3200,
    height: (x, z) => ground(x, z, 0),
    walk(x, z, previous = 0) {
      if (x < -545 || x > 552 || z < -330 || z > 305) return null
      const h = ground(x, z, previous)
      return hit(x, z, h + 1.69) ? null : h
    },
    update(time, camera) {
      wind(time)
      escalator(time)
      region(camera)
    },
  }
}
