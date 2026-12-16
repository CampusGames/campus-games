import { officialRoot } from './sources.mjs'
import { existsSync, cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import Ajv from 'ajv'

const id = process.argv[2]
const schema = JSON.parse(readFileSync(new URL('../docs/map.schema.json', import.meta.url), 'utf8'))
if (process.argv.length !== 3 || !new Ajv().validate(schema.properties.id, id)) {
  console.error(
    '用法：npm run create:map -- my-campus（小写字母开头，限 1–48 个小写字母、数字或连字符）',
  )
  process.exit(1)
}

const target = join('src', 'maps', id)
const template = new URL('../templates/map/', import.meta.url)
const map = JSON.parse(readFileSync(new URL('map.json', template), 'utf8'))
try {
  const official = officialRoot()
  if (official && existsSync(join(official, target))) throw Error('该标识已由官方作品使用')
  mkdirSync(target)
} catch (error) {
  if (error.code !== 'EEXIST') throw error
  console.error('地图目录已存在，未覆盖：' + target)
  process.exit(1)
}
cpSync(template, target, { recursive: true })
map.id = id
map.$schema = '../../../docs/map.schema.json'
writeFileSync(join(target, 'map.json'), JSON.stringify(map, null, 2) + '\n')
console.log(`已创建 ${target}。运行 npm run dev，在开发地址末尾加 #${id} 打开地图。`)
