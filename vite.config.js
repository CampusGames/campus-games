import Ajv from 'ajv'
import standalone from 'ajv/dist/standalone/index.js'
import { resolve, dirname, sep } from 'node:path'
import { sources, officialRoot } from './scripts/sources.mjs'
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
  for (const { src, local: overlay } of [...sources('map'), ...sources('mode')]) {
    dirs.push(src)
    if (existsSync(resolve(src, 'model'))) dirs.push(resolve(src, 'model'))
    if (local && existsSync(overlay)) dirs.push(overlay)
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
  const official = officialRoot()
  const installed = resolve(official || '.local/no-default-works', 'src')
  const offline = mode === 'offline' || mode === 'portable'
  const local = mode === 'offline' || mode === 'localweb' || (command === 'serve' && mode !== 'public')
  return {
    base: './',
    resolve: {
      alias: {
        '#installed': installed,
        '#overlays': resolve(local ? 'src/overlays.js' : 'src/public.js'),
      },
    },
    plugins: [
      {
        name: 'campus-games-content-imports',
        resolveId(specifier, importer) {
          if (!official || !importer || !specifier.startsWith('.')) return
          const target = resolve(dirname(importer), specifier)
          // The public v1 packages import platform modules relative to their original src/ path.
          if (target.startsWith(installed + sep)) {
            const rel = target.slice(installed.length + 1)
            if (['core', 'view', 'ui'].includes(rel.split(sep)[0])) return resolve('src', rel)
          }
          if (!local) return
          // Preserve the original local importer layout, including existing private overlays.
          if (target === resolve('src/maps/zgca/adapter.js')) return resolve('scripts/zgca-local.js')
          if (target === resolve('src/maps/zgca/index-rects.js'))
            return resolve(installed, 'maps/zgca/index-rects.js')
        },
      },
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
