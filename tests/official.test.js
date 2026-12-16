import test from 'node:test'
import assert from 'node:assert/strict'
import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { officialRoot, reference, sources } from '../scripts/sources.mjs'
import { sync, verify } from '../scripts/sync-content.mjs'
import { contentPaths } from '../src/content-paths.js'

test('cached works verify against the pinned commit even if the catalog checkout is edited', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'campus-cache-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const ref = reference(process.cwd())
  const root = officialRoot()
  cpSync(root, dir, { recursive: true })
  const { packages } = verify(dir, ref)
  assert.ok(packages.some((p) => p.repository === 'map-whu'))
  writeFileSync(join(dir, 'community/official.lock.json'), '{}')
  assert.deepEqual(verify(dir, ref).packages, packages)
  assert.throws(() => verify(dir, 'a'.repeat(40)), /提交号/)
  writeFileSync(join(dir, 'src/maps/whu/map.json'), '{}')
  assert.throws(() => verify(dir, ref), /锁定版本/)
})
test('a standalone build does not inherit official works, and a private overlay is not a second map', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'campus-stage-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  mkdirSync(join(root, 'src/maps/zgca/local'), { recursive: true })
  assert.equal(officialRoot(root), null)
  assert.deepEqual(sources('map', root), [])
  assert.throws(() => sync(root), /official.ref/)
  const maps = sources('map')
  assert.equal(maps.filter((m) => m.id === 'zgca').length, 1)
  assert.ok(maps.filter((m) => m.installed).every((m) => existsSync(join(m.src, 'map.json'))))
})
test('installed and author-defined modules use one namespace and reject duplicate IDs', () => {
  const files = { '/.local/official/pin/src/maps/whu/map.json': 1, './maps/other/map.json': 2 }
  assert.deepEqual(contentPaths(files), { './maps/whu/map.json': 1, './maps/other/map.json': 2 })
  assert.throws(() => contentPaths({ ...files, './maps/whu/map.json': 3 }), /冲突/)
})
