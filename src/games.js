import { contentPaths } from './content-paths.js'
import { checkGame } from './core/games.js'
import explore from './ui/explore.json'

const manifests = contentPaths(
  import.meta.glob(['./modes/*/mode.json', '#installed/modes/*/mode.json'], {
    eager: true,
    import: 'default',
  }),
)
const entries = contentPaths(import.meta.glob(['./modes/*/index.js', '#installed/modes/*/index.js']))
const extensions = Object.entries(manifests)
  .map(([file, manifest]) => {
    const game = checkGame(manifest, file.split('/')[2])
    const load = entries['./modes/' + game.id + '/index.js']
    if (!load) throw Error('玩法缺少入口 · ' + game.id)
    return { ...game, load }
  })
  .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id))
export const games = [explore, ...extensions]
