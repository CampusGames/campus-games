import * as T from 'three'
import { generator, TAU } from './geometry.js'

// A shared prototype per growth habit and detail level. UV (0.5,0.5)
// samples an opaque white texel for wood in both colour and depth passes.
export function treeModel(type, detail) {
  const cherry = type === 2,
    evergreen = type === 1
  const random = generator(458 + type)
  const positions = [],
    normals = [],
    colors = [],
    uv = [],
    indices = []
  const stem = new T.Color(cherry ? '#564238' : evergreen ? '#554a38' : '#80715a')
  const v = (...args) => new T.Vector3(...args)
  function branch(base, tip, r1, r2, sides = 5) {
    const axis = tip.clone().sub(base).normalize()
    const x = v()
      .crossVectors(axis, v(0, 0, 1))
      .normalize()
    const z = v().crossVectors(axis, x)
    const start = positions.length / 3
    for (let j = 0; j < sides; j++) {
      const angle = (j * TAU) / sides
      const normal = x.clone().multiplyScalar(Math.cos(angle)).addScaledVector(z, Math.sin(angle))
      for (const [p, r] of [
        [base, r1],
        [tip, r2],
      ]) {
        positions.push(...p.clone().addScaledVector(normal, r).toArray())
        normals.push(...normal.toArray())
        uv.push(0.5, 0.5)
        colors.push(...stem.toArray())
      }
      const i = start + j * 2,
        k = start + ((j + 1) % sides) * 2
      indices.push(i, k, k + 1, i, k + 1, i + 1)
    }
  }
  // Tilted sprays around several independent branch tips keep a broken skyline
  // and clear gaps between the lower limbs, especially on Cherry Avenue.
  const leaves = generator(177 + type)
  function spray(center, radius, count) {
    for (let i = 0; i < count; i++) {
      const angle = 2.39996 * i + leaves() * 0.72
      const h = (2 * (i + 0.5)) / count - 1,
        r = Math.sqrt(1 - h * h)
      const normal = v(r * Math.cos(angle), h, r * Math.sin(angle))
      const p = center.clone().addScaledVector(normal, radius * 0.62)
      const spin = leaves() * TAU,
        slope = leaves() * 1.9 - 0.95
      const wide = v(Math.cos(spin), 0, Math.sin(spin))
      const up = v(-Math.sin(spin) * Math.sin(slope), Math.cos(slope), Math.cos(spin) * Math.sin(slope))
      const w = radius * (0.49 + leaves() * 0.31) * (detail === 1 ? 1.27 : 1)
      const shade = (0.78 + h * 0.18 + leaves() * 0.4) * (cherry ? 1.05 : 1.24)
      const n = positions.length / 3
      for (const [u, t] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ]) {
        const point = p
          .clone()
          .addScaledVector(wide, w * u)
          .addScaledVector(up, w * t * 0.87)
        positions.push(...point.toArray())
        normals.push(point.x - center.x * 0.5, 0.7 + h * 0.52, point.z - center.z * 0.5)
        colors.push(shade, shade, shade)
        uv.push((u + 1) / 2, (t + 1) / 2)
      }
      indices.push(n, n + 1, n + 2, n + 2, n + 3, n)
    }
  }
  const fork = v(0.046, cherry ? 0.56 : 0.73, -0.026)
  if (detail === 0) {
    // Wide intersecting sprays preserve a leafy silhouette from the air.
    const y = cherry ? 1.72 : 2.01
    const spread = cherry ? 1.33 : evergreen ? 0.97 : 1.19
    spray(v(0, y, 0), spread, 10)
    spray(v(0.09, y + 0.47, 0.04), 0.72, 4)
    branch(v(0, 0, 0), v(0, 1.55, 0), 0.058, 0.028, 3)
  } else {
    branch(v(0, -0.055, 0), fork, 0.063, 0.043, detail === 2 ? 8 : 5)
    const top = v(-0.06, evergreen ? 2.47 : cherry ? 1.96 : 2.29, 0.09)
    branch(fork, top, 0.043, 0.01)
    spray(top, evergreen ? 0.61 : 0.68, detail === 2 ? 19 : 7)
    const arms = cherry ? 7 : 6
    for (let j = 0; j < arms; j++) {
      const a = j * 2.39996 + random() * 0.36
      const reach = (cherry ? 1.06 : evergreen ? 0.58 : 0.82) * (0.76 + random() * 0.31)
      const y = (cherry ? 1.25 : 1.43) + j * 0.119 + random() * 0.18
      const radial = (radius, elevation, angle = a) =>
        v(Math.cos(angle) * radius, elevation, Math.sin(angle) * radius)
      const start = fork.clone().lerp(top, j * 0.039)
      const elbow = radial(reach * 0.49, y * 0.73, a - 0.27)
      const end = radial(reach, y)
      if (detail === 2) {
        branch(start, elbow, 0.029, 0.018)
        branch(elbow, end, 0.018, 0.004)
        for (const sign of [-1, 1]) {
          const twig = radial(reach * 1.12, y + 0.05 + sign * 0.17, a + sign * 0.39)
          branch(elbow, twig, 0.009, 0.002, 3)
          if (cherry) branch(twig, radial(reach * 1.34, y + 0.28, a + sign * 0.5), 0.005, 0.001, 3)
        }
      }
      spray(end, cherry ? 0.55 : 0.64, detail === 2 ? 14 : 5)
    }
  }
  const geometry = new T.BufferGeometry()
  for (const [name, values, size] of [
    ['position', positions, 3],
    ['normal', normals, 3],
    ['color', colors, 3],
    ['uv', uv, 2],
  ])
    geometry.setAttribute(name, new T.Float32BufferAttribute(values, size))
  geometry.setIndex(indices)
  return geometry
}

