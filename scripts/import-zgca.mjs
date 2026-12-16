import { workSource } from './sources.mjs'
import { resolve } from 'node:path'
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
const base = resolve(process.argv[2] || '.local/upstream')
const dest = 'src/maps/zgca/local'
const read = (file) => readFileSync(base + '/src/' + file, 'utf8')
const source = read('light.js')
if (!source.includes('export const renderer=') || !read('walking.js').includes('function ground('))
  throw Error('需要 zgca-campus-3d 的项目根目录，详见 README')
mkdirSync(dest + '/src', { recursive: true })
const seen = new Set()
function copyDependency(file) {
  if (seen.has(file)) return
  seen.add(file)
  const code = read(file)
  for (const match of code.matchAll(/from\s*['"]\.\/([\w-]+\.js)['"]/g)) copyDependency(match[1])
  writeFileSync(dest + '/src/' + file, code)
}
for (const name of [
  'light',
  'geometry',
  'site',
  'context',
  'indirect',
  'marks',
  'garden',
  'grandStair',
  'walking',
  'viewerGeometry',
])
  copyDependency(name + '.js')
for (const name of ['CREDITS.md', 'THREE-LICENSE.txt', 'EZ-TREE-LICENSE.txt'])
  cpSync(base + '/' + name, dest + '/' + name)
const patched = source
  .replace(
    /const view=document[\s\S]*?(?=export const cam=)/,
    "import {requestRenderer} from '../../../../view/renderer.js'\nexport const renderer=requestRenderer()\nconst reversed=renderer?.capabilities.reversedDepthBuffer\n",
  )
  // The single-file build evaluates all modules, including on devices without WebGL.
  .replace(/renderer\.shadowMap\.enabled=true[\s\S]*?renderer\.shadowMap\.needsUpdate=true/, '')
  .replace('renderer.capabilities.maxTextureSize', '(renderer?.capabilities.maxTextureSize ?? 0)')
  .replace('small?2048:4096', 'small?1536:3072')
writeFileSync(dest + '/src/light.js', patched)
writeFileSync(
  dest + '/src/walking.js',
  "import {near} from '../../index-rects.js'\n" +
    read('walking.js')
      .replace('of obstacles)', 'of near(obstacles,x,z))')
      .replace('of paths)', 'of near(paths,x,z))'),
)
writeFileSync(dest + '/scene.js', "export {createScene} from '../adapter.js'\n")
const map = JSON.parse(readFileSync(workSource('map', 'zgca') + '/map.json', 'utf8'))
console.log('已接入' + map.name + '，共 ' + map.places.length + ' 个地标。')
