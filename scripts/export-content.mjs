import { workSource } from './sources.mjs'
import { mkdirSync, renameSync, writeFileSync, existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { engine, sourcePath, copyFiles, files, json } from './content-lib.mjs'

// A new checkout is initialized separately. Never update or overwrite an author's files here.
async function create(kind, id, target) {
  if (!target) throw Error('用法 npm run content:export -- map whu <新目录>，模板使用 template 代替 whu')
  const template = id === 'template'
  if (!['map', 'mode'].includes(kind)) throw Error('类型应为 map 或 mode')
  if (!template && !existsSync(join(engine, sourcePath(kind, id), kind + '.json'))) {
    const { sync } = await import('./sync-content.mjs')
    sync()
  }
  const src = template ? join(engine, 'templates', kind) : workSource(kind, id, engine)
  const manifest = json(join(src, kind + '.json'))
  if (template) id = manifest.id
  const relative = sourcePath(kind, id)
  if (manifest.id !== id) throw Error('作品标识不匹配')
  const paths = files(src).filter((file) => !(kind === 'map' && id === 'zgca' && file === 'adapter.js'))
  const root = resolve(target)
  mkdirSync(root)
  const put = (name, data) => writeFileSync(join(root, name), data)
  copyFiles(src, join(root, relative), paths)
  if (template && kind === 'map') {
    manifest.$schema = '../../../docs/map.schema.json'
    put(join(relative, 'map.json'), JSON.stringify(manifest, null, 2) + '\n')
  }
  for (const f of ['LICENSE', ...(kind === 'map' ? ['docs/map.schema.json'] : [])]) {
    copyFiles(engine, root, [f])
  }
  const test = 'tests/' + id + '.test.js'
  if (!template && existsSync(join(engine, test))) copyFiles(engine, root, [test])
  copyFiles(join(engine, 'templates/creator'), root)
  mkdirSync(join(root, '.github'))
  renameSync(join(root, 'workflows'), join(root, '.github/workflows'))
  renameSync(join(root, 'pull_request_template.md'), join(root, '.github/pull_request_template.md'))
  put(
    'package.json',
    JSON.stringify(
      {
        name: 'campus-' + kind + '-' + id,
        private: true,
        type: 'module',
        version: '1.0.0',
        campusGames: { kind, id, apiVersion: 1 },
        engines: { node: '>=22.13' },
        scripts: {
          start: 'node creator.mjs dev',
          build: 'node creator.mjs build',
          test: 'node creator.mjs test',
          'rename:work': 'node creator.mjs rename',
        },
      },
      null,
      2,
    ) + '\n',
  )
  put('.gitignore', '.DS_Store\nnode_modules/\ndist-content/\nengine/\n.env*\n**/local/\n*.log\n')
  put(
    'README.md',
    '# ' +
      manifest.name +
      (template ? ' · 创作模板' : '') +
      '\n\n' +
      'Campus Games ' +
      (kind === 'map' ? '地图' : '玩法') +
      '，接口 v1。编辑 `' +
      relative +
      '/`，入口为 `' +
      kind +
      '.json`。\n\n' +
      (template
        ? '从模板新建后，运行 `npm run rename:work -- my-project` 修改短标识，再编辑作品名称、作者和许可。\n\n'
        : '') +
      '## 本地开发\n\n使用 Node.js 22.13 或更新版本。在支持作品接口 v1 的平台源码中执行一次 `npm ci`，通过环境变量 `CAMPUS_GAMES_ROOT` 指向该平台目录，也可将平台放在本仓库下的 `engine/`。\n\n' +
      '- `npm test` 校验作品，运行本仓库的测试并检查网页打包。\n- `npm start` 本地预览当前快照，更改源文件后重新启动。\n- `npm run build` 输出 `dist-content/`，含网页和可断网运行的 `campus-games.html`。\n\n' +
      '作品只包含自身源码。构建时平台在临时目录挂载作品，保留对平台公共模块的相对引用。单独试玩玩法时使用银杏书院。请勿把本机覆盖包提交到仓库。\n\n' +
      '发布流程见 [发布说明](PUBLISH.md)。代码的 MIT 许可不覆盖第三方素材。请阅读 [来源和适用范围](' +
      relative +
      '/CREDITS.md)。\n',
  )
  console.log('已创建', root)
}
try {
  await create(...process.argv.slice(2))
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
