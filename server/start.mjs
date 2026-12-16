import { createServer } from 'node:http'
import { createInbox } from './inbox.mjs'

const { INBOX_DIR: root, INBOX_TOKEN: token, GAME_ORIGIN: origin, PORT = 4190 } = process.env
if (!token || !origin) throw Error('需设置 INBOX_TOKEN 和 GAME_ORIGIN，详见 docs/submissions.md')
const server = createServer(createInbox({ token, origin, root, gameURL: process.env.GAME_URL }))
server.listen(Number(PORT), '127.0.0.1', () => {
  console.log('收件服务已启动，管理入口 http://127.0.0.1:' + PORT + '/admin/')
})
