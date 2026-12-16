import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { checkGame } from '../src/core/games.js'

for (const entry of readdirSync('src/modes', { withFileTypes: true })) {
  if (!entry.isDirectory()) continue
  const dir = 'src/modes/' + entry.name + '/'
  for (const file of ['index.js', 'mode.json', 'CREDITS.md']) {
    if (!existsSync(dir + file)) throw Error(dir + ' 缺少 ' + file)
  }
  const mode = checkGame(JSON.parse(readFileSync(dir + 'mode.json', 'utf8')), entry.name)
  console.log('✓', mode.name, mode.id)
}
