import { canopy, canopyTexture, surface as standardSurface, sunVector } from '../../view/standard.js'
import * as T from 'three'
import { architecture } from './architecture.js'
import { clearOfEntrance } from './forecourts.js'
import { generator, TAU } from './geometry'

export const clamp = T.MathUtils.clamp
export function terrainHeight(grid) {
  return (x, z) => {
    const u = clamp((x + 1500) / 4, 0, 799.99),
      v = clamp((z + 1100) / 4, 0, 799.99)
    const i = Math.floor(u) + Math.floor(v) * 801,
      fx = u % 1,
      fz = v % 1
    return (
      ((1 - fz) * ((1 - fx) * grid[i] + fx * grid[i + 1]) +
        fz * ((1 - fx) * grid[i + 801] + fx * grid[i + 802])) *
      0.01
    )
  }
}
function landscape(scene, data, ground, tex) {
  const axis = (from, to) => {
    const a = [from - 4000, from - 300]
    for (let x = from; x < to; ) {
      a.push(x)
      x += Math.abs(x) < 360 ? 4 : Math.abs(x) < 1200 ? 8 : 16
    }
    return [...a, to, to + 300, to + 4000]
  }
  const X = axis(-1500, 1700),
    Z = axis(-1100, 2100)
  const p = [],
    uv = [],
    c = [],
    indices = []
  for (let j = 0; j < Z.length; j++)
    for (let i = 0; i < X.length; i++) {
      const x = X[i],
        z = Z[j],
        n = j * X.length + i
      const far = x < -1500 || x > 1700 || z < -1100 || z > 2100
      p.push(x, far ? -5 : ground(x, z), z)
      uv.push((x + 1500) / 3200, 1 - (z + 1100) / 3200)
      if (far) c.push(0.65, 0.8, 0.68)
      else c.push(1, 1, 1)
      if (i * j > 0) indices.push(n - X.length - 1, n - 1, n, n, n - X.length, n - X.length - 1)
    }
  const mesh = new T.BufferGeometry()
  mesh.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  mesh.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  mesh.setAttribute('color', new T.Float32BufferAttribute(c, 3))
  mesh.setIndex(indices)
  mesh.computeVertexNormals()
  tex.anisotropy = 12
  tex.colorSpace = T.SRGBColorSpace
  const terrain = new T.Mesh(mesh, new T.MeshLambertMaterial({ map: tex, vertexColors: true }))
  terrain.material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec2 plan;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nplan=position.xz;',
      )
    shader.fragmentShader =
      'varying vec2 plan;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
   #include <color_fragment>
   vec2 edge=abs(plan-vec2(100.,500.));
   float fade=smoothstep(1310.,1600.,max(edge.x,edge.y));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.48,.65,.42),fade);
   // Small paving joints appear close to the ground without tiling the landscape.
   vec2 grid=plan*vec2(1.14,1.73);
   grid.x+=step(1.,mod(floor(grid.y),2.))*.5;
   vec2 g=abs(fract(grid)-.5);
   float lines=smoothstep(.471,.499,max(g.x,g.y));
   float amount=smoothstep(-.05,.012,diffuseColor.r-diffuseColor.g);
   float detail=1.-smoothstep(14.,95.,length(vViewPosition));
   float grain=fract(sin(dot(floor(plan*24.),vec2(45.32,19.17)))*451.869);
   diffuseColor.rgb*=1.+detail*((grain-.5)*.078-lines*.15*amount);
  `,
      )
  }
  terrain.userData.layer = 'ground'
  standardSurface(terrain.material, 'terrain')
  terrain.receiveShadow = true
  scene.add(terrain)
  // The actual Donghu shoreline, including the islands around its west basin.
  for (const rings of data.lake) {
    const [outline, ...holes] = rings.map((r) => r.map(([x, z]) => new T.Vector2(x, -z)))
    const shape = new T.Shape(outline)
    shape.holes = holes.map((h) => new T.Path(h))
    const mat = new T.MeshBasicMaterial({ color: '#66bdce', side: T.DoubleSide })
    mat.onBeforeCompile = (s) => {
      s.vertexShader =
        'varying vec2 lakePos;\n' +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nlakePos=position.xy;',
        )
      s.fragmentShader =
        'varying vec2 lakePos;\n' +
        s.fragmentShader.replace(
          '#include <color_fragment>',
          `
    float s=sin(lakePos.x*.64+sin(lakePos.y*2.))*.33+sin(lakePos.y*2.8+lakePos.x*.29)*.5;
    diffuseColor.rgb+=vec3(.042,.061,.064)*(s+smoothstep(.71,.83,s));
    diffuseColor.rgb*=.945+.055*sin(lakePos.y*.018+lakePos.x*.004);
   `,
        )
    }
    const lake = new T.Mesh(new T.ShapeGeometry(shape), mat)
    lake.rotation.x = -Math.PI / 2
    lake.position.y = 0.32
    scene.add(lake)
  }
}
function vegetation(scene, data, ground) {
  const rand = generator(9651),
    patches = new Map(),
    dummy = new T.Object3D()
  function distant(pine) {
    const g = pine
      ? new T.ConeGeometry(1, 2.6, 5).translate(0, 2, 0)
      : new T.IcosahedronGeometry(1, 0).translate(0, 1.95, 0)
    const color = new Float32Array(g.attributes.position.count * 3).fill(0.72)
    g.setAttribute('color', new T.BufferAttribute(color, 3))
    return g
  }
  const high = [canopy(false), canopy(false), canopy(true)]
  const low = [distant(false), distant(true), distant(false)]
  const distantMat = new T.MeshLambertMaterial({ vertexColors: true })
  const leaves = new T.MeshLambertMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    map: canopyTexture(),
    alphaTest: 0.43,
    alphaToCoverage: true,
  })
  leaves.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 leaf;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nleaf=position;')
    shader.fragmentShader =
      'varying vec3 leaf;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
   #include <color_fragment>
   vec3 p=leaf*27.;
   float noise=sin(p.x+sin(p.z*2.1))*cos(p.y*.9+p.z*.8);
   float speck=sin(p.x*3.7+p.z*2.)*cos(p.y*4.+p.z);
   float clarity=1.-smoothstep(110.,440.,length(vViewPosition));
   diffuseColor.rgb*=1.+(.086*noise+.117*speck)*clarity;
  `,
      )
  }
  const palettes = [
    ['#659a4a', '#7ca744', '#548941', '#9fb948', '#77a54b', '#568e54'],
    ['#498757', '#397856', '#5d9456', '#62954d', '#417c50'],
    ['#347052', '#3d7a53', '#397558', '#538b50'],
    ['#ffaeca', '#ffd6db', '#ffc1d1', '#ffe4e7', '#ffbdd0', '#ffd5e5'],
  ]
  for (const [x, z, r, k] of data.trees) {
    let key = Math.floor(x / 200) + '_' + Math.floor(z / 200) + '_' + (k === 3 ? 2 : Number(k === 2))
    if (!patches.has(key)) patches.set(key, [])
    patches.get(key).push([x, z, r, k])
  }
  const batches = []
  for (const points of patches.values()) {
    const pine = points[0][3] === 3 ? 2 : Number(points[0][3] === 2)
    const instances = new T.InstancedMesh(high[pine], leaves, points.length)
    for (let i = 0; i < points.length; i++) {
      const [x, z, r, k] = points[i]
      dummy.position.set(x, ground(x, z) - 0.16, z)
      dummy.scale.set(r, r * (k === 3 ? 0.81 : 0.85 + rand() * 0.41), r * (0.8 + rand() * 0.29))
      dummy.rotation.y = rand() * TAU
      dummy.updateMatrix()
      instances.setMatrixAt(i, dummy.matrix)
      const c = new T.Color(palettes[k][Math.floor(rand() * palettes[k].length)])
      instances.setColorAt(i, c.multiplyScalar(0.93 + rand() * 0.24))
    }
    instances.userData.layer = 'trees'
    instances.computeBoundingSphere()
    instances.receiveShadow = true
    scene.add(instances)
    batches.push({ instances, pine })
  }
  return (camera, target, d) => {
    for (const { instances: m, pine } of batches) {
      const center = m.boundingSphere.center
      const distance = center.distanceTo(camera.position)
      m.visible = scene.userData.showTrees !== false && distance < Math.max(1650, d + 920)
      const near = distance < Math.min(820, d + 270) && center.distanceTo(target) < (d > 800 ? 305 : 495)
      m.geometry = (near ? high : low)[pine]
      m.material = near ? leaves : distantMat
      m.castShadow = near || distance < d + 580
    }
  }
}
import terrainURL from './heights.bin?url'
import dataURL from './campus.json?url'
import surfaceURL from './surface.webp'
export { dataURL }
export async function world(renderer) {
  const [source, grid, surface] = await Promise.all([
    fetch(dataURL).then((r) => r.json()),
    fetch(terrainURL)
      .then((r) => r.arrayBuffer())
      .then((b) => new Int16Array(b)),
    new T.TextureLoader().loadAsync(surfaceURL),
  ])
  const data = { ...source, trees: source.trees.filter(clearOfEntrance) }
  const ground = terrainHeight(grid)
  const scene = new T.Scene()

  scene.add(new T.HemisphereLight(0xfffefa, 0xc8d4eb, 1.66))
  const sun = new T.DirectionalLight(0xfff4dc, 2.6)
  sun.castShadow = true
  scene.add(sun, sun.target)
  const small = innerWidth < 720
  sun.shadow.mapSize.setScalar(small ? 1536 : 2560)
  sun.shadow.bias = -0.00015
  sun.shadow.normalBias = 0.21
  landscape(scene, data, ground, surface)
  architecture(scene, data, ground)
  const trees = vegetation(scene, data, ground)
  let shadowSize = 0
  let direction = sunVector.clone()
  function update(time, camera) {
    const target = camera.position,
      dist = Math.max(10, target.y - ground(target.x, target.z))
    const size = dist < 85 ? 125 : dist < 220 ? 230 : dist < 550 ? 435 : dist < 1000 ? 735 : 1500
    if (size !== shadowSize || sun.target.position.distanceTo(target) > size * 0.22) {
      sun.target.position.copy(target)
      sun.position.copy(target).addScaledVector(direction, size * 2)
      Object.assign(sun.shadow.camera, {
        left: -size,
        right: size,
        bottom: -size,
        top: size,
        near: 1,
        far: size * 5,
      })
      sun.shadow.camera.updateProjectionMatrix()
      shadowSize = size
      renderer.shadowMap.needsUpdate = true
    }
    trees(camera, target, dist)
  }
  return { scene, data, ground, update }
}
