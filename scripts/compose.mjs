// Build trusted local source trees, never download or execute links from the community catalog.
import { execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  cpSync,
  rmSync,
  readdirSync,
  writeFileSync,
  copyFileSync,
} from 'node:fs'
import { join, resolve } from 'node:path'
import { engine, copyFiles, readPackages, writeLock, digest, json } from './content-lib.mjs'
import { directoryReport } from './compatibility.mjs'

function assemble(items, stage, includeTests) {
  for (const file of [
    'index.html',
    'vite.config.js',
    'LICENSE',
    'package.json',
    'public',
    'src',
    'server',
    'docs/map.schema.json',
    'scripts/check-maps.mjs',
    'scripts/sources.mjs',
    'scripts/check-modes.mjs',
  ]) {
    const from = join(engine, file)
    cpSync(from, join(stage, file), {
      recursive: true,
      filter: (p) => !['src/maps', 'src/modes'].some((sub) => p === join(engine, sub)),
    })
  }
  for (const folder of ['src/maps', 'src/modes', 'tests'])
    mkdirSync(join(stage, folder), { recursive: true })
  // A mode is playable by itself on a tiny, redistributable campus.
  if (!items.some((item) => item.record.kind === 'map'))
    copyFiles(join(engine, 'templates/map'), join(stage, 'src/maps/example'))
  for (const item of items) {
    copyFiles(item.src, join(stage, item.relative), item.paths)
    // Compare the actual staged bytes with the source snapshot before executing any code.
    if (digest(join(stage, item.relative)) !== item.record.sha256)
      throw Error('作品在组装期间有变化 ' + item.relative)
    const tests = join(item.root, 'tests')
    if (includeTests && existsSync(tests)) {
      for (const file of readdirSync(tests).filter((f) => f.endsWith('.test.js')))
        copyFileSync(
          join(tests, file),
          join(stage, 'tests', item.record.kind + '-' + item.record.id + '-' + file),
        )
    }
  }
}

export async function compose(action, paths) {
  if (action === 'lock') return writeLock(paths[0] || '', paths.slice(1))
  if (!['test', 'build', 'dev'].includes(action)) throw Error('使用 test、build、dev 或 lock')
  const items = readPackages(paths)
  const parent = join(engine, '.local')
  mkdirSync(parent, { recursive: true })
  const stage = mkdtempSync(join(parent, 'compose-'))
  const node = (...args) => execFileSync(process.execPath, args, { cwd: stage, stdio: 'inherit' })
  const cli = join(engine, 'node_modules/vite/bin/vite.js')
  const vite = (...args) => node(cli, ...args)
  try {
    assemble(items, stage, action === 'test')
    node('scripts/check-maps.mjs')
    node('scripts/check-modes.mjs')
    if (action === 'test') {
      const tests = readdirSync(join(stage, 'tests')).map((file) => 'tests/' + file)
      if (tests.length) node('--test', ...tests)
    }
    const report = directoryReport(stage)
    if (action === 'dev') {
      const server = spawn(process.execPath, [cli, '--mode', 'public', '--host', '127.0.0.1'], {
        cwd: stage,
        stdio: 'inherit',
      })
      // npm and the terminal can both signal the process tree. Wait for Vite before cleanup.
      const stop = () => server.kill('SIGTERM')
      const signals = ['SIGINT', 'SIGTERM', 'SIGHUP']
      for (const signal of signals) process.on(signal, stop)
      try {
        const [code] = await once(server, 'close')
        if (code) process.exitCode = code
      } finally {
        for (const signal of signals) process.off(signal, stop)
      }
      return
    }
    vite('build')
    if (action === 'test') return
    vite('build', '--mode', 'portable')
    const dist = resolve('dist-content')
    const marker = join(dist, 'content-versions.json')
    if (existsSync(dist) && (!existsSync(marker) || !Array.isArray(json(marker))))
      throw Error('输出目录已存在且非本工具生成 ' + dist)
    if (existsSync(dist)) rmSync(dist, { recursive: true })
    cpSync(join(stage, 'dist'), dist, { recursive: true })
    writeFileSync(join(dist, 'compatibility.json'), JSON.stringify(report, null, 2) + '\n')
    writeFileSync(
      marker,
      JSON.stringify(
        items.map((item) => item.record),
        null,
        2,
      ) + '\n',
    )
    console.log('独立作品构建完成', dist)
  } finally {
    rmSync(stage, { recursive: true, force: true })
  }
}
if (process.argv[1] === import.meta.filename) {
  try {
    await compose(process.argv[2], process.argv.slice(3))
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
