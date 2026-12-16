import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import { daylight, standardize } from '../src/view/standard.js'

function campus() {
  const scene = new T.Scene()
  const sun = new T.DirectionalLight(0xabcdef, 1.4)
  const sky = new T.Mesh(new T.SphereGeometry(100), new T.ShaderMaterial())
  const road = new T.Mesh(new T.BoxGeometry(), new T.MeshStandardMaterial())
  road.userData.kind = 'road'
  scene.fog = new T.FogExp2(0xc0ccdc, 0.001)
  scene.add(sun, sky, road)
  return { scene, sun, sky, road }
}

test('native lighting retains the map sky, fog, shadows and layer registration', () => {
  const { scene, sun, sky, road } = campus()
  const fog = scene.fog
  const terrain = standardize({
    scene,
    nativeLighting: true,
    update: () => {
      scene.fog.density = 0.00172
    },
  })
  terrain.update()
  assert.equal(scene.children.length, 3)
  assert.equal(sky.visible, true)
  assert.equal(sun.intensity, 1.4)
  assert.equal(scene.fog, fog)
  assert.equal(scene.fog.density, 0.00172)
  assert.deepEqual(terrain.layers.ground, [road])
  assert.equal(terrain.layers.structure.length, 0)
})

test('maps without native lighting keep platform daylight and distance falloff', () => {
  const { scene, sun, sky } = campus()
  const terrain = standardize({ scene })
  assert.equal(sky.visible, false)
  assert.equal(sun.intensity, daylight.power)
  const camera = new T.PerspectiveCamera()
  terrain.update(1, camera)
  const ground = scene.fog.density
  camera.position.y = 250
  terrain.update(2, camera)
  assert.ok(scene.fog.density < ground)
})
