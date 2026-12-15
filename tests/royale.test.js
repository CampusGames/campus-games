import test from 'node:test'
import assert from 'node:assert/strict'
import { navigate } from '../src/core/camera.js'
import { generator } from '../src/core/grid.js'
import { arena, distance } from '../src/modes/royale/arena.js'
import { ringAt, battle } from '../src/modes/royale/rules.js'

const map = {
  bounds: { x: 0, z: 0, size: 180 },
  home: { target: [0, 0, 0], orbit: [0, 0.3, 35] },
  places: [{ walk: [0, 0, 0] }],
}
function setup(walk = () => 0) {
  const c = navigate(map, { walk, height: () => 0 })
  c.jump(map.places[0], 'walk')
  return c
}
test('campus connectivity excludes disconnected terrain and keeps the arena bounded', () => {
  const c = setup((x) => (x >= 5 && x <= 6 ? null : 0))
  const nav = arena(c)
  assert.ok(nav.points.every((p) => p.x < 5 && distance(p, nav.start) <= 66.001))
  assert.ok(!nav.clear(c.pose, { x: 10, y: c.pose.y, z: 0 }))
  assert.ok(nav.route(nav.start, { x: -8, z: -5 }).length > 0)
})
test('each safe zone is contained in the previous zone and closes completely', () => {
  const a = { x: 0, z: 0 },
    b = { x: 15, z: 3 }
  let previous = ringAt(0, a, b)
  for (let i = 1; i <= 120; i++) {
    const r = ringAt(i, a, b)
    assert.ok(r.r + distance(r, previous) <= previous.r + 1e-6)
    previous = r
  }
  assert.equal(previous.r, 0)
})
test('pulse, recharge, victory and restart are independent of rendering', () => {
  const c = setup(),
    nav = arena(c)
  const { state: s, tick } = battle(c, generator(47), nav)
  assert.equal(s.alive, 12)
  for (let i = 0; i < 15; i++) tick(0.04, { fire: true })
  assert.ok(s.player.score >= 1)
  assert.ok(s.player.power < 16)
  tick(0.04, { reload: true })
  for (let i = 0; i < 30; i++) tick(0.04)
  assert.equal(s.player.power, 16)
  for (const a of s.units.slice(1))
    if (a.shield > 0) {
      a.shield = 0.001
      a.x = 100
    }
  tick(0.05)
  assert.equal(s.result.rank, 1)
  assert.equal(s.alive, 1)
  const fresh = battle(c, generator(48), nav).state
  assert.equal(fresh.alive, 12)
  assert.equal(fresh.player.score, 0)
  assert.equal(fresh.result, null)
})
test('a solo round resolves with a stable rank even without input', () => {
  const { tick, state: s } = battle(setup(), generator(312))
  for (let i = 0; i < 130 * 30 && !s.result; i++) tick(1 / 30)
  assert.ok(s.result.rank >= 1 && s.result.rank <= 12)
  const t = s.time
  tick(1)
  assert.equal(t, s.time)
})
