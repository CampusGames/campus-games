import * as T from 'three'
import { generator } from '../core/grid.js'

// Shared daylight, palette and distance falloff for every campus.
export const daylight = {
  sun: 0xfff4e7,
  power: 3.09,
  sky: 0xd1e4ff,
  bounce: 0xdad1ce,
  ambient: 1.49,
  mist: 0xb0dafa,
}
export const sunVector = new T.Vector3(-0.85, 0.94, 0.74).normalize()

function sky() {
  const material = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    vertexShader: `varying vec3 dir;
 void main(){dir=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}`,
    fragmentShader: `varying vec3 dir;
 float rnd(vec2 p){vec3 v=fract(p.xyx*vec3(.137,.219,.317));v+=dot(v,v.yxz+23.7);return fract((v.x+v.z)*v.y);}
 float noise(vec2 p){vec2 k=floor(p),f=smoothstep(0.,1.,fract(p));return mix(mix(rnd(k),rnd(k+vec2(1.,0.)),f.x),mix(rnd(k+vec2(0.,1.)),rnd(k+1.),f.x),f.y);}
 void main(){
 vec3 ray=normalize(dir);
 float h=max(0.,ray.y),sun=max(dot(ray,normalize(vec3(-.85,.94,.74))),0.);
 vec3 col=mix(vec3(.51,.749,.97),vec3(.024,.109,.27),1.-exp(-4.*h));
 vec2 p=ray.xz*vec2(2.7,4.2)/(h+.09);
 float v=0.,amp=.54;
 for(int i=0;i<6;i++){v+=amp*noise(p);p=mat2(1.73,1.,-1.,1.73)*p+19.;amp*=.49;}
 col=mix(col,mix(vec3(.58,.68,.83),vec3(1.,.99,.96),smoothstep(.55,.8,v)),smoothstep(.53,.78,v)*smoothstep(.03,.23,h));
 col+=vec3(1.,.925,.8)*(.18*pow(sun,5.)+.6*pow(sun,85.)+1.7*pow(sun,1500.));
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`,
  })
  const dome = new T.Mesh(new T.SphereGeometry(820, 32, 20), material)
  dome.frustumCulled = false
  dome.renderOrder = -20
  dome.userData.layer = 'sky'
  return dome
}

// Use world-space grain so different model UV scales read as the same material.
export function surface(material, kind) {
  material.userData.surface = kind
  const previous = material.onBeforeCompile.bind(material)
  material.customProgramCacheKey = () => 'campus-games-v1-' + kind
  material.onBeforeCompile = (shader, r) => {
    previous(shader, r)
    shader.vertexShader =
      'varying vec3 ucsPoint;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
    #include <project_vertex>
    ucsPoint = (vec4(mvPosition.xyz,1.) * viewMatrix).xyz;
   `,
      )
    shader.fragmentShader =
      'varying vec3 ucsPoint;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
    #include <color_fragment>
    vec3 pos=ucsPoint+cameraPosition;
    float prox=1.-smoothstep(12.,90.,length(ucsPoint));
    vec3 cell=fract(floor(pos*67.)*vec3(.109,.118,.137));
    cell+=dot(cell,cell.zxy+31.);
    float ucsGrain=fract((cell.x+cell.y)*cell.z)-.5;
    diffuseColor.rgb*=1.+ucsGrain*prox*.133;
    ${
      kind === 'terrain'
        ? `
     float green=smoothstep(.0,.11,diffuseColor.g-diffuseColor.r);
     diffuseColor.rgb*=mix(vec3(.88,.9,.945),vec3(.68,.74,.81),green);
     diffuseColor.rgb+=ucsGrain*.065*green*prox;
    `
        : ''
    }
    ${
      kind === 'facade'
        ? `
     float glass=smoothstep(.03,.19,diffuseColor.b-diffuseColor.r+.05);
     float variation=fract(sin(dot(floor(pos/3.4),vec3(15.11,22.32,31.2)))*537.1);
     diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.958,.984,1.),vec3(.052,.107,.17)+vec3(.1,.115,.144)*variation,glass*.56);
    `
        : ''
    }
    ${kind === 'tiles' ? 'diffuseColor.rgb*=vec3(.8,.79,.84);' : ''}
   `,
      )
  }
  return material
}

