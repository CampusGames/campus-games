import { workSource } from '../scripts/sources.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import Ajv from 'ajv'
import { navigate, focus, orbitPose, eye } from '../src/core/camera.js'
import { Grid, gridSurface } from '../src/core/grid.js'
import { checkMap, contains } from '../src/core/manifest.js'
import { mountObjects } from '../src/view/objects.js'
import { exportReview, importReview } from '../src/core/review.js'
import { Scene } from 'three'

const read = (f) => JSON.parse(readFileSync(f, 'utf8'))
const validate = new Ajv().compile(read('docs/map.schema.json'))
const map = read(workSource('map', 'zgca') + '/map.json')
const flat = { height: () => 0, walk: () => 0 }
test('manifest schema and semantic checks reject unusable maps', () => {
  assert.ok(validate(map))
  for (const patch of [
    { version: 2 },
    { id: '../fake' },
    { places: [] },
    { home: { target: [0, 2], orbit: [0, 1, 0] } },
  ])
    assert.ok(!validate({ ...map, ...patch }))
  assert.throws(() => checkMap({ ...map, places: [map.places[0], map.places[0]] }), /重复/)
  assert.throws(() => checkMap({ ...map, home: { ...map.home, target: [4321, 3, 0] } }), /边界/)
})
test('orbit rotations and zoom preserve a common pivot', () => {
  const c = navigate(map, flat)
  c.turn(0.13, 0.08)
  c.zoom(1.3)
  const point = focus(c.pose)
  ;[point.x, point.y, point.z].forEach((v, i) => assert.ok(Math.abs(map.home.target[i] - v) < 1e-5))
  c.pan(4, 0)
  assert.ok(Math.abs(focus(c.pose).x - point.x) > 1)
})
test('orbit lift translates the camera and pivot together without turning or zooming', () => {
  const c = navigate(map, flat)
  const start = { ...c.pose }
  const pivot = focus(start)
  c.move(0, 0, 1, false, 0.5)
  const rise = c.pose.y - start.y
  assert.ok(rise > 0)
  assert.deepEqual(c.pose, { ...start, y: c.pose.y })
  assert.ok(Math.abs(focus(c.pose).y - pivot.y - rise) < 1e-6)
  c.move(0, 0, -1, false, 0.5)
  assert.ok(Math.abs(c.pose.y - start.y) < 1e-6)
  c.move(1, 0, 1, true, 0.5)
  assert.ok(c.pose.y > start.y + rise)
  assert.notEqual(c.pose.z, start.z)
  const raised = focus(c.pose).y
  c.turn(0.3, 0)
  c.zoom(0.8)
  assert.ok(Math.abs(focus(c.pose).y - raised) < 1e-6)
})
test('orbit descent stops above terrain and a pan keeps the lowered height', () => {
  const c = navigate(map, { ...flat, height: () => 3 })
  c.move(0, 0, -1, true, 10)
  assert.equal(c.pose.y, 3.65)
  c.pan(1, 0)
  assert.ok(Math.abs(c.pose.y - 3.65) < 1e-6)
  c.move(0, 0, 1, true, 100)
  const top = c.pose.y
  c.move(0, 0, 1, true, 1)
  assert.equal(c.pose.y, top)
  c.move(0, 0, -1, false, 0.1)
  assert.ok(c.pose.y < top)
})
test('walking respects slope, wall and boundary, flight allows inspection beyond a wall', () => {
  const c = navigate(map, { ...flat, walk: (x, z) => (z < 10 ? null : 0.1 * (24 - z)) })
  const place = { walk: [7, 24, 0] }
  c.jump(place, 'walk')
  for (let i = 0; i < 300; i++) c.move(1, 0, 0, true, 0.05)
  assert.ok(c.pose.z >= 10 && c.pose.z < 10.2)
  assert.ok(c.pose.y > eye + 1.3)
  c.change('fly')
  c.move(1, 0, 1, true, 5)
  assert.ok(c.pose.z < -100 && c.pose.z >= map.bounds.z - map.bounds.size / 2 + 1)
  assert.ok(c.pose.y > 10)
})
test('a standing jump follows the same arc at different frame rates and needs a landing to repeat', () => {
  for (const fps of [10, 30, 60, 120]) {
    const c = navigate(map, flat)
    assert.equal(c.startJump(), false)
    c.jump({ walk: [7, 24, 0] }, 'walk')
    const start = { ...c.pose }
    assert.ok(c.startJump())
    for (let i = 0; i < fps * 0.3; i++) assert.ok(c.stepJump(1 / fps))
    assert.ok(Math.abs(c.pose.y - eye - 0.54) < 1e-6)
    assert.equal(c.startJump(), false)
    for (let i = 0; i < fps * 0.3; i++) c.stepJump(1 / fps)
    assert.deepEqual(c.pose, start)
    assert.equal(c.stepJump(1 / fps), false)
    assert.ok(c.startJump())
  }
})
test('jumping keeps the correct floor, lands on a step and respects blocked terrain', () => {
  const c = navigate(map, {
    ...flat,
    walk(x, z, floor) {
      if (z < 21) return null
      if (floor > 5) return 9
      return z < 23 ? 4.45 : 4
    },
  })
  c.jump({ walk: [7, 24, 0, 4] }, 'walk')
  c.startJump()
  for (let i = 0; i < 60; i++) {
    c.stepJump(1 / 60)
    c.move(1, 0, 0, true, 1 / 60)
  }
  assert.ok(c.pose.z >= 21 && c.pose.z < 21.2)
  assert.equal(c.pose.y, eye + 4.45)
  assert.ok(c.startJump())
})
test('changing modes, jumping to a landmark or restoring a view clears vertical movement', () => {
  const c = navigate(map, flat)
  const place = { walk: [7, 24, 0] }
  c.jump(place, 'walk')
  const saved = { ...c.pose }
  for (const reset of [() => c.restorePose(saved), () => c.jump(place, 'walk'), () => c.change('fly')]) {
    assert.ok(c.startJump())
    c.stepJump(0.3)
    reset()
    assert.equal(c.stepJump(0.1), false)
  }
  assert.equal(c.startJump(), false)
  c.change('walk')
  assert.equal(c.pose.y, eye)
})
test('ground and collision are separate from the rendered map', () => {
  const grid = new Grid({ x: 0, z: 0, size: 20 })
  grid.box(0, 0, 4, 0.3)
  const surface = gridSurface(grid.bake())
  assert.equal(surface.height(0, 0), 0)
  assert.equal(surface.walk(0, 0), null)
  assert.equal(surface.walk(0, -2), 0)
})
test('door physics and visibility switch together without trapping a pedestrian', () => {
  const spec = {
    id: 'north',
    type: 'door',
    base: [0, 0, 0],
    dimensions: [4, 2, 0.25],
    angle: Math.PI / 2,
    color: '#bbddff',
    name: '北门',
  }
  assert.ok(contains(spec, 0, 1, 0))
  const scene = new Scene(),
    layer = mountObjects({ ...flat, scene }, [spec]),
    p = { x: 1.4, y: eye, z: 0, mode: 'walk' }
  assert.equal(layer.walk(0, 1), null)
  layer.toggle(p)
  assert.equal(layer.walk(0, 1), 0)
  assert.equal(layer.meshes[0].visible, false)
  assert.match(layer.toggle({ ...p, x: 0 }), /离开/)
  layer.toggle(p)
  assert.equal(layer.walk(0, 1), null)
  layer.dispose()
  assert.equal(scene.children.length, 0)
})
test('review interchange isolates map ids and local versions and rejects invalid camera values', () => {
  const item = {
    id: 'issue-1',
    category: '建筑结构',
    text: '立柱',
    point: [1, 2, 3],
    pose: orbitPose(map.home),
    done: false,
    fov: 54,
  }
  const data = exportReview(map, [item])
  assert.deepEqual(importReview(map, JSON.parse(JSON.stringify(data))), [item])
  assert.throws(() => importReview({ ...map, id: 'other' }, data))
  assert.throws(() => importReview({ ...map, local: true }, data))
  assert.throws(() => importReview(map, { ...data, notes: [item, item] }))
  assert.throws(() => importReview(map, { ...data, notes: [{ ...item, point: [Infinity, 1, 0] }] }))
})

