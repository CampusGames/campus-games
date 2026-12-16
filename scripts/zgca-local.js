import { bindCampus } from '#installed/maps/zgca/campus.js'
import * as light from '../src/maps/zgca/local/src/light.js'
import * as geometry from '../src/maps/zgca/local/src/geometry.js'
import * as site from '../src/maps/zgca/local/src/site.js'
import * as context from '../src/maps/zgca/local/src/context.js'
import * as indirect from '../src/maps/zgca/local/src/indirect.js'
import * as marks from '../src/maps/zgca/local/src/marks.js'
import * as garden from '../src/maps/zgca/local/src/garden.js'
import * as grandStair from '../src/maps/zgca/local/src/grandStair.js'
import * as walking from '../src/maps/zgca/local/src/walking.js'
import * as viewerGeometry from '../src/maps/zgca/local/src/viewerGeometry.js'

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
const interiors = import.meta.glob('../src/maps/zgca/local/interior.js', { eager: true })
export async function createScene(map, progress) {
  const terrain = await createCampus(map, progress)
  for (const addition of Object.values(interiors)) addition.install(terrain)
  return terrain
}
