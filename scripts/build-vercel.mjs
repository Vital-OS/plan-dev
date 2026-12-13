// One Vercel deployment: Plan plus the independently built training apps.
import { spawnSync } from 'node:child_process'
import { cpSync, copyFileSync, mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { mkdtempSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const env = { ...process.env }
const sourceDir = process.env.VERCEL ? mkdtempSync(resolve(tmpdir(), 'plan-vercel-')) : null
function run(command, args, cwd = root) {
  const result = spawnSync(command, args, { cwd, env, stdio: 'inherit' })
  if (result.status !== 0) process.exit(result.status || 1)
}
function checkout(name, repo, refFile) {
  const dir = resolve(sourceDir, name)
  const ref = readFileSync(resolve(root, refFile), 'utf8').trim()
  if (!/^([a-f0-9]{40}|[A-Za-z0-9][A-Za-z0-9._/-]*)$/.test(ref))
    throw new Error(`Expected pinned SHA or branch in ${refFile}`)
  mkdirSync(dir, { recursive: true })
  if (!existsSync(resolve(dir, '.git'))) run('git', ['init', '--quiet'], dir)
  run('git', ['fetch', '--depth=1', `https://github.com/${repo}.git`, ref], dir)
  run('git', ['checkout', '--detach', 'FETCH_HEAD'], dir)
  return dir
}
// Hosted builds have no sibling checkouts. Fetch only the public pinned sources.
if (process.env.VERCEL) {
  if (!existsSync(resolve(root, 'training/6pack/build-data.mjs'))) {
    run('git', ['submodule', 'update', '--init', '--depth', '1', 'training/6pack'])
  }
  run('pnpm', ['install', '--ignore-scripts', '--frozen-lockfile'], resolve(root, 'training/6pack'))
  env.FITNESS_ROOT = checkout('fitness', 'Vital-OS/fitness-dev', 'fitness.ref')
  env.FITNESS_KB_DIR = checkout('kb', 'nimmsel23/fitness', 'fitness-kb.ref')
  const ref = readFileSync(resolve(root, 'yuhonas.ref'), 'utf8').trim()
  if (!/^[a-f0-9]{40}$/.test(ref)) throw new Error('Expected pinned SHA in yuhonas.ref')
  const response = await fetch(`https://raw.githubusercontent.com/yuhonas/free-exercise-db/${ref}/dist/exercises.json`)
  if (!response.ok) throw new Error(`Exercise source HTTP ${response.status}`)
  const exercises = await response.text()
  if (!Array.isArray(JSON.parse(exercises))) throw new Error('Invalid exercise source')
  for (const owner of [root, env.FITNESS_KB_DIR]) {
    const target = resolve(owner, 'vendor/free-exercise-db/dist')
    mkdirSync(target, { recursive: true })
    writeFileSync(resolve(target, 'exercises.json'), exercises)
  }
}
const node = process.execPath
const vite = resolve(root, 'node_modules/vite/bin/vite.js')
run(node, ['scripts/exercise-data.mjs'])
run(node, ['scripts/build-coaching-notes.mjs'])
run(node, ['training/6pack/build-data.mjs'])
run(node, [vite, 'build', '--mode', 'plan', '--outDir', 'dist-plan'])
run(node, ['scripts/prepare-plan-dist.mjs'])
run(node, ['scripts/mini-app-shell/cli.mjs', 'stamp', 'dist-plan', '--app', 'plan'])
for (const app of ['6pack', 'skills']) run(node, ['scripts/build-core-app.mjs', app])
const training = resolve(root, 'training/6pack')
run(node, [vite, 'build', '--mode', 'video-control'], training)
for (const [source, target] of [
  ['dist', '6pack'],
  ['dist-skills', 'skills'],
  ['dist-video-control', 'videos'],
]) {
  cpSync(resolve(training, source), resolve(root, 'dist-plan', target), { recursive: true })
}
copyFileSync(resolve(root, 'dist-plan/videos/video-control.html'), resolve(root, 'dist-plan/videos/index.html'))
console.log('Vercel bundle: Plan /, 6Pack /6pack/, Core Skills /skills/, Video-Control /videos/')
