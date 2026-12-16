import { workSource } from '../scripts/sources.mjs'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { createInbox } from '../server/inbox.mjs'
import { focus, orbitPose } from '../src/core/camera.js'
import { exportReview, importReview, readReviewView, reviewHash } from '../src/core/review.js'
import { checkFiles, maxBytes, submission } from '../src/core/submission.js'

const map = JSON.parse(await readFile(workSource('map', 'zgca') + '/map.json', 'utf8'))
const image = await readFile(workSource('map', 'zgca') + '/gate.webp')
const site = 'https://campusgames.github.io'
const point = [132.668, 1.507, -131.549]
const note = {
  point,
  category: '建筑结构',
  text: '补全一层的前台，参考视频第 8 秒',
  area: 'C2 一层大厅',
  pose: orbitPose({ target: point, orbit: [0, 0.8, 70] }),
  fov: 55,
}
const data = { map: map.id, mapVersion: 1, variant: 'standard', source: 'scene', note, consent: true }
const files = [{ name: '一层.webp', size: image.length }]

test('a submission carries one replayable view, with explicit floor and campus variant', () => {
  const entry = submission(map, data, files, 'test')
  const review = exportReview(map, [entry.note])
  const [restored] = importReview(map, review)
  assert.deepEqual(restored, { ...note, id: 'test', done: false })
  const center = focus(restored.pose)
  assert.ok(Math.hypot(center.x - point[0], center.y - point[1], center.z - point[2]) < 0.001)
  assert.throws(() => importReview({ ...map, local: true }, review), /版本/)
  assert.throws(() => submission(map, { ...data, variant: 'local' }, files, 'test'), /版本/)

  assert.throws(() => checkFiles(Array(11).fill(files[0])), /10/)
  assert.throws(() => checkFiles([{ ...files[0], size: maxBytes }, ...files]), /100 MB/)
  assert.throws(() => checkFiles([{ name: 'test.jpg.html', size: 10 }]), /支持/)
})

test('review links preserve wide landmark views and reject out-of-range camera angles', () => {
  for (const [fov, expected] of [
    [24, 24],
    [106, 106],
    [121, 121],
    [122, 52],
    [23, 52],
  ]) {
    const entry = submission(map, { ...data, note: { ...note, fov } }, [], 'test')
    const place = reviewHash(entry).split('/')[1]
    assert.equal(readReviewView(map, place).fov, expected)
  }
})

async function inbox(t) {
  const root = await mkdtemp(join(tmpdir(), 'campus-inbox-'))
  const token = randomUUID()
  const service = createServer(
    createInbox({ root, origin: site, gameURL: site + '/campus-games/', token }),
  )
  service.listen(0, '127.0.0.1')
  await once(service, 'listening')
  t.after(async () => {
    service.close()
    await once(service, 'close')
    await rm(root, { recursive: true, force: true })
  })
  const url = 'http://127.0.0.1:' + service.address().port + '/api/submissions'
  const auth = { headers: { Authorization: 'Bearer ' + token } }
  const post = (body, origin = site) => fetch(url, { method: 'POST', headers: { origin }, body })
  return { root, url, auth, post }
}

function form(payload = data) {
  const body = new FormData()
  body.append('submission', JSON.stringify(payload))
  body.append('files', new Blob([image]), '一层.WEBP')
  return body
}

