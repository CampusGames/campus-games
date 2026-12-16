import { createReadStream, readFileSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, readdir, rename, rm, statfs, writeFile } from 'node:fs/promises'
import { randomUUID, timingSafeEqual } from 'node:crypto'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { pipeline } from 'node:stream/promises'
import { reviewHash } from '../src/core/review.js'
import { maxBytes, submissionZip } from '../src/core/submission.js'
import { sources } from '../scripts/sources.mjs'
import { Invalid, receive } from './receive.mjs'

const api = '/api/submissions'
const admin = readFileSync('server/admin.html')
const maps = new Map()
for (const { src } of sources('map')) {
  const map = JSON.parse(readFileSync(join(src, 'map.json'), 'utf8'))
  maps.set(map.id, map)
}

function json(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(data))
}

const onDevice = (req) =>
  /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(req.headers.host) &&
  ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress)

export function createInbox({
  token,
  origin,
  gameURL = origin,
  root = join(homedir(), '.campus-games/inbox'),
}) {
  if (!/^[\x21-\x7e]{24,128}$/.test(token || ''))
    throw Error('管理员密钥须为 24 至 128 位可见 ASCII 字符')
  if (origin && (new URL(origin).origin !== origin || !/^https?:/.test(origin)))
    throw Error('请填写游戏站点的源，包含协议和域名，不带路径或末尾斜杠')
  if (gameURL && new URL(gameURL).origin !== origin) throw Error('地图地址需与游戏站点同源')
  const game = gameURL ? new URL(gameURL).href.split('#')[0] : '/'
  root = resolve(root)
  if (root === process.cwd() || root.startsWith(process.cwd() + '/'))
    throw Error('收件目录必须位于项目之外')
  const secret = Buffer.from('Bearer ' + token)
  const recent = []
  let active = 0

  async function upload(req, res) {
    const site = origin || 'http://' + req.headers.host
    if (req.headers.origin !== site) throw new Invalid('未允许的来源', 403)
    res.setHeader('Access-Control-Allow-Origin', site)
    res.setHeader('Vary', 'Origin')
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Methods': 'POST',
        'Access-Control-Allow-Headers': 'Content-Type',
      })
      return res.end()
    }
    const length = Number(req.headers['content-length'])
    if (!Number.isSafeInteger(length) || length <= 0) throw new Invalid('缺少上传大小', 411)
    if (length > maxBytes + 65536) throw new Invalid('资料合计不能超过 100 MB', 413)
    const now = Date.now()
    while (recent.length && recent[0] < now - 60000) recent.shift()
    if (active >= 4 || recent.length >= 30) throw new Invalid('收件较多，请稍后重试', 429)
    recent.push(now)
    active++
    let staging
    try {
      await mkdir(root, { recursive: true, mode: 0o700 })
      const { bavail, bsize } = await statfs(root)
      if (bavail * bsize < length + 1024 ** 3) throw new Invalid('收件箱空间不足，请联系管理员', 507)
      const id = randomUUID()
      staging = await mkdtemp(join(root, '.upload-'))
      const entry = await receive(req, staging, maps, id)
      await writeFile(join(staging, 'submission.json'), JSON.stringify(entry, null, 2), { mode: 0o600 })
      await rename(staging, join(root, id))
      staging = null
      json(res, 201, { id })
    } finally {
      active--
      if (staging) await rm(staging, { recursive: true, force: true })
    }
  }

  async function handle(req, res, next) {
    const path = req.url.split('?')[0]
    const isAdmin = path === '/admin' || path === '/admin/'
    if (!isAdmin && path !== api && !path.startsWith(api + '/')) return next()
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; form-action 'none'",
    )
    if (!origin && !onDevice(req)) throw new Invalid('仅可在本机使用', 403)
    if (isAdmin && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
      return res.end(admin)
    }
    if (path === api && ['POST', 'OPTIONS'].includes(req.method)) return upload(req, res)
    const auth = Buffer.from(req.headers.authorization || '')
    if (auth.length !== secret.length || !timingSafeEqual(auth, secret))
      throw new Invalid('管理员密钥无效', 401)
    if (req.method !== 'GET') throw new Invalid('不支持的请求', 405)
    const load = async (id) => JSON.parse(await readFile(join(root, id, 'submission.json'), 'utf8'))
    if (path === api) {
      await mkdir(root, { recursive: true, mode: 0o700 })
      const entries = []
      for (const id of await readdir(root)) {
        if (!/^[a-f0-9-]{36}$/.test(id)) continue
        const entry = await load(id)
        entries.push({ ...entry, viewUrl: game + reviewHash(entry) })
      }
      return json(
        res,
        200,
        entries.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      )
    }
    const match = /^\/api\/submissions\/([0-9a-f-]{36})\.zip$/.exec(path)
    if (!match) throw new Invalid('找不到这份资料', 404)
    const entry = await load(match[1])
    const zip = submissionZip(entry, (name) => createReadStream(join(root, match[1], name)))
    res.writeHead(200, {
      'Content-Type': 'application/zip',
      'Content-Disposition': 'attachment; filename="' + entry.map + '-' + entry.id + '.zip"',
    })
    await pipeline(zip.body, res)
  }

  return (req, res, next = () => json(res, 404, { error: '未找到' })) => {
    handle(req, res, next).catch((error) => {
      if (res.headersSent || res.destroyed) return res.destroy()
      if (error instanceof Invalid) return json(res, error.status, { error: error.message })
      if (error.code === 'ENOENT') return json(res, 404, { error: '找不到这份资料' })
      console.error('收件失败', error.code || error.name)
      json(res, 500, { error: '收件服务异常，请稍后重试' })
    })
  }
}
