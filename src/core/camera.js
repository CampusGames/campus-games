import { clamp } from './grid.js'

export const eye = 1.68
export const clampFov = (value) => clamp(value, 24, 121)
// A 0.54 m jump lasts 0.6 s on level ground.
const gravity = 12
const jumpSpeed = 3.6
export const modes = ['orbit', 'walk', 'fly']
export function orbitPose({ target, orbit }, scale = 1) {
  const [x, y, z] = target,
    [a, p, d] = orbit,
    r = d * scale
  return {
    mode: 'orbit',
    x: x + Math.sin(a) * Math.cos(p) * r,
    y: y + Math.sin(p) * r,
    z: z + Math.cos(a) * Math.cos(p) * r,
    yaw: -a,
    pitch: -p,
    radius: r,
  }
}
export function focus(p) {
  const d = p.radius * Math.cos(p.pitch)
  return {
    x: p.x + Math.sin(p.yaw) * d,
    y: p.y + p.radius * Math.sin(p.pitch),
    z: p.z - Math.cos(p.yaw) * d,
  }
}
export function navigate(map, terrain) {
  const { size, x: cx, z: cz } = map.bounds,
    half = size / 2 - 1
  const maxHeight = Math.max(240, size * 0.6)
  const limitX = (x) => clamp(x, cx - half, cx + half)
  const limitZ = (z) => clamp(z, cz - half, cz + half)
  const walk = (x, z, y) => (x === limitX(x) && z === limitZ(z) ? terrain.walk(x, z, y) : null)
  function nearest(x, z, y) {
    x = limitX(x)
    z = limitZ(z)
    for (let r = 0; r < Math.min(size / 2, 140); r += 0.5) {
      const count = Math.max(1, Math.round(10 * r))
      for (let i = 0; i < count; i++) {
        const a = (i * Math.PI * 2) / count
        const u = x + r * Math.cos(a),
          v = z + r * Math.sin(a)
        const h = walk(u, v, y)
        if (Number.isFinite(h)) return { x: u, z: v, y: h + eye }
      }
    }
    return null
  }
  const pose = orbitPose(map.home)
  // Keep the supporting floor separate from the airborne camera. Multi-level
  // maps use the last floor to distinguish a walkway from the space below it.
  let air = null
  function startJump() {
    if (pose.mode !== 'walk' || air) return false
    air = { floor: pose.y - eye, velocity: jumpSpeed }
    return true
  }
  function stepJump(dt) {
    if (!air || dt <= 0) return false
    pose.y += (air.velocity - 0.5 * gravity * dt) * dt
    air.velocity -= gravity * dt
    if (air.velocity <= 0 && pose.y <= air.floor + eye + 1e-8) {
      pose.y = air.floor + eye
      air = null
    }
    return true
  }
  function restorePose(saved) {
    air = null
    Object.assign(pose, saved)
  }
  function jump(place, mode = pose.mode, scale = 1) {
    const [x, z, yaw, level] = place.walk || map.places[0].walk
    if (mode === 'walk') {
      const at = nearest(x, z, level)
      if (!at) return false
      restorePose({ ...at, yaw, pitch: place.walkPitch ?? 0, mode, radius: 12 })
    } else {
      restorePose({ ...orbitPose(place, scale), mode })
    }
    return true
  }
  function change(mode, place) {
    if (mode === pose.mode) return true
    if (mode === 'walk') {
      if (pose.mode === 'orbit' && place) return jump(place, 'walk')
      const p = pose.mode === 'orbit' ? focus(pose) : pose
      const at = nearest(p.x, p.z, pose.mode === 'fly' ? p.y - eye : undefined) || nearest(p.x, p.z)
      if (!at) return false
      Object.assign(pose, at, { pitch: 0, radius: 12 })
    } else if (mode === 'orbit') {
      const dist = clamp(
        (pose.y - terrain.height(pose.x, pose.z)) / Math.max(0.2, -Math.sin(pose.pitch)),
        10,
        450,
      )
      const center = focus({ ...pose, radius: dist })
      Object.assign(
        pose,
        orbitPose({
          target: [
            limitX(center.x),
            Math.max(center.y, terrain.height(limitX(center.x), limitZ(center.z))),
            limitZ(center.z),
          ],
          orbit: [-pose.yaw, Math.max(0.37, -pose.pitch), Math.max(28, dist)],
        }),
      )
    }
    air = null
    pose.mode = mode
    return true
  }
  const cameraFloor = () => terrain.height(pose.x, pose.z) + 0.65
  function orbit(target, yaw, pitch, radius) {
    const x = limitX(target.x),
      z = limitZ(target.z)
    Object.assign(
      pose,
      orbitPose({
        target: [x, target.y, z],
        orbit: [-yaw, -clamp(pitch, -1.562, -0.045), clamp(radius, 2, size * 1.55)],
      }),
    )
    pose.y = Math.max(pose.y, cameraFloor())
  }
  function turn(dx, dy) {
    if (pose.mode === 'orbit') orbit(focus(pose), pose.yaw - dx, pose.pitch + dy, pose.radius)
    else {
      pose.yaw += dx
      pose.pitch = clamp(pose.pitch - dy, -1.535, 1.535)
    }
  }
  function pan(dx, dy) {
    if (pose.mode !== 'orbit') return
    const q = focus(pose),
      a = pose.yaw
    // Lowering the camera can put its pivot below ground. Don't snap back on the next pan.
    const offset = Math.min(0, q.y - terrain.height(q.x, q.z))
    q.x += dx * Math.cos(a) + dy * Math.sin(a)
    q.z += dx * Math.sin(a) - dy * Math.cos(a)
    q.y = Math.max(terrain.height(limitX(q.x), limitZ(q.z)) + offset, q.y)
    orbit(q, a, pose.pitch, pose.radius)
  }
  function zoom(multiplier) {
    if (pose.mode === 'orbit') orbit(focus(pose), pose.yaw, pose.pitch, pose.radius * multiplier)
  }
  function move(forward, right, up, fast, dt) {
    if (pose.mode === 'orbit') {
      const step = pose.radius * dt * (fast ? 1.5 : 0.58)
      if (right || forward) pan(right * step, forward * step)
      if (up) {
        const speed = clamp(pose.radius * 0.18, 1.5, 36) * (fast ? 3 : 1)
        // Bound the pivot height, so a high overview can still move up and down.
        const ceiling = maxHeight - pose.radius * Math.sin(pose.pitch)
        pose.y = clamp(pose.y + up * speed * dt, cameraFloor(), ceiling)
      }
      return
    }
    const flight = pose.mode === 'fly'
    const step =
      (dt * (flight ? (fast ? 95 : 18) : fast ? 7.6 : 3.9)) / Math.max(1, Math.hypot(forward, right))
    const a = pose.yaw,
      f = forward * (flight ? Math.cos(pose.pitch) : 1)
    const dx = (Math.sin(a) * f + Math.cos(a) * right) * step,
      dz = (-Math.cos(a) * f + Math.sin(a) * right) * step
    if (flight) {
      pose.x = limitX(pose.x + dx)
      pose.z = limitZ(pose.z + dz)
      pose.y = clamp(pose.y + (up + forward * Math.sin(pose.pitch)) * step, -20, maxHeight)
      return
    }
    const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) * 6)
    for (let i = 0; i < n; i++)
      for (const [axis, delta] of [
        ['x', dx / n],
        ['z', dz / n],
      ]) {
        if (!delta) continue
        const floor = air?.floor ?? pose.y - eye
        const h = walk(pose.x + (axis === 'x' ? delta : 0), pose.z + (axis === 'z' ? delta : 0), floor)
        if (!Number.isFinite(h)) continue
        if (air) {
          if (h > pose.y - eye) continue
          air.floor = h
        } else {
          if (Math.abs(h - floor) >= 0.66) continue
          pose.y = h + eye
        }
        pose[axis] += delta
      }
  }
  return {
    pose,
    // A moving support lifts both the eye and the landing point during a jump.
    carry(dy) {
      if (pose.mode !== 'walk') return
      pose.y += dy
      if (air) air.floor += dy
    },
    get floor() {
      return air?.floor ?? pose.y - eye
    },
    walk,
    jump,
    startJump,
    stepJump,
    restorePose,
    change,
    turn,
    pan,
    zoom,
    move,
    nearest,
    orbit,
  }
}
