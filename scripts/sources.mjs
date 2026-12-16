import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

// Independent builds have no official.ref and only see the works chosen by the author.
export function reference(root) {
  const ref = join(root, 'official.ref')
  if (!existsSync(ref)) return null
  const sha = process.env.CAMPUS_CONTENT_REF || readFileSync(ref, 'utf8').trim()
  if (!/^[0-9a-f]{40}$/.test(sha)) throw Error('需要 community 的 40 位完整提交号')
  return sha
}
export function officialRoot(root = process.cwd()) {
  const sha = reference(root)
  return sha && resolve(root, '.local/official', sha)
}
export function sources(kind, root = process.cwd()) {
  const installed = officialRoot(root)
  const paths = []
  const seen = new Set()
  for (const base of [installed, root].filter(Boolean)) {
    const dir = join(base, 'src', kind + 's')
    if (!existsSync(dir)) continue
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue
      const id = entry.name
      const src = join(dir, id)
      const local = join(root, 'src', kind + 's', id, 'local')
      if (base === root && existsSync(local) && !existsSync(join(src, kind + '.json'))) continue
      if (seen.has(id)) throw Error('作品标识与已安装版本冲突 ' + id)
      seen.add(id)
      paths.push({ id, src, local, installed: base === installed })
    }
  }
  return paths
}
export function workSource(kind, id, root = process.cwd()) {
  const work = sources(kind, root).find((entry) => entry.id === id)
  if (!work) throw Error('找不到作品 ' + id + '，请执行 npm run content:sync')
  return work.src
}
