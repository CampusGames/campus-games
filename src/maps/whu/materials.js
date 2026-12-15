// Each painted bay is one storey. Repeating several bays together lets shutters,
// brick courses and interior blinds vary without a mesh for every window.
export const finish = Object.freeze({
  stone: 1,
  classroom: 2,
  tile: 3,
  redwood: 4,
  residence: 5,
  curtain: 6,
  aluminium: 7,
  limestone: 8,
  screen: 9,
  brick: 10,
})

function facade(type, texture, random) {
  const rand = random(1893 + type)
  const dorm = type === finish.residence
  const historic = type === finish.stone || type === finish.redwood
  const red = type === finish.redwood
  const curtain = type === finish.curtain
  const screen = type === finish.screen
  const brick = type === finish.brick
  const map = texture(
    1024,
    (ctx, w, h) => {
      function rect(x, y, w, h, color) {
        ctx.fillStyle = color
        ctx.fillRect(x, y, w, h)
      }
      function gradient(x, y, w, h, colors, vertical = true) {
        const g = ctx.createLinearGradient(x, y, vertical ? x : x + w, vertical ? y + h : y)
        colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c))
        rect(x, y, w, h, g)
      }
      rect(0, 0, w, h, brick ? '#ecd4ba' : '#d1cbbf')
      const bw = brick || red ? 22 : historic ? 64 : 128
      const bh = brick || red ? 8 : historic ? 32 : 64
      for (let y = 0; y < h; y += bh) {
        const shift = (y / bh) % 2 ? bw / 2 : 0
        for (let x = -shift; x < w; x += bw) {
          const shade = Math.floor(rand() * (brick || red ? 41 : 15))
          rect(
            x,
            y,
            bw - 1.2,
            bh - 1.2,
            brick
              ? 'rgb(' + (180 + shade) + ',' + (105 + shade) + ',' + (80 + shade) + ')'
              : 'rgb(' + (252 - shade) + ',' + (250 - shade) + ',' + (245 - shade) + ')',
          )
          rect(x, y + bh - 2, bw, 1, '#6b503018')
        }
      }
      for (let row = 0; row < 3; row++)
        for (let col = 0; col < 4; col++) {
          ctx.save()
          ctx.translate(col * 256, row * 256)
          const x = curtain ? 0 : screen ? 18 : dorm ? 23 : red ? 61 : historic ? 51 : 22
          const y = curtain ? 0 : screen ? 10 : dorm ? 24 : 37
          const width = 256 - x * 2,
            height = curtain ? 256 : screen ? 233 : dorm ? 204 : historic ? 163 : 148
          const frame = red ? '#683733' : historic ? '#453e38' : curtain ? '#3a4649' : '#adb3b1'
          if (!curtain) {
            gradient(0, 0, 256, 28, ['#2c211960', '#50403700'])
            if (historic) {
              rect(x - 13, y - 10, width + 26, height + 19, '#bcb8ad')
              rect(x - 12, y - 9, width + 24, height + 16, '#f9f4e9')
              rect(x - 10, y - 6, width + 20, height + 11, '#eee6d9')
              rect(x - 4, y - 1, width + 8, height + 3, '#b3a799')
            }
            gradient(x - 8, y + height + 6, width + 22, 18, ['#362c2580', '#49372800'])
            rect(x - 9, y + height, width + 18, 8, '#fafaf6')
            rect(x - 9, y + height + 6, width + 18, 3, '#b5aca1')
          }
          rect(x, y, width, height, frame)
          const n = red ? 2 : historic || curtain || screen ? 3 : 4
          const pane = (width - 6) / n
          for (let i = 0; i < n; i++) {
            const u = x + 5 + i * pane,
              v = y + 5,
              a = pane - 4,
              b = height - 10
            const dark = rand() < 0.4
            gradient(
              u,
              v,
              a,
              b,
              dark
                ? ['#233441', '#394d5a', '#182e36', '#263635']
                : ['#435866', '#678394', '#384f57', '#26393e'],
            )
            rect(u + 1, v + 2, 2, b - 3, '#c4e3f04a')
            rect(u, v, a, 5, '#16191e55')
            if (!curtain && rand() < 0.56) {
              const drop = Math.round((0.14 + rand() * 0.77) * b)
              rect(u, v, a, drop, rand() < 0.4 ? '#c9b6979c' : '#c8d2cb99')
              for (let l = 0; l < drop; l += 4) rect(u, v + l, a, 1, '#11232534')
              rect(u, v + drop, a, 3, '#171c22a0')
            }
            if (!curtain && rand() < 0.42) {
              gradient(
                u,
                v + 36,
                a * 0.48,
                b - 36,
                ['#dbc9ac55', '#dbe7e18a', '#cebfb74a', '#dbe1e675'],
                false,
              )
            }
            if (historic) {
              rect(u + a / 2 - 1, v, 2, b, frame)
              for (let j = 1; j < 5; j++) rect(u, v + (j * b) / 5 - 1, a, 2.4, frame)
            }
          }
          rect(x, y + height * 0.27, width, 5, frame)
          if (curtain || screen) rect(x, y + height * 0.86, width, 5, frame)
          if (screen) {
            for (let i = 0; i < 6; i++) rect(x + (width * (i + 0.5)) / 6, y, 3, height, '#c6ccca')
            for (let i = 0; i < 5; i++) rect(x, y + (height * (i + 0.5)) / 5, width, 3, '#c6ccca')
          }
          gradient(x, y, width, 26, ['#0d1625a6', '#1e1b2200'])
          gradient(x, y, 17, height, ['#14161982', '#12191a00'], false)
          if (dorm) {
            rect(0, 229, 256, 10, '#f4efe1')
            rect(0, 239, 256, 16, '#b8afa0')
            rect(20, 135, 216, 96, '#15191b41')
            for (let i = 25; i < 236; i += 12) rect(i, 142, 3, 87, '#657374')
            rect(22, 142, 212, 6, '#42565c')
            rect(22, 141, 212, 2, '#eef0e9')
            if (rand() < 0.82) {
              rect(174, 190, 68, 48, '#12212955')
              rect(173, 181, 64, 43, '#f7f5ec')
              for (let i = 0; i < 12; i++) rect(178, 186 + i * 3, 39, 1.7, '#697171')
              rect(221, 188, 12, 4, '#9cabac')
            }
            gradient(0, 0, 23, 256, ['#fff', '#decec0', '#77695d'], false)
            gradient(233, 0, 23, 256, ['#9d8d7f', '#fff', '#f6f1ee'], false)
          } else if (!curtain && !screen) {
            rect(0, 243, 256, 5, '#7565544a')
            rect(0, 248, 256, 8, '#fffbf5')
          }
          ctx.restore()
        }
    },
    768,
  )
  map.repeat.set(1 / 4, 1 / 3)
  return map
}

