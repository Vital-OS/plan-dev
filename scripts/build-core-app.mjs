// Independent standalone releases from the one Fitness-owned training source.
import { spawnSync } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const source = resolve(root, 'training/6pack')
const app = process.argv[2]
if (!['6pack', 'skills'].includes(app)) throw new Error('Choose 6pack or skills')
function run(args, cwd = source) {
  const result = spawnSync(process.execPath, args, { cwd, stdio: 'inherit' })
  if (result.status !== 0) process.exit(result.status || 1)
}
run(['build-data.mjs'])
run([resolve(root, 'node_modules/vite/bin/vite.js'), 'build', ...(app === 'skills' ? ['--mode', 'skills'] : [])])
run(
  [
    resolve(source, 'scripts/mini-app-shell/cli.mjs'),
    'stamp',
    app === 'skills' ? '../dist-skills' : 'dist',
    '--app',
    app,
  ],
  app === 'skills' ? resolve(source, 'skills') : source,
)
