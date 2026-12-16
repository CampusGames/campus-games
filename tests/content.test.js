import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import {
  mkdirSync,
  mkdtempSync,
  existsSync,
  readFileSync,
  rmSync,
  writeFileSync,
  symlinkSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { checkGame, incompatible, readRoute, gameHash } from '../src/core/games.js'
import { catalog } from '../src/core/catalog.js'
import { inspect, json, readPackages, writeLock, releasePlan } from '../scripts/content-lib.mjs'

const mode = json('templates/mode/mode.json')
function scratch(t) {
  const root = mkdtempSync(join(tmpdir(), 'campus-works-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  return root
}
function call(cwd, script, ...args) {
  return spawnSync(process.execPath, [resolve('scripts', script + '.mjs'), ...args], {
    cwd,
    encoding: 'utf8',
  })
}

test('mode manifests, minimum landmarks and supported campuses are checked before launch', () => {
  checkGame(mode, mode.id)
  assert.ok(incompatible(mode, { places: [{}] }))
  assert.equal(incompatible(mode, { places: [{}, {}] }), '')
  assert.ok(incompatible({ requires: { maps: ['whu'] } }, { id: 'zgca', places: [] }))
  for (const patch of [
    { apiVersion: 2 },
    { id: 'explore' },
    { id: 'lobby' },
    { icon: 'missing' },
    { keys: [null] },
    { requires: { minPlaces: -1 } },
    { requires: { unknown: true } },
  ]) {
    const data = { ...mode, ...patch }
    assert.throws(() => checkGame(data, data.id))
  }
  assert.throws(() => checkGame(mode, 'other'))
})
test('old links, new namespaced mode links and landmark links remain distinct', () => {
  for (const id of ['explore', 'royale', 'treasure-hunt']) {
    const route = readRoute(gameHash(id, 'whu'))
    assert.equal(route.map, 'whu')
    assert.equal(route.mode, id)
  }
  assert.equal(gameHash('royale', 'whu'), '#royale/whu')
  assert.equal(gameHash('explore', 'zgca'), '#zgca')
  assert.equal(readRoute('#whu/poi-1').place, 'poi-1')
  assert.equal(readRoute('#play/gate').map, 'play')
})
test('create:mode makes a playable starter and never overwrites an existing mode', (t) => {
  const cwd = scratch(t)
  mkdirSync(join(cwd, 'src/modes'), { recursive: true })
  for (const invalid of ['explore', 'lobby', '../oops', 'x/y'])
    assert.notEqual(call(cwd, 'create-mode', invalid).status, 0)
  const result = call(cwd, 'create-mode', 'campus-finder')
  assert.equal(result.status, 0, result.stderr)
  const root = join(cwd, 'src/modes/campus-finder')
  checkGame(json(join(root, 'mode.json')), 'campus-finder')
  const code = join(root, 'index.js')
  writeFileSync(code, 'my changes')
  assert.notEqual(call(cwd, 'create-mode', 'campus-finder').status, 0)
  assert.equal(readFileSync(code, 'utf8'), 'my changes')
})
test('standalone export excludes private overlays and rejects collisions, traversal and drift', (t) => {
  const cwd = scratch(t)
  const map = join(cwd, 'map-zgca')
  const file = join(cwd, 'community', 'official.lock.json')
  mkdirSync(join(cwd, 'community'))
  const create = () => call(cwd, 'export-content', 'map', 'zgca', map)
  const result = create()
  assert.equal(result.status, 0, result.stderr)
  assert.notEqual(create().status, 0)
  const { src, record } = inspect(map)
  assert.ok(!existsSync(join(src, 'local')))
  assert.ok(!existsSync(join(src, 'adapter.js')))
  assert.ok(existsSync(join(src, 'model/THREE-LICENSE.txt')))
  assert.throws(() => readPackages([map, map]))
  writeLock(file, [map])
  assert.throws(() => writeLock(file, [map]))
  mkdirSync(join(src, 'local'))
  writeFileSync(join(src, 'local', 'private.txt'), 'local only')
  assert.deepEqual(readPackages([file])[0].record, record)
  writeFileSync(join(src, 'CREDITS.md'), 'changed')
  assert.throws(() => readPackages([file]), /锁定/)
  writeFileSync(
    file,
    JSON.stringify({ apiVersion: 1, packages: [{ ...record, repository: '../escape' }] }),
  )
  assert.throws(() => readPackages([file]), /仓库名称/)
  if (process.platform !== 'win32') {
    symlinkSync(file, join(src, 'fake.json'))
    assert.throws(() => inspect(map), /普通文件|符号链接/)
  }
})
test('a catalog entry only describes an external work and may never supply executable fields', () => {
  const entry = {
    kind: 'mode',
    owner: 'someone',
    title: '示例',
    id: 'mode-test',
    version: '1.0.0',
    revision: 'a'.repeat(40),
    creditsPath: 'CREDITS.md',
    repository: 'https://github.com/someone/demo',
    playUrl: 'https://someone.github.io/demo/',
  }
  assert.deepEqual(catalog([{ ...entry, entrypoint: 'ignored' }]), [entry])
  assert.throws(() => catalog([entry, entry]))
  for (const url of [
    'javascript:void(0)',
    'https://campusgames.github.io/other/',
    'http://example.com/',
  ])
    assert.throws(() => catalog([{ ...entry, playUrl: url }]))
})

test('release planning accepts pinned official packages only, independent of gallery links', () => {
  const rev = 'a'.repeat(40)
  const pin = { repository: 'map-whu', kind: 'map', id: 'whu', version: '1.2.0', sha256: '1'.repeat(64) }
  const lock = { apiVersion: 1, packages: [pin] }
  assert.deepEqual(releasePlan(lock, rev, rev), [
    { repository: 'map-whu', tag: 'v1.2.0', url: 'https://github.com/CampusGames/map-whu.git' },
  ])
  assert.throws(() => releasePlan(lock, 'main', rev))
  assert.throws(() => releasePlan(lock, rev, 'c'.repeat(40)))
  for (const patch of [
    { repository: 'someone/another' },
    { id: '../other' },
    { version: 'main' },
    { sha256: '' },
  ]) {
    assert.throws(() => releasePlan({ ...lock, packages: [{ ...pin, ...patch }] }, rev, rev))
  }
})
