import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Scene } from 'three'
import { drape } from '../src/maps/whu/streets.js'
import { gradeStreets, terrainHeight } from '../src/maps/whu/grade.js'
import { treeModel } from '../src/maps/whu/grove.js'
import { appearance, portals } from '../src/maps/whu/district.js'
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

test('pavement follows the terrain triangles across changes in grid spacing', () => {
  const grid = new Int16Array(801 * 801)
  for (let i = 0; i < grid.length; i++) grid[i] = (i * 631) % 791
  const height = terrainHeight(grid)
  for (const [x, z] of [
    [-1500, -1100],
    [1700, 2100],
    [1701, 2101],
  ])
    assert.ok(Number.isFinite(height(x, z)))
  let area = 0
  drape(
    [
      [347, 2, 0, 0],
      [378, 2, 31, 0],
      [378, 15, 31, 13],
      [347, 15, 0, 13],
    ],
    (face) => {
      const [x, z] = face[0]
      for (let i = 1; i < face.length - 1; i++) {
        const [a, b] = face[i],
          [u, v] = face[i + 1]
        area += Math.abs((a - x) * (v - z) - (b - z) * (u - x)) / 2
        const y = height((x + a + u) / 3, (z + b + v) / 3)
        assert.ok(Math.abs(y - (height(x, z) + height(a, b) + height(u, v)) / 3) < 1e-7)
      }
      for (const [u, v, s, t] of face) assert.ok(Math.hypot(u - 347 - s, v - 2 - t) < 1e-8)
    },
  )
  assert.ok(Math.abs(area - 31 * 13) < 1e-8)
})

test('crossings stay on their source ways and main roads have continuous grades', () => {
  const { streets, crossings } = read('src/maps/whu/campus.json')
  const byId = new Map(streets.map((s) => [s[0], s]))
  assert.ok(crossings.length > 0)
  for (const [x, z, angle, width, id] of crossings) {
    const way = byId.get(id)
    assert.equal(width, way[3])
    assert.ok(way[4].some(([u, v]) => u === x && v === z))
    assert.ok(Number.isFinite(angle))
  }
  assert.equal(byId.get(103938246)[2], 'blossom')
  assert.equal(byId.get(123838955)[2], 'divided')
  const grid = new Int16Array(readFileSync('src/maps/whu/heights.bin').buffer)
  gradeStreets(grid, streets)
  const height = terrainHeight(grid)
  const roads = [
    '自强大道',
    '弘毅大道',
    '樱花大道',
    '求是大道',
    '桂园一路',
    '文体路',
    '凌波路',
    '樱园北路',
    '科技路',
    '珞珈山路',
  ]
  for (const name of roads) {
    const ways = streets.filter((s) => s[1] === name)
    assert.ok(ways.length, name)
    for (const [, , , , line] of ways) {
      for (let i = 1; i < line.length; i++) {
        const [x, z] = line[i - 1],
          dx = line[i][0] - x,
          dz = line[i][1] - z
        let y = height(x, z)
        const n = Math.ceil(Math.hypot(dx, dz) * 4)
        for (let j = 1; j <= n; j++) {
          const h = height(x + (dx * j) / n, z + (dz * j) / n)
          assert.ok(Math.abs(y - h) < 0.25, name)
          y = h
        }
      }
    }
  }
})

test('trees leave the rounded ends of running tracks clear at every detail level', () => {
  const { trees, tracks } = read('src/maps/whu/campus.json')
  for (const [x, z, w, d, a] of tracks) {
    const c = Math.cos(a),
      s = Math.sin(a)
    for (const [u, v] of trees) {
      const along = Math.abs((u - x) * c - (v - z) * s)
      const across = (u - x) * s + (v - z) * c
      assert.ok(Math.hypot(Math.max(0, along - (w - d) / 2), across) > d / 2)
    }
  }
  for (const type of [0, 1, 2]) {
    let last = 0
    for (const level of [0, 1, 2]) {
      const geometry = treeModel(type, level)
      for (const attr of Object.values(geometry.attributes)) assert.ok(attr.array.every(Number.isFinite))
      assert.ok(geometry.index.count > last)
      last = geometry.index.count
    }
  }
})

test('mapped entrances and building colours take precedence over generic facades', () => {
  const tags = {
    building: 'apartments',
    'building:levels': '5',
    'roof:colour': '#cc7b60',
    'building:colour': '#dbd2b5',
  }
  const model = appearance(1, '', 2, 20, 16, tags)
  assert.equal(model.type, finish.residence)
  assert.equal(model.floors, 5)
  assert.equal(model.pitch, tags['roof:colour'])
  assert.equal(model.wall, tags['building:colour'])
  const ring = [
    [0, 0],
    [40, 0],
    [40, 13],
    [0, 13],
  ]
  const doors = portals(ring, [
    [40.15, 3, 'main'],
    [21, 13, 'yes'],
  ])
  assert.equal(doors.length, 2)
  assert.equal(doors[0].edge.length, 13)
  assert.equal(doors[0].main, true)
  assert.equal(doors[0].t, 3 / 13)
  assert.equal(portals(ring)[0].edge.length, 40)
})