import { flatModel } from '../src/view/glb.js'
import { Mesh, BoxGeometry, MeshStandardMaterial, Group } from 'three'
test('generic model adapter separates walk blockers, canopy and visual geometry', () => {
  const root = new Group()
  for (const name of ['Tree_A', 'Block_Lobby', 'Ground_Walkway']) {
    const mesh = new Mesh(new BoxGeometry(2, 3, 2), new MeshStandardMaterial())
    mesh.name = name
    root.add(mesh)
  }
  root.position.z = 8
  const loaded = flatModel(root, map)
  assert.equal(loaded.walk(0, 8), null)
  assert.equal(loaded.walk(0, 12), 0)
  assert.equal(root.children[1].visible, false)
  assert.equal(root.children[2].userData.layer, 'ground')
  assert.equal(root.children[0].userData.layer, 'trees')
})

test('walking on a moving floor preserves the view and the landing height', () => {
  const control = navigate(map, flat)
  control.jump({ walk: [1, 7, 0.9], walkPitch: -0.2 }, 'walk')
  const start = { ...control.pose }
  control.carry(4)
  assert.deepEqual(control.pose, { ...start, y: eye + 4 })
  assert.ok(control.startJump())
  control.stepJump(0.25)
  control.carry(-2)
  assert.ok(control.pose.y > eye + 2)
  assert.ok(Math.abs(control.floor - 2) < 1e-6)
  control.stepJump(0.4)
  assert.ok(Math.abs(control.pose.y - eye - 2) < 1e-6)
  control.change('fly')
  const before = { ...control.pose }
  control.carry(5)
  assert.deepEqual(control.pose, before)
})
