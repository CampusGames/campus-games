import { sources } from './sources.mjs'
import { readFileSync, existsSync } from 'node:fs'
import Ajv from 'ajv'
import { checkMap, mergePlaces } from '../src/core/manifest.js'
const read = (path) => JSON.parse(readFileSync(path, 'utf8'))
const validate = new Ajv({ allErrors: true }).compile(read('docs/map.schema.json'))
let available = 0
for (const { id: name, src: root, local } of sources('map')) {
  for (const file of ['CREDITS.md', 'map.json'])
    if (!existsSync(root + '/' + file)) throw Error(root + ' 缺少 ' + file)
  const map = read(root + '/map.json')
  if (!validate(map)) throw Error(root + ' ' + JSON.stringify(validate.errors))
  if (name !== map.id) throw Error(root + ' 目录名称与 id 不匹配')
  checkMap(map)
  if (existsSync(local + '/scene.js') && existsSync(local + '/places.json')) {
    const places = read(local + '/places.json')
    if (!Array.isArray(places)) throw Error(local + '/places.json 应为地标数组')
    const augmented = { ...map, places: mergePlaces(map.places, places) }
    if (!validate(augmented)) throw Error(root + '/local ' + JSON.stringify(validate.errors))
    checkMap(augmented)
    console.log('✓', map.name, '含本机内容共', augmented.places.length, '个地标')
  }
  const external = existsSync(root + '/adapter.js')
  const bundled = existsSync(root + '/scene.js') || existsSync(root + '/model.glb')
  // A campus can ship a public scene alongside an optional local override.
  if (!bundled && external && !existsSync(local + '/scene.js')) {
    console.log('跳过尚未导入模型的校园', map.name)
    continue
  }
  if (!external && !bundled) throw Error(root + ' 缺少 scene.js 或 model.glb')
  if (bundled && !existsSync(root + '/preview.webp')) throw Error(root + ' 缺少 preview.webp')
  available++
  console.log('✓', map.name, map.places.length, '个地标')
}
if (!available) throw Error('没有可加载的地图包')
