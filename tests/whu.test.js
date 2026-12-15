import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Scene } from 'three'
import { appearance } from '../src/maps/whu/district.js'
import { finish } from '../src/maps/whu/materials.js'
import { Batch } from '../src/maps/whu/geometry.js'
import { navigate } from '../src/core/camera.js'
import Ajv from 'ajv'

const read = (f) => JSON.parse(readFileSync(f, 'utf8'))
const map = read('src/maps/whu/map.json')

test('walk views honour an optional pitch and reset it at ordinary places', () => {
  const control = navigate(map, { height: () => 4, walk: () => 4 })
  const view = map.places.find((p) => p.walkPitch > 0)
  assert.ok(control.jump(view, 'walk'))
  assert.equal(control.pose.pitch, view.walkPitch)
  assert.ok(control.jump({ walk: [0, 0, 0] }, 'walk'))
  assert.equal(control.pose.pitch, 0)
  const valid = new Ajv().compile(read('docs/map.schema.json'))
  assert.ok(valid(map))
  assert.ok(!valid({ ...map, places: [{ ...view, walkPitch: Math.PI }] }))
})

test('exterior finishes are repeatable and use complete storeys for every footprint', () => {
  const items = read('src/maps/whu/campus.json').buildings
  const resolve = ([id, name, h, kind, [, , , depth]]) => appearance(id, name, kind, h, depth)
  const result = items.map(resolve)
  assert.deepEqual(items.toReversed().map(resolve).reverse(), result)
  assert.ok(
    result.every(
      ({ type, floors }) =>
        Object.values(finish).includes(type) && Number.isInteger(floors) && floors >= 1,
    ),
  )
  assert.equal(appearance(1, '学生公寓', 1, 17, 24).type, finish.residence)
  assert.equal(appearance(2, '老楼', 2, 12, 16).type, finish.redwood)
  assert.equal(appearance(3, '实验中心', 1, 42, 27).type, finish.screen)
})

test('a wall keeps full bays at both edges regardless of atlas offset', () => {
  // The geometry methods do not require a DOM or a graphics context.
  const b = Object.assign(Object.create(Batch.prototype), {
    scene: new Scene(),
    colors: new Map(),
    batches: new Map(),
  })
  b.at(-15, 2, 42, 0.21)
  b.wall([0, 0], [16, 0], 0, 12, '#fff', finish.redwood, 3, 5)
  const { uv, p, idx } = b.batches.get(finish.redwood)
  assert.equal(uv[2] - uv[0], 5)
  assert.equal(uv[5] - uv[1], 3)
  assert.equal(p.length, 12)
  assert.ok(p.every(Number.isFinite))
  assert.deepEqual(idx, [0, 1, 2, 0, 2, 3])
})
