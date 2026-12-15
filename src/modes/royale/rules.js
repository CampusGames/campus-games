import { eye } from '../../core/camera.js'
import { clamp } from '../../core/grid.js'
import { arena, bearing, distance } from './arena.js'

const rounds = [
  [12, 35, 42],
  [47, 68, 23],
  [76, 94, 10],
  [101, 116, 0],
]
export function ringAt(t, start, end) {
  let r = 68
  for (const [index, [wait, finish, next]] of rounds.entries()) {
    if (t < finish || index === rounds.length - 1) {
      r += (next - r) * clamp((t - wait) / (finish - wait), 0, 1)
      const k = 1 - r / 68
      return {
        x: start.x + (end.x - start.x) * k,
        z: start.z + (end.z - start.z) * k,
        r,
        stage: index + 1,
        shrinking: t >= wait,
        seconds: Math.max(0, Math.ceil((t < wait ? wait : finish) - t)),
      }
    }
    r = next
  }
}
const cell = 16
const unit = (id, p) => ({
  id,
  x: p.x,
  z: p.z,
  y: p.y + eye,
  shield: 100,
  score: 0,
  flash: 0,
  cooldown: 0,
  yaw: 0,
})

export function battle(control, random = Math.random, nav = arena(control)) {
  const { start, points } = nav
  const pick = (arr) => arr[Math.floor(random() * arr.length)]
  const player = { ...unit(0, start), power: cell, charging: 0, boost: 0 }
  const end = pick(points.filter((q) => distance(q, start) < 22 && distance(q, start) > 8)) || start
  const units = [player],
    pickups = [],
    beams = []
  const near = points.filter(
    (q) => distance(q, start) > 11 && distance(q, start) < 20 && nav.clear(player, unit(1, q)),
  )
  for (let id = 1; id <= 11; id++) {
    const choices = id === 1 && near.length ? near : points
    let p
    for (let i = 0; i < 300; i++) {
      const q = pick(choices)
      if (distance(q, start) > 10 && units.every((a) => distance(a, q) > (i < 150 ? 10 : 5))) {
        p = q
        break
      }
    }
    if (!p) throw Error('当前区域可通行的空间不足，请调整地图的首个步行地标。')
    units.push({ ...unit(id, p), path: [], think: id * 0.025, plan: 0, cooldown: 2 + random() * 3 })
  }
  control.pose.yaw = bearing(player, units[1])
  control.pose.pitch = Math.atan2(units[1].y - 0.2 - player.y, distance(player, units[1]))
  const drop = (p, type) => pickups.push({ x: p.x, z: p.z, y: p.y + 0.65, type, used: false })
  for (let i = 0; i < 26; i++) drop(pick(points), i % 3 === 1 ? 'boost' : 'shield')
  const first = units[1]
  drop(
    nav.nearest({ x: start.x + (first.x - start.x) * 0.22, z: start.z + (first.z - start.z) * 0.22 }),
    'boost',
  )
  const state = {
    player,
    units,
    pickups,
    beams,
    time: 0,
    alive: units.length,
    ring: ringAt(0, start, end),
    outside: false,
    result: null,
    notice: '',
    noticeTime: 0,
    hit: 0,
    hurt: 0,
    shot: 0,
  }
  const events = []
  function notify(message, kind) {
    state.notice = message
    state.noticeTime = 1.55
    if (kind) events.push(kind)
  }
  function damage(a, amount, owner) {
    if (a.shield <= 0 || state.result) return
    a.shield = Math.max(0, a.shield - amount)
    a.flash = 0.12
    if (a === player && owner) {
      state.hurt = 0.31
      events.push('hurt')
    }
    if (a.shield > 0) return
    const rank = state.alive--
    if (owner) owner.score++
    if (owner === player) notify('淘汰 AI-' + String(a.id).padStart(2, '0'), 'score')
    if (a === player || state.alive === 1) {
      state.result = { rank: a === player ? rank : 1, score: player.score, time: Math.floor(state.time) }
      events.push(a === player ? 'lose' : 'win')
    } else drop({ x: a.x, y: a.y - eye, z: a.z }, 'shield')
  }
  function recharge() {
    if (!player.charging && player.power < cell) {
      player.charging = 1.05
      events.push('charge')
    }
  }
  function beam(a, b) {
    beams.push({
      from: { x: a.x, y: a.y - 0.12, z: a.z },
      to: { x: b.x, y: b.y - 0.2, z: b.z },
      player: a === player,
      life: 0.12,
    })
  }
  function pulse() {
    if (player.charging || player.cooldown > 0 || !player.shield) return
    player.power--
    player.cooldown = player.boost > 0 ? 0.092 : 0.17
    state.shot = 0.14
    events.push('pulse')
    const { pitch, yaw } = control.pose
    const sin = Math.sin(yaw),
      cos = Math.cos(yaw)
    let best = 72,
      target = null
    for (const b of units) {
      if (!b.shield || b === player) continue
      const dx = b.x - player.x,
        dz = b.z - player.z,
        d = dx * sin - dz * cos
      if (d <= 0 || d >= best) continue
      const offset = Math.hypot(dx * cos + dz * sin, player.y + Math.tan(pitch) * d - b.y + 0.2)
      if (offset < 0.86 + 0.015 * d && nav.clear(player, b)) {
        best = d
        target = b
      }
    }
    beam(
      player,
      target || {
        x: player.x + sin * 55,
        z: player.z - cos * 55,
        y: player.y + 55 * Math.tan(pitch) + 0.2,
      },
    )
    if (target) {
      state.hit = 0.18
      events.push('hit')
      damage(target, 34, player)
    }
    if (!player.power) recharge()
  }
  function robot(a, dt) {
    const ring = state.ring
    a.think -= dt
    a.plan -= dt
    const outside = distance(a, ring) > ring.r * 0.8
    if (a.think <= 0) {
      a.think = 0.24 + random() * 0.11
      a.target = null
      let best = 36
      for (const b of units) {
        if (b === a || !b.shield) continue
        const d = distance(a, b)
        if (d < best && nav.clear(a, b)) {
          a.target = b
          best = d
        }
      }
    }
    const b = a.target?.shield ? a.target : null
    if (b) {
      a.yaw = bearing(a, b)
      if (a.cooldown <= 0 && (b !== player || state.time > 5) && nav.clear(a, b)) {
        a.cooldown = 0.77 + random() * 0.7
        const hit = random() < (b === player ? 0.42 : 0.7)
        beam(a, hit ? b : { x: b.x + 1.6, y: b.y + 0.65, z: b.z - 1.6 })
        if (hit) damage(b, b === player ? 8 : 17, a)
      }
    }
    if (!outside && b && distance(a, b) < 12) return
    if (a.plan <= 0) {
      let goal = outside ? ring : b
      if (!goal) {
        goal = ring
        for (let i = 0; i < 25; i++) {
          const p = pick(points)
          if (distance(p, ring) < ring.r * 0.82 && distance(a, p) < 35) {
            goal = p
            break
          }
        }
      }
      a.path = nav.route(a, goal)
      a.plan = 1.5 + random()
    }
    let remain = (outside ? 5 : 2.55) * dt
    while (remain > 0 && a.path.length) {
      const dest = a.path.at(-1),
        d = distance(a, dest)
      if (!b) a.yaw = bearing(a, dest)
      const k = d ? Math.min(1, remain / d) : 1
      a.x += (dest.x - a.x) * k
      a.z += (dest.z - a.z) * k
      a.y += (dest.y + eye - a.y) * k
      if (k === 1) a.path.pop()
      remain -= d
    }
  }
  function tick(dt, input = {}) {
    if (state.result) return
    state.time += dt
    state.ring = ringAt(state.time, start, end)
    const p = control.pose
    Object.assign(player, { x: p.x, y: p.y, z: p.z, yaw: p.yaw })
    for (const k of ['noticeTime', 'shot', 'hit', 'hurt']) state[k] = Math.max(0, state[k] - dt)
    player.boost = Math.max(0, player.boost - dt)
    for (let i = beams.length - 1; i >= 0; i--) if ((beams[i].life -= dt) <= 0) beams.splice(i, 1)
    if (input.reload) recharge()
    if (player.charging) {
      player.charging = Math.max(0, player.charging - dt)
      if (!player.charging) player.power = cell
    }
    for (const item of pickups) {
      if (item.used || distance(item, player) > 1.85 || Math.abs(item.y - player.y) > 2.5) continue
      if (item.type === 'boost') {
        player.boost = 12
        notify('超频脉冲 · 12 秒', 'collect')
      } else if (player.shield < 100) {
        player.shield = Math.min(100, player.shield + 35)
        notify('护盾恢复 +35', 'collect')
      } else continue
      item.used = true
    }
    state.outside = distance(player, state.ring) > state.ring.r || !state.ring.r
    for (const a of units) {
      if (state.result) break
      if (!a.shield) continue
      a.flash = Math.max(0, a.flash - dt)
      a.cooldown -= dt
      if (distance(a, state.ring) > state.ring.r || !state.ring.r)
        damage(a, (state.ring.r ? 4 + state.ring.stage * 2 : 24) * dt)
      if (!a.shield || state.result) continue
      if (a !== player) robot(a, dt)
      else if (input.fire) pulse()
    }
  }
  return { state, tick, events }
}
