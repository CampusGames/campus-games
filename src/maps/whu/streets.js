import * as T from 'three'
import { cell, X, Z } from './grade.js'

// Split a convex face at a terrain edge, carrying local paving coordinates
// through the split. Both halves share exactly the same intersection.
function split(poly, distance) {
  const lo = [],
    hi = []
  let q = poly.at(-1),
    b = distance(q)
  for (const p of poly) {
    const a = distance(p)
    if (a * b < 0) {
      const t = a / (a - b)
      const v = p.map((value, j) => value + (q[j] - value) * t)
      lo.push(v)
      hi.push(v)
    }
    if (a <= 0) lo.push(p)
    if (a >= 0) hi.push(p)
    q = p
    b = a
  }
  return [lo, hi]
}

function partition(poly, axis, k, emit) {
  let i = cell(axis, Math.min(...poly.map((p) => p[k])))
  const end = cell(axis, Math.max(...poly.map((p) => p[k])))
  while (i < end) {
    const [left, right] = split(poly, (p) => p[k] - axis[i + 1])
    if (left.length >= 3) emit(left, i)
    if (right.length < 3) return
    poly = right
    i++
  }
  emit(poly, i)
}

export function drape(poly, emit) {
  partition(poly, X, 0, (strip, i) => {
    partition(strip, Z, 1, (patch, j) => {
      const dx = X[i + 1] - X[i],
        dz = Z[j + 1] - Z[j]
      for (const half of split(patch, ([x, z]) => (x - X[i]) * dz - (z - Z[j]) * dx))
        if (half.length >= 3) emit(half)
    })
  })
}

// One mitered cross section per OSM node. Limit acute joins at switchbacks.
function sections(line, half) {
  let along = 0
  const tangents = line.slice(1).map(([x, z], i) => {
    const dx = x - line[i][0],
      dz = z - line[i][1],
      length = Math.hypot(dx, dz)
    return [dx / length, dz / length, length]
  })
  return line.map(([x, z], i) => {
    const [a, b] = tangents[i - 1] || tangents[0],
      [c, d] = tangents[i] || tangents.at(-1)
    if (i) along += tangents[i - 1][2]
    const f = 1 / Math.max(0.5, 1 + a * c + b * d)
    return [-half, half].map((u) => [x - u * (b + d) * f, z + u * (a + c) * f, u, along])
  })
}

