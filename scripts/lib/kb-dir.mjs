// Einzige Stelle, die weiß, wo die Fitness-KB (fitness/catalog/kb) liegt.
// Reihenfolge: FITNESS_KB_DIR (explizit) → coach-dev (Python-Backend, aktuellste KB)
// → fitness-dev / .fitness-dev (CI-Checkout). Später ersetzbar durch `fitness kb path`.
import { existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const rel = 'fitness/catalog/kb'
const candidates = [
  process.env.FITNESS_KB_DIR,
  // Lokale KB-Ablage (SOT-Spiegel von nimmsel23/fitness) — greift, wenn die
  // Submodul-Pins in den Geschwister-Checkouts nicht ausgecheckt sind.
  join(process.env.HOME || '', '.local', 'fitness', 'backend', 'catalog', 'kb'),
  join(root, '..', 'coach-dev', rel),
  join(root, '..', 'fitness-dev', rel),
  // Meta-Repo ~/vitalos: Nachbar heißt fitness-app (nicht fitness-dev)
  join(root, '..', 'fitness-app', rel),
  // Meta-Repo ~/vitalos seit Apps-Layout (2026-12-04): Nachbar ist apps/fitness.
  // Der Product-Check mountet die KB per Symlink genau dorthin.
  join(root, '..', 'fitness', rel),
  // coach-dev nested: modules/plan → ../../fitness/catalog/kb bzw. ../../.fitness-dev/...
  join(root, '..', '..', rel),
  join(root, '..', '..', '.fitness-dev', rel),
  join(root, '.fitness-dev', rel),
].filter(Boolean)

// Leere Submodul-Pins (gitlink ohne Checkout) sind keine KB.
import { readdirSync } from 'node:fs'
const hasContent = (c) => {
  try {
    return existsSync(c) && readdirSync(c).length > 0
  } catch {
    return false
  }
}
export const KB_DIR = candidates.find(hasContent) ?? null
if (!KB_DIR) {
  throw new Error(`Fitness-KB nicht gefunden. FITNESS_KB_DIR setzen. Gesucht:\n  ${candidates.join('\n  ')}`)
}