test('a text-only suggestion reaches the same private inbox without file consent', async (t) => {
  const { root, url, auth, post } = await inbox(t)
  const body = new FormData()
  body.append('submission', JSON.stringify({ ...data, consent: false, note: { ...note, area: '' } }))
  const response = await post(body)
  assert.equal(response.status, 201)
  const { id } = await response.json()
  assert.deepEqual(await readdir(join(root, id)), ['submission.json'])
  const [entry] = await (await fetch(url, auth)).json()
  assert.equal(entry.id, id)
  assert.equal(entry.note.area, '三维场景选点')
  assert.equal(entry.consent, false)
  const urlView = new URL(entry.viewUrl)
  assert.equal(urlView.pathname, '/campus-games/')
  const [campus, view] = urlView.hash.slice(1).split('/')
  assert.equal(campus, map.id)
  assert.deepEqual(readReviewView(map, view), { point, pose: entry.note.pose, fov: note.fov })
  assert.throws(() => readReviewView({ ...map, local: true }, view), /版本/)
  assert.throws(() => readReviewView(map, '@{xxx'))
  assert.ok(!decodeURIComponent(view).includes(note.text))
  assert.ok(!view.includes(entry.id))
  assert.deepEqual(entry.files, [])
  assert.deepEqual(entry.note.point, note.point)
  assert.equal(entry.note.text, note.text)
  const zip = await fetch(url + '/' + id + '.zip', auth)
  assert.ok(Buffer.from(await zip.arrayBuffer()).includes(Buffer.from(note.text)))
})

test('a valid multipart upload is private, downloadable and preserves original bytes', async (t) => {
  const { root, url, auth, post } = await inbox(t)
  const options = await fetch(url, { method: 'OPTIONS', headers: { origin: site } })
  assert.equal(options.status, 204)
  assert.equal(options.headers.get('access-control-allow-origin'), site)
  const body = form()
  body.append('files', new Blob(['%PDF-1.7\n%%EOF']), '平面图.pdf')
  body.append('files', new Blob(['\0\0\0 ftypmp42']), '一层.mp4')
  const received = await post(body)
  assert.equal(received.status, 201)
  const { id } = await received.json()
  assert.deepEqual(await readdir(root), [id])
  assert.deepEqual(await readFile(join(root, id, '01.webp')), image)
  const zip = url + '/' + id + '.zip'
  assert.equal((await fetch(url)).status, 401)
  assert.equal((await fetch(zip)).status, 401)
  assert.equal((await fetch(zip, { headers: { Authorization: 'Bearer ' + randomUUID() } })).status, 401)
  const list = await fetch(url, auth)
  assert.equal(list.headers.get('access-control-allow-origin'), null)
  const [entry] = await list.json()
  assert.equal(entry.note.area, note.area)
  assert.equal(entry.files[0].originalName, '一层.WEBP')
  assert.deepEqual(
    entry.files.map((file) => file.name),
    ['01.webp', '02.pdf', '03.mp4'],
  )
  const download = await fetch(zip, auth)
  assert.equal(download.headers.get('content-type'), 'application/zip')
  const bytes = Buffer.from(await download.arrayBuffer())
  assert.equal(bytes.subarray(0, 2).toString(), 'PK')
  assert.ok(bytes.includes(image))
  assert.ok(bytes.includes(Buffer.from(JSON.stringify(exportReview(map, [entry.note]), null, 2))))
  assert.equal((await fetch(url + '/' + randomUUID() + '.zip', auth)).status, 404)
})

test('bad submissions leave no files or partial receipts', async (t) => {
  const { root, post } = await inbox(t)
  assert.equal((await post(form(), 'https://elsewhere.test')).status, 403)
  for (const patch of [
    { map: 'unregistered' },
    { mapVersion: 2 },
    { consent: false },
    { note: { ...note, point: [1000, 0, 0] } },
    { note: { ...note, pose: null } },
    { note: { ...note, text: '' } },
  ])
    assert.equal((await post(form({ ...data, ...patch }))).status, 400)
  for (const filename of ['fake.webp', 'file.exe', 'file.zip', 'file.pdf']) {
    const body = form()
    body.append('files', new Blob(['not an image']), filename)
    assert.equal((await post(body)).status, 400)
  }
  const body = form()
  for (let i = 0; i < 10; i++) body.append('files', new Blob([image]), 'gate.webp')
  assert.equal((await post(body)).status, 400)
  assert.equal((await post(new FormData())).status, 400)
  assert.equal((await post('invalid')).status, 400)
  assert.deepEqual(await readdir(root), [])
})
