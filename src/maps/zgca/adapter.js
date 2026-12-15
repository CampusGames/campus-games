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

export const createScene = bindCampus({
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
