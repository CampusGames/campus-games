import { mountObjects } from './objects.js'
import * as T from 'three'
import { getRenderer } from './renderer.js'
import { standardize } from './standard.js'
import { navigate, focus } from '../core/camera.js'
import { clamp } from '../core/grid.js'

const cache = new Map()
async function loadScene(map, progress) {
  const adapter = await map.load()
  await progress('正在准备地形和建筑')
  const terrain = await adapter.createScene(map, progress)
  if (
    !terrain.scene?.isScene ||
    typeof terrain.walk !== 'function' ||
    typeof terrain.height !== 'function'
  )
    throw Error('地图适配器缺少场景或地形查询')
  return standardize(terrain)
}

export const defaults = {
  style: 'material',
  trees: true,
  labels: true,
  collision: false,
  mini: true,
  light: 100,
  fog: 100,
  saturation: 100,
  speed: 100,
}
const pooledMaterials = {}
function inspectionMaterial(style) {
  if (!pooledMaterials[style])
    pooledMaterials[style] =
      style === 'wire'
        ? new T.MeshBasicMaterial({ wireframe: true, color: 0x284460, transparent: true, opacity: 0.76 })
        : new T.MeshStandardMaterial({ color: 0xd4d9e4, roughness: 0.87, side: T.DoubleSide })
  const mat = pooledMaterials[style]
  // Instanced meshes supply instanceColor even when vertexColors is off.
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', '')
  }
  return mat
}

function collisionLayer(terrain) {
  const steps = 104,
    size = 52
  const geo = new T.PlaneGeometry(size, size, steps, steps)
  geo.rotateX(-Math.PI / 2)
  const color = new T.Float32BufferAttribute(new Float32Array((steps + 1) ** 2 * 3), 3)
  geo.setAttribute('color', color)
  const m = new T.Mesh(
    geo,
    new T.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  )
  m.renderOrder = 12
  m.frustumCulled = false
  terrain.scene.add(m)
  function update(control, show) {
    m.visible = show
    if (!show) return
    const p = control.pose,
      center = p.mode === 'orbit' ? focus(p) : p
    const cx = Math.round(center.x),
      cz = Math.round(center.z),
      level = p.mode === 'walk' ? control.floor : undefined
    const key = [cx, cz, Math.round(level || 0)].join('/')
    if (m.userData.key === key) return
    m.userData.key = key
    m.position.set(cx, 0, cz)
    const pos = geo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = cx + pos.getX(i),
        z = cz + pos.getZ(i)
      const y = control.walk(x, z, level)
      pos.setY(i, (y ?? terrain.height(x, z)) + 0.18)
      if (y === null) color.setXYZ(i, 1, 0.028, 0.06)
      else color.setXYZ(i, 0.02, 0.98, 0.57)
    }
    pos.needsUpdate = color.needsUpdate = true
  }
  return {
    update,
    refresh() {
      m.userData.key = null
    },
    dispose() {
      m.removeFromParent()
      m.geometry.dispose()
      m.material.dispose()
    },
  }
}

