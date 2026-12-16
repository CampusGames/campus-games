import { execFileSync } from 'node:child_process'
import { join, resolve } from 'node:path'
import { engine, json, releasePlan } from './content-lib.mjs'

const dir = resolve(process.argv[2])
const revision = execFileSync('git', ['-C', dir, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
const file = join(dir, 'official.lock.json')
const works = releasePlan(json(file), process.env.CAMPUS_CONTENT_REF, revision)
for (const work of works) {
  execFileSync(
    'git',
    [
      'clone',
      '--quiet',
      '--depth',
      '1',
      '--single-branch',
      '--branch',
      work.tag,
      work.url,
      resolve(dir, '..', work.repository),
    ],
    { stdio: 'inherit', env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } },
  )
}
// compose checks the digest of every work and of its actual staged files before Vite runs.
execFileSync(process.execPath, [join(engine, 'scripts/compose.mjs'), 'build', file], {
  stdio: 'inherit',
})
