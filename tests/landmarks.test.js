import test from 'node:test'
import assert from 'node:assert/strict'
import { mergePlaces } from '../src/core/manifest.js'

test('promoted landmarks appear once, local edits stay local and new landmarks are appended', () => {
  const official = [{ id: 'campus' }, { id: 'hall', name: 'published' }]
  const local = [{ id: 'hall', name: 'local' }, { id: 'draft' }]
  assert.deepEqual(mergePlaces(official, local), [official[0], ...local])
  assert.equal(official[1].name, 'published')
  assert.equal(official.length, 2)
  assert.throws(() => mergePlaces(official, [local[0], local[0]]), /重复/)
})
