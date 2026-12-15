import { bindCampus } from './campus.js'
import * as light from './model/src/light.js'
import * as geometry from './model/src/geometry.js'
import * as site from './model/src/site.js'
import * as context from './model/src/context.js'
import * as indirect from './model/src/indirect.js'
import * as marks from './model/src/marks.js'
import * as garden from './model/src/garden.js'
import * as grandStair from './model/src/grandStair.js'
import * as walking from './model/src/walking.js'
import * as viewerGeometry from './model/src/viewerGeometry.js'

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
