import { officialRoot } from './sources.mjs'
import { existsSync, cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { checkGame } from '../src/core/games.js'

const id = process.argv[2]
const template = new URL('../templates/mode/', import.meta.url)
const game = JSON.parse(readFileSync(new URL('mode.json', template), 'utf8'))
try {
  if (process.argv.length !== 3) throw Error('用法 npm run create:mode -- my-mode')
  game.id = id
  checkGame(game, id)
  const target = join('src/modes', id)
  const official = officialRoot()
  if (official && existsSync(join(official, target))) throw Error('该标识已由官方作品使用')
  mkdirSync(target)
  cpSync(template, target, { recursive: true })
  writeFileSync(join(target, 'mode.json'), JSON.stringify(game, null, 2) + '\n')
  console.log('已创建 ' + target + '，请修改 mode.json 中的名称和介绍。运行 npm run dev 预览。')
} catch (error) {
  console.error(error.code === 'EEXIST' ? '目标目录已存在，未覆盖' : error.message)
  process.exitCode = 1
}