export function standardize(terrain) {
  const { scene } = terrain
  // Some campuses bake their own sky and sun into the glass reflection probes.
  const native = terrain.nativeLighting === true
  const layers = { structure: [], trees: [], ground: [], other: [] }
  scene.traverse((o) => {
    if (!native && o.isHemisphereLight) {
      o.color.set(daylight.sky)
      o.groundColor.set(daylight.bounce)
      o.intensity = daylight.ambient
    }
    if (!native && o.isDirectionalLight) {
      o.color.set(daylight.sun)
      o.intensity = daylight.power
      const reach = o.position.distanceTo(o.target.position)
      o.position.copy(o.target.position).addScaledVector(sunVector, reach)
    }
    if (!o.isMesh || !o.visible) return
    if (o.material.isShaderMaterial && o.geometry.type === 'SphereGeometry') {
      if (!native) o.visible = false
      return
    }
    const k = o.userData.kind
    const layer =
      o.userData.layer ||
      (['leaf', 'shade'].includes(k)
        ? 'trees'
        : ['pave', 'road', 'lawn', 'paint', 'line'].includes(k)
          ? 'ground'
          : k === 'hill'
            ? 'other'
            : 'structure')
    o.userData.layer = layer
    ;(layers[layer] || layers.other).push(o)
  })
  terrain.layers = layers
  if (native) return terrain
  scene.add(sky())
  scene.fog = new T.FogExp2(daylight.mist, 0.0026)
  const update = terrain.update
  terrain.update = (time, camera) => {
    update?.(time, camera)
    scene.fog.color.set(daylight.mist)
    scene.fog.density =
      ((terrain.fogScale ?? 1) * 0.00325) / (1 + Math.max(0, camera.position.y - 38) * 0.006)
  }
  return terrain
}

// Broadleaf and cherry clusters share a cutout canopy with a solid trunk.
// Keep the trunk on an opaque texel to avoid separate draw calls.
export function canopyTexture() {
  const canvas = document.createElement('canvas')
  const size = (canvas.height = canvas.width = 256)
  const ctx = canvas.getContext('2d'),
    rnd = generator(274)
  for (let i = 0; i < 2600; i++) {
    const a = rnd() * Math.PI * 2,
      r = Math.pow(rnd(), 0.68) * 122
    const y = 128 + r * Math.sin(a)
    const c = Math.round(157 + rnd() * 80 + 18 * (1 - y / 128))
    ctx.fillStyle = 'rgb(' + [c, c, c] + ')'
    ctx.beginPath()
    ctx.ellipse(128 + r * Math.cos(a), y, 2 + rnd() * 6, 1 + rnd() * 3, rnd() * Math.PI, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = 'white'
  ctx.fillRect(124, 124, 8, 8)
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  return texture
}
export function canopy(cherry) {
  const geo = new T.BufferGeometry(),
    pos = [],
    uv = [],
    colors = [],
    normals = [],
    indices = []
  const rnd = generator(cherry ? 41 : 54)
  for (let i = 0; i < 42; i++) {
    const a = i * 2.39996,
      h = (i + 0.5) / 21 - 1,
      r = Math.sqrt(1 - h * h) * 0.76
    const x = r * Math.sin(a),
      y = 1.99 + h * 0.79,
      z = r * Math.cos(a)
    const b = a + (rnd() - 0.5) * 1.5
    const w = 0.38 + rnd() * 0.23
    const c = (0.66 + h * 0.27 + rnd() * 0.26) * (cherry ? 1.1 : 1.22)
    for (const [u, v] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      pos.push(
        x + u * w * Math.cos(b) + v * x * 0.26,
        y + v * w * 0.77,
        z - u * w * Math.sin(b) + v * z * 0.26,
      )
      uv.push((u + 1) / 2, (v + 1) / 2)
      colors.push(c, c, c)
      normals.push(x, 0.82 + h * 0.55, z)
    }
    const n = i * 4
    indices.push(n, n + 1, n + 2, n + 2, n + 3, n)
  }
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3,
      x = Math.sin(a),
      z = Math.cos(a),
      n = pos.length / 3
    for (const [r, y] of [
      [0.079, 0],
      [0.04, 1.91],
    ]) {
      pos.push(x * r, y, z * r)
      uv.push(0.5, 0.5)
      colors.push(0.27, 0.139, 0.074)
      normals.push(x, 0, z)
    }
    const k = i === 5 ? n - 10 : n + 2
    indices.push(n, k, k + 1, k + 1, n + 1, n)
  }
  for (const [key, data, n] of [
    ['position', pos, 3],
    ['color', colors, 3],
    ['normal', normals, 3],
    ['uv', uv, 2],
  ])
    geo.setAttribute(key, new T.Float32BufferAttribute(data, n))
  geo.setIndex(indices)
  return geo
}
