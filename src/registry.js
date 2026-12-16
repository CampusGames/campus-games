import { mergePlaces } from './core/manifest.js'
import { contentPaths } from './content-paths.js'
import * as localMaps from '#overlays'
const manifests = contentPaths(
  import.meta.glob(['./maps/*/map.json', '#installed/maps/*/map.json'], {
    eager: true,
    import: 'default',
  }),
)
const pictures = contentPaths(
  import.meta.glob(['./maps/*/*.webp', '#installed/maps/*/*.webp'], {
    eager: true,
    import: 'default',
    query: '?url',
  }),
)
const models = contentPaths(
  import.meta.glob(['./maps/*/model.glb', '#installed/maps/*/model.glb'], {
    import: 'default',
    query: '?url',
  }),
)
const scenes = contentPaths(import.meta.glob(['./maps/*/scene.js', '#installed/maps/*/scene.js']))

// Each campus has one manifest and one scene. A local import is optional on
// disk, so only list campuses with a model available in this build.
export const maps = Object.values(manifests)
  .sort((a, b) => a.order - b.order)
  .flatMap((map) => {
    const root = './maps/' + map.id + '/'
    const local = !!localMaps.scenes[root + 'local/scene.js']
    const base = local ? root + 'local/' : root
    const scene = (local ? localMaps.scenes : scenes)[base + 'scene.js']
    const model = models[base + 'model.glb']
    if (!scene && !model) return []
    const picture = (name) => (local ? localMaps.pictures : pictures)[base + name + '.webp']
    const loadModel = async () => {
      const { loadGLB } = await import('./view/glb.js')
      const url = await model()
      return { createScene: (map) => loadGLB(url, map) }
    }
    const extra = local && localMaps.places[base + 'places.json']
    const places = extra ? mergePlaces(map.places, extra) : map.places
    return [{ ...map, places, local, picture, load: scene || loadModel }]
  })
