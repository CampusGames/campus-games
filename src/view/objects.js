import * as T from 'three'
import { contains } from '../core/manifest.js'
import { surface } from './standard.js'

export function mountObjects(terrain, objects) {
  const entries = objects.map((spec) => {
    const [width, height, depth] = spec.dimensions
    const [x, y, z] = spec.base
    const mesh = new T.Mesh(
      new T.BoxGeometry(width, height, depth),
      surface(new T.MeshStandardMaterial({ color: spec.color }), 'stone'),
    )
    mesh.position.set(x, y + height / 2, z)
    mesh.rotation.y = spec.angle
    mesh.castShadow = mesh.receiveShadow = true
    mesh.userData.layer = 'structure'
    mesh.visible = spec.type !== 'barrier'
    terrain.scene.add(mesh)
    return { spec, mesh, open: false }
  })
  function walk(x, z, previous) {
    const y = terrain.walk(x, z, previous)
    if (y === null || entries.some(({ spec, open }) => !open && contains(spec, x, z, y))) return null
    return y
  }
  function nearby(p) {
    if (p.mode !== 'walk') return null
    return entries.find(
      ({ spec }) =>
        spec.type === 'door' &&
        Math.hypot(p.x - spec.base[0], p.z - spec.base[2], p.y - spec.base[1] - 1.68) < 3.6,
    )
  }
  function toggle(p) {
    const door = nearby(p)
    if (!door) return
    if (door.open && contains(door.spec, p.x, p.z, p.y - 1.68)) return '请先离开门口'
    door.open = !door.open
    door.mesh.visible = !door.open
    return door.spec.name + (door.open ? '已开启' : '已关闭')
  }
  function dispose() {
    for (const { mesh } of entries) {
      mesh.removeFromParent()
      mesh.geometry.dispose()
      mesh.material.dispose()
    }
  }
  return { walk, nearby, toggle, dispose, meshes: entries.map((o) => o.mesh) }
}
