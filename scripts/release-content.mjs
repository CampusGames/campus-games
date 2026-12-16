// Report the exact verified sources used for the Pages build, excluding local experiments.
import { writeFileSync } from 'node:fs'
import { sync } from './sync-content.mjs'
import { sources } from './sources.mjs'
import { directoryReport } from './compatibility.mjs'

const lock = sync()
const extras = [...sources('map'), ...sources('mode')].filter((work) => !work.installed)
if (extras.length) throw Error('官方发布只允许清单内的作品 ' + extras.map((work) => work.id).join(', '))
writeFileSync('dist/content-versions.json', JSON.stringify(lock.packages, null, 2) + '\n')
writeFileSync('dist/compatibility.json', JSON.stringify(directoryReport(process.cwd()), null, 2) + '\n')
