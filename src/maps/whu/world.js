import { surface as standardSurface, sunVector } from '../../view/standard.js'
import * as T from 'three'
import { architecture } from './architecture.js'
import { clearOfEntrance } from './forecourts.js'
import { vegetation } from './grove.js'
import { X, Z, terrainHeight, gradeStreets } from './grade.js'
import { streetscape } from './streets.js'
import terrainURL from './heights.bin?url'
import dataURL from './campus.json?url'
import surfaceURL from './surface.webp'

export { dataURL }

function landscape(scene, data, ground, tex) {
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
export async function world(renderer) {
  const [source, grid, surface] = await Promise.all([
    fetch(dataURL).then((r) => r.json()),
    fetch(terrainURL)
      .then((r) => r.arrayBuffer())
      .then((b) => new Int16Array(b)),
    new T.TextureLoader().loadAsync(surfaceURL),
  ])
  const data = {
    ...source,
    trees: source.trees.filter(clearOfEntrance),
    treePits: source.treePits.filter(clearOfEntrance),
  }
  gradeStreets(grid, data.streets)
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
  streetscape(scene, data, ground)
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
    trees(camera, dist)
  }
  return { scene, data, ground, update }
}
