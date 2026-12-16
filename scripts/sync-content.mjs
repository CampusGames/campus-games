import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, renameSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { engine, copyFiles, digest, readPackages, releasePlan, sourcePath } from './content-lib.mjs'
import { officialRoot, reference } from './sources.mjs'

const git = (dir, ...args) =>
  execFileSync(
    'git',
    ['-C', dir, '-c', 'core.autocrlf=false', '-c', 'advice.detachedHead=false', ...args],
    {
      env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'inherit'],
    },
  ).trim()

// Read the exact file at the pinned commit. Ignore any working-tree changes to the catalog.
function readLock(dir, ref) {
  const repo = join(dir, 'community')
  const actual = git(repo, 'rev-parse', 'HEAD')
  const lock = JSON.parse(git(repo, 'show', 'HEAD:official.lock.json'))
  return { lock, works: releasePlan(lock, ref, actual) }
}
export function verify(dir, ref) {
  const { lock } = readLock(dir, ref)
  for (const kind of ['map', 'mode']) {
    const ids = lock.packages
      .filter((p) => p.kind === kind)
      .map((p) => p.id)
      .sort()
    const dirNames = readdirSync(join(dir, 'src', kind + 's'))
      .filter((name) => name !== '.DS_Store')
      .sort()
    if (JSON.stringify(ids) !== JSON.stringify(dirNames)) throw Error('缓存目录与锁定版本不匹配')
  }
  for (const pin of lock.packages) {
    const src = join(dir, sourcePath(pin.kind, pin.id))
    if (digest(src) !== pin.sha256) throw Error('缓存内容与锁定版本不同 ' + pin.repository)
  }
  return lock
}
export function sync(root = engine) {
  const ref = reference(root)
  if (!ref) throw Error('缺少 official.ref')
  const target = officialRoot(root)
  if (!existsSync(target)) {
    const parent = dirname(target)
    mkdirSync(parent, { recursive: true })
    const temp = mkdtempSync(join(parent, 'install-'))
    try {
      const repo = join(temp, 'community')
      console.log('正在获取官方作品清单', ref)
      git(temp, 'init', '--quiet', 'community')
      git(
        repo,
        'fetch',
        '--quiet',
        '--no-tags',
        '--depth=1',
        'https://github.com/CampusGames/community.git',
        ref,
      )
      git(repo, 'checkout', '--quiet', '--detach', '--no-recurse-submodules', 'FETCH_HEAD')
      const { works } = readLock(temp, ref)
      for (const { repository, tag, url } of works) {
        console.log('正在获取', repository, tag)
        git(temp, 'clone', '--quiet', '--depth=1', '--single-branch', '--branch', tag, url, repository)
        const work = join(temp, repository)
        if (
          git(work, 'rev-parse', 'HEAD') !==
          git(work, 'rev-parse', '--verify', 'refs/tags/' + tag + '^{commit}')
        )
          throw Error('标签不匹配 ' + repository)
      }
      const items = readPackages([join(repo, 'official.lock.json')])
      for (const kind of ['maps', 'modes']) mkdirSync(join(temp, 'src', kind), { recursive: true })
      for (const item of items) {
        copyFiles(item.src, join(temp, item.relative), item.paths)
        rmSync(item.root, { recursive: true, force: true })
      }
      verify(temp, ref)
      // Publish a complete snapshot only, never replace a previous version or user files.
      try {
        renameSync(temp, target)
      } catch (error) {
        if (!existsSync(target)) throw error
      }
    } finally {
      rmSync(temp, { recursive: true, force: true })
    }
  }
  const lock = verify(target, ref)
  console.log('已校验', lock.packages.map((p) => p.repository + '@' + p.version).join('、'))
  return lock
}
if (process.argv[1] === import.meta.filename) {
  try {
    sync()
  } catch (e) {
    console.error(e.message)
    console.error(
      '首次获取作品需要 Git 和网络。缓存有变动时请先备份并移走对应目录，再运行 npm run content:sync。',
    )
    process.exitCode = 1
  }
}