function foliageMap() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d'),
    rand = generator(843)
  for (let i = 0; i < 2300; i++) {
    const a = rand() * TAU,
      r = Math.pow(rand(), 0.66) * (110 + 14 * Math.sin(7 * a))
    const v = Math.round(168 + rand() * 86)
    ctx.fillStyle = 'rgb(' + [v, v, v] + ')'
    ctx.beginPath()
    ctx.ellipse(
      128 + Math.cos(a) * r,
      128 + Math.sin(a) * r,
      2 + rand() * 5,
      1.5 + rand() * 2,
      rand() * Math.PI,
      0,
      TAU,
    )
    ctx.fill()
  }
  ctx.fillStyle = 'white'
  ctx.fillRect(122, 122, 12, 12)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return map
}

export function vegetation(scene, data, ground) {
  const rand = generator(9651),
    patches = new Map(),
    dummy = new T.Object3D()
  const models = [0, 1, 2].map((type) => [0, 1, 2].map((level) => treeModel(type, level)))
  const leaves = new T.MeshLambertMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    map: foliageMap(),
    alphaTest: 0.38,
    alphaToCoverage: true,
  })
  function shade(shader) {
    shader.vertexShader =
      'varying vec3 localTree; varying float bark;\n' +
      shader.vertexShader.replace(
        '#include <color_vertex>',
        `
      #include <color_vertex>
      localTree=position;
      bark=uv.x==.5?1.:0.;
      if(bark>.5)vColor.xyz=color.xyz;
    `,
      )
    shader.fragmentShader =
      'varying vec3 localTree; varying float bark;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      vec3 p=localTree*38.;
      float grain=sin(p.x*3.+2.*sin(p.y*.82)+p.z*4.)*cos(p.y*.47+p.z*2.);
      float canopy=sin(p.x+sin(p.z*2.1))*cos(p.y*.9+p.z*.8);
      float clarity=1.-smoothstep(55.,215.,length(vViewPosition));
      if(bark>.5) {
        float streak=sin(p.x*16.+p.z*18.+2.*sin(p.y*.54));
        diffuseColor.rgb=mix(vec3(.59,.555,.47),diffuseColor.rgb,smoothstep(.215,.225,localTree.y));
        diffuseColor.rgb*=1.+(.23*grain+.14*streak)*clarity;
      }else diffuseColor.rgb*=1.+(.13*canopy+.16*grain)*clarity;
    `,
      )
  }
  leaves.onBeforeCompile = (shader) => {
    shade(shader)
    // The two faces of a leaf share its crown normal.
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      '#include <normal_fragment_begin>\nif(bark<.5 && !gl_FrontFacing)normal=-normal;',
    )
  }
  const palettes = [
    ['#668d45', '#78984d', '#558445', '#96ac55', '#7a9948', '#638b52'],
    ['#56834c', '#487646', '#729853', '#5f8e4e', '#5f8042'],
    ['#33674b', '#416f47', '#446d46', '#507946'],
    ['#ffdae1', '#fff0ee', '#ffe1e5', '#ffe9e9', '#ffcfdb', '#fff0f3'],
  ]
  for (const point of data.trees) {
    const [x, z, , k] = point
    const type = k === 3 ? 2 : Number(k === 2)
    const key = Math.floor(x / 140) + '_' + Math.floor(z / 140) + '_' + type
    if (!patches.has(key)) patches.set(key, { type, points: [] })
    patches.get(key).points.push(point)
  }
  const batches = []
  for (const { type, points } of patches.values()) {
    const instances = new T.InstancedMesh(models[type][2], leaves, points.length)
    for (let i = 0; i < points.length; i++) {
      const [x, z, radius, k, source] = points[i]
      // Smaller courtyard specimens on the old library terrace.
      const terrace = x > -39 && x < 90 && Math.abs(z + 17 + x * 0.22) < 15
      const r = terrace ? Math.min(radius, 2.24) : radius
      dummy.position.set(x, ground(x, z) - 0.08, z)
      dummy.scale.set(
        r,
        r *
          (k === 3 ? 0.75 + rand() * 0.12 : source === 2 ? 1.05 + rand() * 0.22 : 0.87 + rand() * 0.36),
        r * (0.86 + rand() * 0.27),
      )
      dummy.rotation.y = rand() * TAU
      dummy.updateMatrix()
      instances.setMatrixAt(i, dummy.matrix)
      const palette = palettes[k]
      instances.setColorAt(
        i,
        new T.Color(palette[Math.floor(rand() * palette.length)]).multiplyScalar(0.92 + rand() * 0.23),
      )
    }
    instances.userData.layer = 'trees'
    instances.computeBoundingSphere()
    instances.receiveShadow = true
    scene.add(instances)
    batches.push({ instances, type })
  }
  return (camera, d) => {
    for (const { instances: m, type } of batches) {
      const distance = m.boundingSphere.center.distanceTo(camera.position)
      m.visible = distance < Math.max(1740, d + 1250)
      const level = distance < 177 ? 2 : distance < Math.min(670, 355 + d * 0.42) ? 1 : 0
      m.geometry = models[type][level]
      m.castShadow = distance < d + 580
    }
  }
}
