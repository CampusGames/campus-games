import { existsSync, readFileSync, writeFileSync, renameSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const [action, id] = process.argv.slice(2)
if (action === 'rename') {
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
  const meta = pkg.campusGames
  if (!/^[a-z][a-z0-9-]{0,47}$/.test(id || '') || ['explore', 'lobby', 'royale', 'play'].includes(id))
    throw Error('请输入新的小写短标识')
  const base = 'src/' + meta.kind + 's/'
  const target = base + id
  if (existsSync(target)) throw Error('该目录已存在')
  const manifest = JSON.parse(readFileSync(base + meta.id + '/' + meta.kind + '.json', 'utf8'))
  const readme = readFileSync('README.md', 'utf8').replaceAll(base + meta.id + '/', target + '/')
  renameSync(base + meta.id, target)
  meta.id = manifest.id = id
  pkg.name = 'campus-' + meta.kind + '-' + id
  writeFileSync(target + '/' + meta.kind + '.json', JSON.stringify(manifest, null, 2) + '\n')
  writeFileSync('package.json', JSON.stringify(pkg, null, 2) + '\n')
  writeFileSync('README.md', readme)
} else {
  const root =
    process.env.CAMPUS_GAMES_ROOT ||
    ['engine', '../campus-games', '../../campus-games'].find((path) =>
      existsSync(resolve(path, 'scripts/compose.mjs')),
    )
  if (!root) throw Error('请设置 CAMPUS_GAMES_ROOT 指向含 scripts/compose.mjs 的平台目录')
  const { compose } = await import(pathToFileURL(resolve(root, 'scripts/compose.mjs')))
  await compose(action, [process.cwd()])
}
