import { bindCampus } from './campus.js'
import * as light from './local/src/light.js'
import * as geometry from './local/src/geometry.js'
import * as site from './local/src/site.js'
import * as context from './local/src/context.js'
import * as indirect from './local/src/indirect.js'
import * as marks from './local/src/marks.js'
import * as garden from './local/src/garden.js'
import * as grandStair from './local/src/grandStair.js'
import * as walking from './local/src/walking.js'
import * as viewerGeometry from './local/src/viewerGeometry.js'

const createCampus = bindCampus({
  light,
  geometry,
  site,
  context,
  indirect,
  marks,
  garden,
  grandStair,
  walking,
  viewerGeometry,
})

// Optional, private additions live outside the directory refreshed by the upstream importer.
const interiors = import.meta.glob('./local/interior.js', { eager: true })
export async function createScene(map, progress) {
  const terrain = await createCampus(map, progress)
  for (const addition of Object.values(interiors)) addition.install(terrain)
  return terrain
}