export async function runtime(map, host, options, progress = () => {}) {
  const renderer = getRenderer()
  if (!cache.has(map.id)) cache.set(map.id, loadScene(map, progress))
  const terrain = await cache.get(map.id)
  await progress('正在绘制三维画面')
  const { scene, layers } = terrain
  if (renderer.capabilities.reversedDepthBuffer)
    scene.traverse((o) => {
      if (!o.isDirectionalLight) return
      o.shadow.camera._reversedDepth = true
      o.shadow.camera.updateProjectionMatrix()
      o.shadow.bias = Math.abs(o.shadow.bias)
    })
  const camera = new T.PerspectiveCamera(52, 1, 0.09, terrain.far || 1900)
  const pass = terrain.createRenderPass?.(renderer)
  const objects = mountObjects(terrain, map.objects)
  const control = navigate(map, { ...terrain, walk: objects.walk })
  const collision = collisionLayer(terrain)
  const lights = scene.children.filter((o) => o.isLight).map((light) => [light, light.intensity])
  const meshes = [...Object.values(layers).flat(), ...objects.meshes]
  const buildings = [...layers.structure, ...layers.ground, ...objects.meshes].filter(
    (m) => m.material && !m.material.transparent,
  )
  const originals = new Map()
  host.replaceChildren(renderer.domElement)
  renderer.shadowMap.needsUpdate = true
  const getScale = () => clamp(0.99 / camera.aspect, 1, 1.75)
  function resize() {
    const { clientWidth: w, clientHeight: h } = host
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75, Math.sqrt(3300000 / (w * h))))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  function reset() {
    control.jump(map.home, 'orbit', getScale())
  }
  resize()
  reset()
  function restore() {
    for (const [mesh, mat] of originals) mesh.material = mat
    originals.clear()
  }
  function apply() {
    restore()
    if (options.style !== 'material')
      for (const mesh of buildings) {
        originals.set(mesh, mesh.material)
        mesh.material = inspectionMaterial(options.style)
      }
    for (const [light, power] of lights) light.intensity = (power * options.light) / 100
    renderer.domElement.style.filter = 'saturate(' + options.saturation + '%)'
    renderer.shadowMap.needsUpdate = true
  }
  apply()
  let nextFrame = 0
  function needsFrame(time) {
    if (time < nextFrame || options.style !== 'material') return false
    return !!(pass?.pending || terrain.animated)
  }
  function draw(time) {
    nextFrame = time + 1 / 24
    const p = control.pose
    camera.position.set(p.x, p.y, p.z)
    camera.rotation.set(p.pitch, -p.yaw, 0, 'YXZ')
    camera.updateMatrixWorld()
    terrain.update(time, camera)
    const fog = scene.fog
    const density = fog?.density
    if (fog?.isFogExp2) fog.density *= options.fog / 100
    const hidden = []
    if (!options.trees)
      for (const m of layers.trees)
        if (m.visible) {
          m.visible = false
          hidden.push(m)
        }
    collision.update(control, options.collision)
    try {
      if (pass && options.style === 'material') pass.draw(scene, camera)
      else renderer.render(scene, camera)
    } finally {
      if (fog?.isFogExp2) fog.density = density
      for (const m of hidden) m.visible = true
    }
  }
  const ray = new T.Raycaster(),
    vector = new T.Vector3()
  function point(x, y) {
    ray.setFromCamera({ x: 2 * x - 1, y: 1 - 2 * y }, camera)
    const hit = ray.intersectObjects(
      meshes.filter(
        (m) =>
          m.visible &&
          !(originals.get(m) || m.material).transparent &&
          (options.trees || m.userData.layer !== 'trees') &&
          m.userData.kind !== 'hill',
      ),
      false,
    )[0]
    return hit?.point.toArray().map((n) => +n.toFixed(3))
  }
  function project(position) {
    vector.fromArray(position).project(camera)
    if (vector.z < -1 || vector.z > 1 || Math.abs(vector.x) > 1 || Math.abs(vector.y) > 1) return null
    return [((vector.x + 1) * host.clientWidth) / 2, ((1 - vector.y) * host.clientHeight) / 2]
  }
  function zoom(amount) {
    if (control.pose.mode === 'orbit') control.zoom(amount)
    else {
      camera.fov = clamp(camera.fov * amount, 24, 90)
      camera.updateProjectionMatrix()
    }
  }
  function dispose() {
    restore()
    pass?.dispose()
    collision.dispose()
    objects.dispose()
    for (const [light, power] of lights) light.intensity = power
  }
  return {
    map,
    terrain,
    objects,
    collision,
    camera,
    control,
    options,
    renderer,
    draw,
    needsFrame,
    point,
    project,
    zoom,
    apply,
    dispose,
    resize,
    reset,
    getScale,
  }
}
