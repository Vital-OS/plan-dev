import { spawnSync } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const cwd = resolve(dirname(fileURLToPath(import.meta.url)), '../training/6pack')
for (const script of [
  'build-data.mjs',
  'scripts/test-video-cache.mjs',
  'scripts/test-exercise-details.mjs',
  'scripts/test-exercise-video.mjs',
  'scripts/test-skills.mjs',
]) {
  const result = spawnSync(process.execPath, [script], { cwd, stdio: 'inherit' })
  if (result.status !== 0) process.exit(result.status || 1)
}