const style = {
  walk: 1,
  steps: 2,
  service: 3,
  road: 4,
  divided: 5,
  oneway: 6,
  blossom: 7,
  crossing: 8,
  junction: 9,
  arrow: 10,
  pit: 11,
}
function pavement() {
  const material = new T.MeshLambertMaterial({ side: T.DoubleSide })
  material.onBeforeCompile = (s) => {
    s.vertexShader =
      'attribute vec4 paving; varying vec4 vStreet;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvStreet=paving;')
    s.fragmentShader =
      `
      varying vec4 vStreet;
      float aggregate(vec2 p){
        vec3 h=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
        h+=dot(h,h.yzx+33.33);
        return fract((h.x+h.y)*h.z)-.5;
      }
      float stripe(float dist,float radius,float aa){
        return 1.-smoothstep(radius-aa,radius+aa,abs(dist));
      }
    ` +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      float u=vStreet.x, v=vStreet.y, edge=vStreet.z-abs(u), kind=vStreet.w;
      float aa=clamp(fwidth(u)*.62,.006,.5), av=clamp(fwidth(v)*.58,.007,.65);
      vec2 p=vStreet.xy;
      float nearDetail=1.-smoothstep(18.,90.,length(vViewPosition));
      float noise=aggregate(floor(p*58.))*.34+aggregate(floor(p*17.))*.12;
      float mottling=sin(u*4.1+sin(v*.34))*cos(v*1.1+sin(u*.78))*.032;
      vec3 paint=vec3(.91,.88,.77);
      vec3 asphalt=vec3(.148,.158,.167)*(1.+noise*nearDetail+mottling);
      vec3 col=asphalt;
      if(kind<2.5 || abs(kind-7.)<.5){
        vec2 size=kind>6.5 ? vec2(.91,.58) : vec2(.6,.38);
        vec2 tile=p/size;
        tile.x+=.5*mod(floor(tile.y),2.);
        vec2 joint=abs(fract(tile+.5)-.5)*size;
        float seams=max(stripe(joint.x,.008,aa),stripe(joint.y,.008,av));
        if(kind>1.5 && kind<2.5)seams=stripe(joint.y,.038,av);
        col=kind>6.5?vec3(.42,.395,.357):vec3(.51,.474,.423);
        col*=1.+nearDetail*(noise*.61+.12*aggregate(floor(tile+.5))-seams*.31);
        if(edge<.18)col*=.68;
      }else if(kind<6.5){
        col*=1.-.17*stripe(edge,.23,aa)-.06*stripe(abs(u)-1.18,.36,aa);
        if(kind>=3.5){
          float border=stripe(edge-.28,.072,aa);
          col=mix(col,paint,border);
          if(kind<5.5){
            float broken=stripe(mod(v+3.,6.)-3.,1.45,av);
            col=mix(col,kind<4.5?vec3(.96,.61,.12):paint,broken*stripe(u,.081,aa));
          }
        }
      }else if(kind<8.5){
        float zebra=stripe(mod(u+.45,.90)-.45,.228,aa)*stripe(v-1.97,1.53,av);
        col=mix(col,paint*(1.+noise*.42*nearDetail),zebra);
      }
      if(kind>9.5 && kind<10.5){
        float span=v<2.16?.106:(3.5-v)*.393;
        if(abs(u)>span)discard;
        col=paint*(1.+noise*.37*nearDetail);
      }
      if(kind>10.5){
        float radius=length(vec2(u,v-.63));
        float slots=stripe(mod(radius,.092)-.046,.019,aa);
        col=mix(vec3(.045,.051,.04),vec3(.115,.121,.107),slots);
        if(radius<.31)col=vec3(.056,.036,.021);
        if(radius>.582)col=vec3(.21,.215,.19);
      }
      diffuseColor.rgb=col;
    `,
      )
  }
  return material
}

export function streetscape(scene, data, ground) {
  verge(scene, data.curbs, ground, false)
  verge(scene, data.hedges, ground, true)
  const tiles = new Map(),
    material = pavement()
  function face(poly, kind, half, lift) {
    drape(poly, (points) => {
      const [x, z] = points[0],
        key = Math.floor(x / 380) * 100 + Math.floor(z / 380)
      if (!tiles.has(key)) tiles.set(key, { pos: [], meta: [], idx: [] })
      const { pos, meta, idx } = tiles.get(key),
        n = pos.length / 3
      for (const [u, v, s, t] of points) {
        pos.push(u, ground(u, v) + lift, v)
        meta.push(s, t, half, style[kind])
      }
      for (let j = 2; j < points.length; j++) idx.push(n, n + j - 1, n + j)
    })
  }
  function ribbon(path, kind, width, lift) {
    const ends = sections(path, width / 2)
    for (let i = 1; i < ends.length; i++) {
      const [a, b] = ends[i - 1],
        [c, d] = ends[i]
      face([a, c, d, b], kind, width / 2, lift)
    }
  }
  const nodes = new Map()
  for (const [, name, kind, width, line] of data.streets) {
    const path = line.filter(([x, z], i) => !i || x !== line[i - 1][0] || z !== line[i - 1][1])
    if (path.length < 2) continue
    const walk = kind === 'walk' || kind === 'steps'
    if (!walk && kind !== 'service') {
      ribbon(path, 'walk', width + (name ? 3.6 : 2.5), 0.016)
      if (kind !== 'blossom')
        path.forEach(([x, z], i) => {
          const key = x + ',' + z
          const node = nodes.get(key) || { x, z, degree: 0, width }
          node.degree += i === 0 || i === path.length - 1 ? 1 : 2
          node.width = Math.max(width, node.width)
          nodes.set(key, node)
        })
    }
    ribbon(path, kind, width, walk ? 0.012 : kind === 'service' ? 0.026 : 0.042)
  }
  // End the paint where traffic streams merge. Crossing bars straddle the
  // carriageway, centred on actual highway=crossing nodes.
  for (const { x, z, degree, width } of nodes.values()) {
    if (degree < 3) continue
    const r = width * 0.5
    face(
      Array.from({ length: 12 }, (_, j) => [
        x + r * Math.cos((j * Math.PI) / 6),
        z + r * Math.sin((j * Math.PI) / 6),
        0,
        0,
      ]),
      'junction',
      r,
      0.056,
    )
  }
  for (const [x, z, a, w] of data.crossings) {
    const dx = 1.97 * Math.cos(a),
      dz = 1.97 * Math.sin(a)
    ribbon(
      [
        [x - dx, z - dz],
        [x + dx, z + dz],
      ],
      'crossing',
      w - 0.77,
      0.069,
    )
  }
  // On the divided stretch, arrows face the direction of the OSM way.
  for (const [x, z, a, w, id] of data.crossings) {
    if (id !== 123838955 && id !== 1383203263) continue
    const c = Math.cos(a),
      s = Math.sin(a)
    for (const offset of [-w / 4, w / 4]) {
      const mark = (d) => [x - d * c - offset * s, z - d * s + offset * c]
      ribbon([mark(10), mark(6.5)], 'arrow', 1.18, 0.064)
    }
  }
  for (const [x, z] of data.treePits)
    ribbon(
      [
        [x, z - 0.63],
        [x, z + 0.63],
      ],
      'pit',
      1.26,
      0.035,
    )
  for (const { pos, meta, idx } of tiles.values()) {
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geometry.setAttribute('paving', new T.Float32BufferAttribute(meta, 4))
    geometry.setIndex(idx)
    geometry.computeVertexNormals()
    const mesh = new T.Mesh(geometry, material)
    mesh.userData.layer = 'ground'
    mesh.receiveShadow = true
    scene.add(mesh)
  }
}

// Raised granite edging and low planting beds. The outlines already have
// gaps for stairs, crossings and driveways, including at T junctions.
function verge(scene, paths, ground, hedge) {
  const pos = [],
    colors = [],
    idx = []
  const top = new T.Color(hedge ? '#779745' : '#c5bfb1'),
    side = new T.Color(hedge ? '#415f32' : '#8e897c')
  for (const path of paths) {
    const points = [path[0]]
    for (const [x, z] of path.slice(1)) {
      const [u, v] = points.at(-1)
      const count = Math.ceil(Math.hypot(x - u, z - v) / (hedge ? 0.74 : 2.3))
      for (let i = 1; i <= count; i++)
        points.push([u + ((x - u) * i) / count, v + ((z - v) * i) / count])
    }
    if (points.length < 2) continue
    const rings = sections(points, hedge ? 0.48 : 0.115)
    for (let i = 0; i < rings.length; i++) {
      const [a, b] = rings[i],
        n = pos.length / 3
      const wobble = hedge ? Math.sin(i * 12.73 + a[0]) * Math.cos(i * 7.53 + a[1]) : 0
      const h = hedge ? 0.72 + wobble * 0.1 : 0.18
      for (const [x, z] of [a, b]) {
        const y = ground(x, z)
        pos.push(x, y - 0.18, z, x, y + h, z, x, y + h, z)
        colors.push(
          ...side.toArray(),
          ...side.toArray(),
          ...top
            .clone()
            .multiplyScalar(1 + wobble * 0.17)
            .toArray(),
        )
      }
      if (!i || i === rings.length - 1) {
        idx.push(n, n + 1, n + 4, n + 4, n + 3, n)
      }
      if (!i) continue
      for (const [l, r] of [
        [0, 1],
        [2, 5],
        [4, 3],
      ]) {
        idx.push(n + l - 6, n + l, n + r, n + r, n + r - 6, n + l - 6)
      }
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geometry.setIndex(idx)
  geometry.computeVertexNormals()
  const material = new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true })
  if (hedge)
    material.onBeforeCompile = (s) => {
      s.vertexShader =
        'varying vec3 hedgePos;\n' +
        s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nhedgePos=position;')
      s.fragmentShader =
        'varying vec3 hedgePos;\n' +
        s.fragmentShader.replace(
          '#include <color_fragment>',
          `
      #include <color_fragment>
      vec3 p=hedgePos*41.;
      vec3 q=fract(floor(p)*vec3(.103,.115,.137));
      q+=dot(q,q.yzx+31.);
      float tone=fract((q.x+q.y)*q.z)*1.8-.9+.36*sin(p.x*.61+p.z*.6)*cos(p.y*.47);
      diffuseColor.rgb*=1.+tone*.38*(1.-smoothstep(10.,40.,length(vViewPosition)));
    `,
        )
    }
  const mesh = new T.Mesh(geometry, material)
  mesh.userData.layer = hedge ? 'trees' : 'ground'
  mesh.receiveShadow = true
  mesh.castShadow = hedge
  scene.add(mesh)
}

// Shafts and cantilevered lanterns are part of the static architecture batch.
export function streetLights(b, data, ground) {
  const pole = '#535d59',
    steel = '#919894'
  const signs = new Set()
  for (const [x, z, a, name] of data.lamps) {
    const blossom = name === '樱花大道'
    const y = ground(x, z)
    const h = blossom ? 3.65 : 6.5
    b.at(x, y, z, a)
    b.drum(0, -0.14, 0, 0.21, 0.16, 0.46, 7, pole)
    b.drum(0, 0.32, 0, 0.114, 0.067, h - 0.32, 7, pole)
    b.drum(0, 0.36, 0, 0.163, 0.12, 0.17, 7, steel)
    if (blossom) {
      b.drum(0, h, 0, 0.21, 0.37, 0.57, 6, '#fff2ce')
      b.drum(0, h + 0.57, 0, 0.45, 0.04, 0.23, 6, pole)
      b.drum(0, h + 0.78, 0, 0.04, 0.05, 0.13, 6, steel)
    } else {
      b.bar([0, h - 0.05, 0], [0, h + 0.63, -0.48], 0.056, pole)
      b.bar([0, h + 0.63, -0.48], [0, h + 0.91, -1.68], 0.055, pole)
      b.box(0, h + 0.82, -1.68, 0.34, 0.135, 0.92, steel)
      b.box(0, h + 0.8, -1.68, 0.29, 0.045, 0.81, '#fff6de')
    }
    if (signs.has(name)) continue
    signs.add(name)
    b.at(x, y, z, a - Math.PI / 2)
    b.box(-0.63, 2.45, 0, 1.88, 0.56, 0.12, '#ecece4')
    b.sign(-0.63, 2.49, 0.064, 1.8, 0.48, name, '#f8faf3', '#246385')
  }
}
