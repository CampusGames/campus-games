import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { surface } from './standard.js'

// A self-contained GLB may include invisible Block_* box proxies. Geometry
// stays in metres at its authored origin. Use a scene adapter for sloping land.
export function flatModel(root, map) {
  const scene = new T.Scene()
  scene.add(root)
  const { size, x, z } = map.bounds
  const light = new T.DirectionalLight()
  const span = Math.min(350, size * 0.65)
  light.position.set(x + span, span * 1.7, z + span)
  light.target.position.set(x, 0, z)
  light.castShadow = true
  Object.assign(light.shadow.camera, {
    left: -span,
    right: span,
    top: span,
    bottom: -span,
    near: 0.1,
    far: span * 5,
  })
  light.shadow.camera.updateProjectionMatrix()
  light.shadow.normalBias = 0.06
  light.shadow.mapSize.setScalar(2048)
  scene.add(new T.HemisphereLight(), light, light.target)
  root.updateWorldMatrix(true, true)
  const boxes = [],
    materials = new Map()
  root.traverse((mesh) => {
    if (!mesh.isMesh) return
    let node = mesh,
      layer = 'structure'
    while (node) {
      if (node.name.startsWith('Block_')) {
        layer = 'block'
        break
      }
      if (node.name.startsWith('Tree_')) layer = 'trees'
      if (node.name.startsWith('Ground_')) layer = 'ground'
      node = node.parent
    }
    if (layer === 'block') {
      mesh.visible = false
      boxes.push(new T.Box3().setFromObject(mesh).expandByScalar(0.25))
      return
    }
    mesh.userData.layer = layer
    mesh.castShadow = layer !== 'ground'
    mesh.receiveShadow = true
    for (const m of [mesh.material].flat())
      if (m.isMeshStandardMaterial && !materials.has(m)) {
        materials.set(m, surface(m, layer === 'ground' ? 'terrain' : 'stone'))
      }
  })
  return {
    scene,
    far: Math.max(size * 4, 1900),
    height: () => 0,
    walk(x, z) {
      return boxes.some(
        ({ min, max }) => min.y < 1.68 && max.y > 0 && x > min.x && z > min.z && x < max.x && z < max.z,
      )
        ? null
        : 0
    },
  }
}
export async function loadGLB(url, map) {
  const glb = await new GLTFLoader().loadAsync(url)
  return flatModel(glb.scene, map)
}
