import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import Ajv from 'ajv'
import { checkMap } from '../src/core/manifest.js'

test('create:map produces a self-contained example and never overwrites an existing campus', (t) => {
  const cwd = mkdtempSync(join(tmpdir(), 'campus-template-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  mkdirSync(join(cwd, 'src/maps'), { recursive: true })
  const create = (id) =>
    spawnSync(process.execPath, [resolve('scripts/create-map.mjs'), id], { cwd, encoding: 'utf8' })

  assert.equal(create('../escape').status, 1)
  assert.ok(!existsSync(join(cwd, 'src/escape')))
  const result = create('my-school')
  assert.equal(result.status, 0, result.stderr)
  const dir = join(cwd, 'src/maps/my-school')
  const file = join(dir, 'map.json')
  const map = checkMap(JSON.parse(readFileSync(file, 'utf8')))
  assert.equal(map.id, 'my-school')
  assert.equal(resolve(dir, map.$schema), join(cwd, 'docs/map.schema.json'))
  const validate = new Ajv().compile(JSON.parse(readFileSync('docs/map.schema.json', 'utf8')))
  assert.ok(validate(map), JSON.stringify(validate.errors))
  for (const name of ['scene.js', 'preview.webp', 'CREDITS.md', 'overview.webp']) {
    assert.ok(existsSync(join(dir, name)), name)
  }
  writeFileSync(file, 'local edits')
  assert.equal(create('my-school').status, 1)
  assert.equal(readFileSync(file, 'utf8'), 'local edits')
})
