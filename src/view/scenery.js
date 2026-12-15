import { surface, canopy, canopyTexture } from './standard.js'
import * as T from 'three'
import { Grid, gridSurface } from '../core/grid.js'

export function scenery(map) {
  const scene = new T.Scene(),
    grid = new Grid(map.bounds)
  const { x: cx, z: cz, size } = map.bounds
  const sun = new T.DirectionalLight(0xffe1ab, 2.55)
  sun.position.set(cx - 178, 225, cz + 184)
  sun.target.position.set(cx, 0, cz)
  sun.castShadow = true
  const half = size * 0.64
  Object.assign(sun.shadow.camera, {
    left: -half,
    right: half,
    top: half,
    bottom: -half,
    near: 2,
    far: 800,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.setScalar(2048)
  sun.shadow.normalBias = 0.12
  sun.shadow.bias = -0.00028
  scene.add(sun, sun.target, new T.HemisphereLight(0xfffaff, 0xbcc2ec, 1.7))
  scene.fog = new T.FogExp2(0xffe3c9, 0.69 / size)
  scene.background = new T.Color(0x94c9ff)
  let seed = 3519
  function random() {
    seed = Math.imul(seed, 48271) >>> 0
    return seed / 2 ** 32
  }
  const shapes = {
    far: new T.BoxGeometry(),
    tree: canopy(false),
    cube: new T.BoxGeometry(),
    leaf: new T.IcosahedronGeometry(0.5, 1),
    cone: new T.ConeGeometry(0.5, 1, 6),
  }
  const batches = { far: [], tree: [], cube: [], leaf: [], cone: [] }
  function put(kind, x, y, z, w, h, d, color, angle = 0) {
    const matrix = new T.Matrix4().makeRotationY(angle)
    matrix.scale(new T.Vector3(w, h, d))
    matrix.setPosition(x, y, z)
    batches[kind].push({ matrix, color: new T.Color(color) })
  }
  function box(x, y, z, w, h, d, color, solid = false) {
    put('cube', x, y + h / 2, z, w, h, d, color)
    if (solid) grid.box(x, z, w, d)
  }
  function tree(x, z, scale = 1) {
    const height = (6 + random() * 3) * scale
    const c = [0xf89143, 0xfaba32, 0xe4763d, 0x8ca85d, 0xf5ca45][Math.floor(random() * 5)]
    const r = height / 3.1
    put('tree', x, 0, z, r, r, r, c, random() * 6)
    grid.box(x, z, 0.52, 0.52)
  }
  function sign(text, x, y, z, w, h, back = '#162a55', color = '#ffffff') {
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = Math.round((1024 * h) / w)
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = back
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = color
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = 'bold ' + Math.min(canvas.height * 0.59, 900 / text.length) + 'px sans-serif'
    ctx.fillText(text, 512, canvas.height * 0.51)
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    const mesh = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }))
    mesh.position.set(x, y, z)
    scene.add(mesh)
  }
  function finish() {
    for (const [name, list] of Object.entries(batches)) {
      if (!list.length) continue
      const material =
        name === 'tree'
          ? new T.MeshLambertMaterial({
              side: T.DoubleSide,
              map: canopyTexture(),
              alphaTest: 0.43,
              alphaToCoverage: true,
            })
          : surface(new T.MeshStandardMaterial({ flatShading: true, roughness: 0.76 }), 'stone')
      const mesh = new T.InstancedMesh(shapes[name], material, list.length)
      if (name === 'tree') mesh.userData.layer = 'trees'
      list.forEach(({ matrix, color }, i) => {
        mesh.setMatrixAt(i, matrix)
        mesh.setColorAt(i, color)
      })
      mesh.castShadow = mesh.receiveShadow = name !== 'far'
      scene.add(mesh)
    }
    return { scene, ...gridSurface(grid.bake()) }
  }
  return { box, tree, put, sign, random, finish }
}
