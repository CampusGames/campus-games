import { existsSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { engine, json, readPackages } from './content-lib.mjs'
import { checkGame, incompatible } from '../src/core/games.js'

// Use the same decision as the lobby. Passing the manifest check still needs a playtest.
function report(maps, modes) {
  const explore = json(join(engine, 'src/ui/explore.json'))
  const games = [explore, ...modes.sort((a, b) => a.order - b.order || a.id.localeCompare(b.id))]
  maps.sort((a, b) => a.order - b.order || a.id.localeCompare(b.id))
  const pairs = games.flatMap((game) =>
    maps.map((map) => {
      const reason = incompatible(game, map)
      console.log(game.name + ' × ' + map.name + '  ' + (reason || '满足声明条件'))
      return { mode: game.id, map: map.id, eligible: !reason, reason }
    }),
  )
  return { apiVersion: 1, pairs }
}

export function directoryReport(root) {
  function manifests(kind) {
    const dir = join(root, 'src', kind + 's')
    return readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .flatMap(({ name }) => {
        const src = join(dir, name)
        const data = json(join(src, kind + '.json'))
        if (kind === 'mode') return [checkGame(data, name)]
        return ['scene.js', 'model.glb'].some((f) => existsSync(join(src, f))) ? [data] : []
      })
  }
  return report(manifests('map'), manifests('mode'))
}

if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const paths = process.argv.slice(2)
  if (!paths.length) directoryReport(engine)
  else {
    const items = readPackages(paths)
    const select = (kind) =>
      items
        .filter((item) => item.record.kind === kind)
        .map((item) => json(join(item.src, kind + '.json')))
    const maps = select('map')
    if (!maps.length) maps.push(json(join(engine, 'templates/map/map.json')))
    report(maps, select('mode'))
  }
}
