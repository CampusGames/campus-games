import { createHash } from 'node:crypto'
import {
  existsSync,
  lstatSync,
  readdirSync,
  readFileSync,
  mkdirSync,
  writeFileSync,
  copyFileSync,
} from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { validId, checkGame } from '../src/core/games.js'

export const engine = fileURLToPath(new URL('../', import.meta.url))
export const json = (file) => JSON.parse(readFileSync(file, 'utf8'))

// Only a reviewed package's source directory is mounted. The private overlay is never part of a release.
export function files(root, dir = '') {
  if (lstatSync(join(root, dir)).isSymbolicLink()) throw Error('不支持符号链接 ' + dir)
  const names = readdirSync(join(root, dir)).sort()
  return names.flatMap((name) => {
    if (name.startsWith('.') || ['local', 'node_modules', '__pycache__'].includes(name)) return []
    const file = dir ? dir + '/' + name : name
    const stat = lstatSync(join(root, file))
    if (stat.isDirectory()) return files(root, file)
    if (!stat.isFile()) throw Error('作品只能包含普通文件 ' + file)
    return [file]
  })
}
export function copyFiles(from, to, paths = files(from)) {
  for (const file of paths) {
    const dest = join(to, file)
    mkdirSync(dirname(dest), { recursive: true })
    copyFileSync(join(from, file), dest)
  }
}
export function sourcePath(kind, id) {
  if (!['map', 'mode'].includes(kind) || !validId(id)) throw Error('无效作品类型或 ID')
  return 'src/' + kind + 's/' + id
}
export function inspect(folder) {
  const root = resolve(folder)
  const { version, campusGames: meta } = json(join(root, 'package.json'))
  if (
    meta?.apiVersion !== 1 ||
    typeof version !== 'string' ||
    !/^\d+\.\d+\.\d+(-[.\w-]+)?$/.test(version)
  )
    throw Error('需要 apiVersion 1 和有效作品版本 ' + root)
  const { kind, id } = meta
  const relative = sourcePath(kind, id)
  let src = root
  for (const part of relative.split('/')) {
    src = join(src, part)
    if (!lstatSync(src).isDirectory()) throw Error('目录无效 ' + src)
  }
  const paths = files(src)
  const manifest = json(join(src, kind + '.json'))
  if (manifest.id !== id) throw Error('作品标识不一致 ' + id)
  if (kind === 'mode') checkGame(manifest, id)
  if (!paths.includes('CREDITS.md')) throw Error('缺少 CREDITS.md')
  return {
    root,
    src,
    relative,
    paths,
    record: { repository: basename(root), kind, id, version, sha256: digest(src, paths) },
  }
}
export function digest(src, paths = files(src)) {
  const hash = createHash('sha256')
  for (const path of paths) {
    const data = readFileSync(join(src, path))
    hash.update(JSON.stringify([path, data.length])).update(data)
  }
  return hash.digest('hex')
}

function checked(items) {
  const seen = new Set()
  for (const item of items) {
    if (seen.has(item.relative)) throw Error('作品 ID 重复 ' + item.relative)
    seen.add(item.relative)
  }
  if (!items.length) throw Error('请提供作品仓库')
  return items
}
export function readPackages(paths) {
  if (paths.length === 1 && paths[0].endsWith('.lock.json')) {
    const lock = resolve(paths[0])
    const { apiVersion, packages } = json(lock)
    if (apiVersion !== 1 || !Array.isArray(packages)) throw Error('不支持的版本清单')
    return checked(
      packages.map((pin) => {
        if (!validId(pin.repository)) throw Error('仓库名称无效')
        const item = inspect(join(dirname(lock), '..', pin.repository))
        if (Object.entries(item.record).some(([k, v]) => v !== pin[k]))
          throw Error('作品版本或内容与锁定值不同 ' + pin.repository)
        return item
      }),
    )
  }
  return checked(paths.map(inspect))
}
export function writeLock(file, paths) {
  if (!file.endsWith('.lock.json')) throw Error('版本清单须以 .lock.json 结尾')
  const packages = readPackages(paths)
    .map(({ root, record }) => {
      if (!validId(record.repository) || root !== resolve(dirname(file), '..', record.repository))
        throw Error('作品仓库和清单仓库应为同级目录，名称使用小写短标识')
      return record
    })
    .sort((a, b) => a.repository.localeCompare(b.repository))
  if (existsSync(file)) throw Error('清单已存在，请新建另一份 .lock.json 进行比对')
  writeFileSync(file, JSON.stringify({ apiVersion: 1, packages }, null, 2) + '\n', { flag: 'wx' })
}

// Only the official, maintainer-pinned lock may participate in the Pages build.
// The public work directory (catalog.json) is a separate, data-only interface.
export function releasePlan(lock, expected, actual) {
  if (!/^[a-f0-9]{40}$/.test(expected ?? '') || expected !== actual)
    throw Error('请固定已审核的 community 完整提交号')
  if (lock.apiVersion !== 1 || !Array.isArray(lock.packages) || !lock.packages.length)
    throw Error('发布清单无效')
  const names = new Set()
  return lock.packages.map(({ repository, kind, id, version, sha256 }) => {
    sourcePath(kind, id)
    if (
      !validId(repository) ||
      repository !== kind + '-' + id ||
      names.has(repository) ||
      typeof version !== 'string' ||
      !/^\d+\.\d+\.\d+(-[.\w-]+)?$/.test(version) ||
      typeof sha256 !== 'string' ||
      !/^[0-9a-f]{64}$/.test(sha256)
    )
      throw Error('官方作品版本信息无效 ' + repository)
    names.add(repository)
    return {
      repository,
      tag: 'v' + version,
      url: 'https://github.com/CampusGames/' + repository + '.git',
    }
  })
}