function panels(metal, texture, random) {
  const rand = random(881)
  return texture(512, (ctx) => {
    ctx.fillStyle = metal ? '#898d8d' : '#b7afa2'
    ctx.fillRect(0, 0, 512, 512)
    for (let y = 0; y < 512; y += 64)
      for (let x = 0; x < 512; x += metal ? 64 : 128) {
        const width = metal ? 64 : 128
        const v = Math.floor(255 - rand() * (metal ? 30 : 16))
        ctx.fillStyle = 'rgb(' + v + ',' + v + ',' + (metal ? v : v - 3) + ')'
        ctx.fillRect(x, y, width - 1.2, 63)
        ctx.fillStyle = '#fff9'
        ctx.fillRect(x, y, width, 1)
        ctx.fillStyle = '#3b36290c'
        for (let i = 0; i < 22; i++) ctx.fillRect(x + rand() * width, y + rand() * 60, 1, rand() * 14)
      }
  })
}

export function finishes(texture, random, tiles) {
  const materials = [null]
  for (const type of Object.values(finish)) {
    if (type === finish.tile) materials[type] = tiles()
    else if (type === finish.aluminium || type === finish.limestone)
      materials[type] = panels(type === finish.aluminium, texture, random)
    else materials[type] = facade(type, texture, random)
  }
  return materials
}

// Glass is a cool part of the atlas. Sample its mask before applying the wall
// colour, so the reflections stay neutral even on the terracotta facades.
export function reflections(material) {
  const surface = material.onBeforeCompile
  material.customProgramCacheKey = () => 'whu-window-v1'
  material.onBeforeCompile = (shader, renderer) => {
    surface(shader, renderer)
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <map_fragment>',
        `
       #include <map_fragment>
       float pane=smoothstep(.009,.067,diffuseColor.b-diffuseColor.r);
       vec3 paneColor=diffuseColor.rgb;
      `,
      )
      .replace(
        '#include <opaque_fragment>',
        `
       vec3 reflectRay=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
       float sky=smoothstep(-.16,.43,reflectRay.y);
       float sheen=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
       vec3 env=mix(vec3(.027,.044,.039),vec3(.24,.39,.56),sky);
       outgoingLight=mix(outgoingLight, paneColor*.54+env*(.29+.54*sheen),pane);
       #include <opaque_fragment>
      `,
      )
  }
}
