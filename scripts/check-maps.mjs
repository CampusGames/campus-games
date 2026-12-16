import { readFileSync, readdirSync, existsSync } from 'node:fs'
import Ajv from 'ajv'
import { checkMap } from '../src/core/manifest.js'
const read = (path) => JSON.parse(readFileSync(path, 'utf8'))
const validate = new Ajv({ allErrors: true }).compile(read('docs/map.schema.json'))
const entries = readdirSync('src/maps', { withFileTypes: true }).filter((f) => f.isDirectory())
let available = 0
for (const { name } of entries) {
  const root = 'src/maps/' + name
  for (const file of ['CREDITS.md', 'map.json'])
    if (!existsSync(root + '/' + file)) throw Error(root + ' 缺少 ' + file)
  const map = read(root + '/map.json')
  if (!validate(map)) throw Error(root + ' ' + JSON.stringify(validate.errors))
  if (name !== map.id) throw Error(root + ' 目录名称与 id 不匹配')
  checkMap(map)
  if (existsSync(root + '/local/scene.js') && existsSync(root + '/local/places.json')) {
    const places = read(root + '/local/places.json')
    if (!Array.isArray(places)) throw Error(root + '/local/places.json 应为地标数组')
    const local = { ...map, places: map.places.concat(places) }
    if (!validate(local)) throw Error(root + '/local ' + JSON.stringify(validate.errors))
    checkMap(local)
    console.log('✓', map.name, '本机追加', places.length, '个地标')
  }
  const external = existsSync(root + '/adapter.js')
  const bundled = existsSync(root + '/scene.js') || existsSync(root + '/model.glb')
  // A campus can ship a public scene alongside an optional local override.
  if (!bundled && external && !existsSync(root + '/local/scene.js')) {
    console.log('跳过尚未导入模型的校园', map.name)
    continue
  }
  if (!external && !bundled) throw Error(root + ' 缺少 scene.js 或 model.glb')
  if (bundled && !existsSync(root + '/preview.webp')) throw Error(root + ' 缺少 preview.webp')
  available++
  console.log('✓', map.name, map.places.length, '个地标')
}
if (!available) throw Error('没有可加载的地图包')
