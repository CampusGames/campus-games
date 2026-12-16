import { sources } from './sources.mjs'
import { existsSync, readFileSync } from 'node:fs'
import { checkGame } from '../src/core/games.js'

for (const { id, src } of sources('mode')) {
  const dir = src + '/'
  for (const file of ['index.js', 'mode.json', 'CREDITS.md']) {
    if (!existsSync(dir + file)) throw Error(dir + ' 缺少 ' + file)
  }
  const mode = checkGame(JSON.parse(readFileSync(dir + 'mode.json', 'utf8')), id)
  console.log('✓', mode.name, mode.id)
}
