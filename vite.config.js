import Ajv from 'ajv'
import standalone from 'ajv/dist/standalone/index.js'
import { resolve } from 'node:path'
import { randomBytes } from 'node:crypto'
import { defineConfig } from 'vite'
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs'

async function localInbox(server) {
  const { createInbox } = await import('./server/inbox.mjs')
  const token = randomBytes(24).toString('hex')
  server.middlewares.use(createInbox({ token }))
  console.info('本机地图资料收件箱 /admin/　临时管理员密钥 ' + token)
}

function notices(local) {
  const dirs = ['public/licenses']
  for (const root of ['src/maps', 'src/modes']) {
    for (const item of readdirSync(root, { withFileTypes: true })) {
      if (!item.isDirectory()) continue
      const path = root + '/' + item.name
      dirs.push(path)
      for (const sub of local ? ['model', 'local'] : ['model']) {
        if (existsSync(path + '/' + sub)) dirs.push(path + '/' + sub)
      }
    }
  }
  return [
    'LICENSE',
    ...dirs.flatMap((dir) =>
      readdirSync(dir)
        .filter((name) => /\.(txt|md)$/.test(name))
        .map((name) => dir + '/' + name),
    ),
  ]
    .map((file) => readFileSync(file, 'utf8'))
    .join('\n\n')
    .replaceAll('--', '–')
}

export default defineConfig(({ mode, command }) => {
  const offline = mode === 'offline' || mode === 'portable'
  const local = mode === 'offline' || mode === 'localweb' || (command === 'serve' && mode !== 'public')
  return {
    base: './',
    resolve: { alias: { '#overlays': resolve(local ? 'src/overlays.js' : 'src/public.js') } },
    plugins: [
      {
        name: 'campus-games-local-inbox',
        configureServer: local ? localInbox : undefined,
        configurePreviewServer: mode === 'localweb' ? localInbox : undefined,
      },
      {
        name: 'campus-games-map-validator',
        resolveId(id) {
          if (id === 'virtual:map-validator') return '\0' + id
        },
        load(id) {
          if (id !== '\0virtual:map-validator') return
          const ajv = new Ajv({ code: { source: true, esm: true }, unicode: false, logger: false })
          return standalone(ajv, ajv.compile(JSON.parse(readFileSync('docs/map.schema.json', 'utf8'))))
        },
      },
      {
        name: 'campus-games-offline',
        transformIndexHtml(html) {
          const entry = offline ? '' : mode === 'localweb' ? '../campus-games.html' : 'campus-games.html'
          return html
            .replace('data-file-entry="campus-games.html"', () => 'data-file-entry="' + entry + '"')
            .replace('</head>', () => '<!--\n' + notices(local) + '\n-->\n</head>')
        },
        closeBundle() {
          if (!offline) return
          const dir = local ? 'dist-offline/' : 'dist-portable/'
          const read = (f) => readFileSync(dir + f.replace(/^\.\//, ''), 'utf8')
          const html = read('index.html')
            .replace(
              /<script [^>]*src="([^"]+)"[^>]*><\/script>/,
              (_, src) =>
                '<script type="module">' + read(src).replace(/<\/script/gi, '<\\/script') + '</script>',
            )
            .replace(
              /<link rel="stylesheet" [^>]*href="([^"]+)"[^>]*>/,
              (_, src) => '<style>' + read(src) + '</style>',
            )
          writeFileSync(local ? 'campus-games.html' : 'dist/campus-games.html', html)
        },
      },
    ],
    build: {
      outDir: offline
        ? local
          ? 'dist-offline'
          : 'dist-portable'
        : mode === 'localweb'
          ? 'dist-local'
          : 'dist',
      assetsInlineLimit: offline ? Infinity : 4096,
      chunkSizeWarningLimit: offline ? 21000 : 650,
      modulePreload: false,
      rollupOptions: {
        output: offline
          ? { inlineDynamicImports: true }
          : {
              manualChunks(id) {
                if (id.includes('/node_modules/three/build/')) return 'three'
              },
            },
      },
    },
  }
})
