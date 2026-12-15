import * as T from 'three'

function ringTexture() {
  const tex = document.createElement('canvas')
  tex.width = 128
  tex.height = 256
  const g = tex.getContext('2d')
  const grad = g.createLinearGradient(0, 0, 0, 256)
  grad.addColorStop(0, '#37dfff00')
  grad.addColorStop(0.8, '#37dfff44')
  grad.addColorStop(1, '#38ffff88')
  g.fillStyle = grad
  g.fillRect(0, 0, 128, 256)
  g.fillStyle = '#b9ffffbb'
  g.fillRect(0, 169, 128, 2)
  g.fillRect(0, 0, 1, 256)
  for (let i = 0; i < 256; i += 20) g.fillRect(0, i, 128, 1)
  const t = new T.CanvasTexture(tex)
  t.colorSpace = T.SRGBColorSpace
  t.wrapS = T.RepeatWrapping
  return t
}

export function visuals(scene, state) {
  const group = new T.Group()
  scene.add(group)
  const ball = new T.SphereGeometry(1, 18, 12)
  const box = new T.BoxGeometry()
  const hoop = new T.TorusGeometry(1, 0.06, 6, 28)
  const paint = (color) => new T.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.15 })
  const glow = (color) => new T.MeshBasicMaterial({ color })
  const orange = paint(0xff5417),
    ink = paint(0x142039),
    white = paint(0xe3efff)
  const coral = glow(0xff492b),
    lemon = glow(0xffdf52),
    cyan = glow(0x54fcff),
    light = glow(0xffffff)
  function part(parent, geo, mat, x, y, z, w, h, d) {
    const m = new T.Mesh(geo, mat)
    m.position.set(x, y, z)
    m.scale.set(w, h, d)
    parent.add(m)
    return m
  }
  function drone() {
    const body = new T.Group()
    group.add(body)
    const shell = part(body, ball, orange, 0, 0, 0, 0.62, 0.55, 0.55)
    part(body, ball, ink, 0, 0.04, -0.16, 0.57, 0.4, 0.49)
    part(body, ball, white, 0, 0.35, 0.03, 0.5, 0.23, 0.43)
    part(body, ball, ink, 0, -0.44, 0, 0.33, 0.24, 0.31)
    part(body, ball, coral, 0, -0.58, 0, 0.21, 0.18, 0.21)
    for (const side of [-1, 1]) {
      part(body, ball, lemon, side * 0.182, 0.06, -0.618, 0.054, 0.117, 0.043)
      part(body, box, ink, side * 0.62, -0.04, 0, 0.36, 0.12, 0.18)
      part(body, ball, white, side * 0.78, 0, 0, 0.15, 0.35, 0.21)
      part(body, box, coral, side * 0.78, 0.02, -0.204, 0.094, 0.22, 0.032)
    }
    part(body, hoop, coral, 0, -0.63, 0, 0.37, 0.37, 0.37).rotation.x = Math.PI / 2
    return { body, shell }
  }
  const bots = state.units.slice(1).map(drone)
  const items = []
  function supply(item) {
    const m = new T.Group()
    group.add(m)
    const mat = item.type === 'boost' ? lemon : cyan
    part(m, box, ink, 0, 0, 0, 0.56, 0.54, 0.56)
    part(m, box, mat, 0, 0.24, 0, 0.61, 0.085, 0.61)
    part(m, box, mat, 0, -0.24, 0, 0.61, 0.085, 0.61)
    for (const side of [-1, 1]) {
      part(m, box, mat, 0, 0, side * 0.285, 0.28, 0.08, 0.016)
      part(m, box, mat, 0, 0, side * 0.285, 0.08, 0.28, 0.016)
      part(m, box, mat, side * 0.285, 0, 0, 0.016, 0.28, 0.08)
      part(m, box, mat, side * 0.285, 0, 0, 0.016, 0.08, 0.28)
    }
    part(m, hoop, mat, 0, -0.5, 0, 0.48, 0.48, 0.48).rotation.x = Math.PI / 2
    return m
  }
  const texture = ringTexture()
  const ring = new T.Mesh(
    new T.CylinderGeometry(1, 1, 40, 112, 1, true),
    new T.MeshBasicMaterial({
      map: texture,
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
    }),
  )
  group.add(ring)
  const rays = []
  const axis = new T.Vector3(0, 0, 1),
    delta = new T.Vector3()
  function draw(t) {
    const { ring: r } = state
    ring.position.set(r.x, state.player.y + 5, r.z)
    ring.scale.set(r.r, 1, r.r)
    texture.repeat.x = Math.max(5, Math.round(r.r * 1.6))
    bots.forEach(({ body, shell }, i) => {
      const a = state.units[i + 1]
      body.visible = a.shield > 0
      body.position.set(a.x, a.y - 0.2 + 0.105 * Math.sin(t * 3 + i), a.z)
      body.rotation.set(0.06 * Math.cos(t * 2 + i), -a.yaw, 0.07 * Math.sin(t * 2 + i))
      shell.material = a.flash > 0 ? light : orange
    })
    state.pickups.forEach((o, i) => {
      const m = (items[i] ??= supply(o))
      m.visible = !o.used
      m.position.set(o.x, o.y + 0.08 * Math.sin(t * 3 + i), o.z)
      m.rotation.y = t + i
    })
    for (const r of rays) r.visible = false
    state.beams.forEach((b, i) => {
      const m = (rays[i] ??= part(group, box, cyan, 0, 0, 0, 1, 1, 1))
      m.visible = true
      m.material = b.player ? cyan : coral
      const a = b.from
      delta.subVectors(b.to, a)
      if (b.player) {
        delta.x -= Math.cos(state.player.yaw) * 0.32
        delta.y += 0.18
        delta.z -= Math.sin(state.player.yaw) * 0.32
      }
      m.position.copy(b.to).addScaledVector(delta, -0.5)
      const width = 0.005 + b.life * 0.33
      m.scale.set(width, width, delta.length())
      m.quaternion.setFromUnitVectors(axis, delta.normalize())
    })
  }
  function dispose() {
    scene.remove(group)
    const resources = new Set([texture, light, white, coral, cyan, lemon, orange, ink])
    group.traverse((m) => {
      if (m.isMesh) {
        resources.add(m.geometry)
        resources.add(m.material)
      }
    })
    for (const resource of resources) resource.dispose()
  }
  return { draw, dispose }
}
