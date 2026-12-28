#!/usr/bin/env node
/* eslint-env node */
// Plan-Katalog aus dem gepinnten Free Exercise DB-Submodul.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { applyExternalCorrection, loadCorrectionIndex } from './lib/external-corrections.mjs'
import { KB_DIR } from './lib/kb-dir.mjs'
import { readReviewedExercises } from './lib/reviewed-exercises.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = join(__dirname, '..')
const YUHONAS_JSON = join(REPO_ROOT, 'vendor/free-exercise-db/dist/exercises.json')
const OUT_FILE = join(REPO_ROOT, 'src/lib/db/firestore/exerciseBulkData.generated.js')

function fromYuhonasRaw(item) {
  const id = item?.id
  const name = item?.name
  if (!id || !name) return null
  return {
    exercise_id: `yuhonas_${String(id).toLowerCase().replace(/ /g, '_')}`,
    display_name: name,
    english: name,
    category: item.category || 'other',
    primary_muscles: item.primaryMuscles || [],
    secondary_muscles: item.secondaryMuscles || [],
    equipment: item.equipment ? [item.equipment] : [],
    coaching_notes: item.instructions || [],
    original_description: item.instructions || [],
    instructions: item.instructions || [],
    images: item.images || [],
    tags: ['bulk_import', 'yuhonas'],
    yuhonas_id: id,
  }
}

if (!existsSync(YUHONAS_JSON)) {
  throw new Error(
    `Yuhonas-Katalog fehlt: ${YUHONAS_JSON}\nAuschecken mit: git submodule update --init vendor/free-exercise-db`,
  )
}
const corrections = loadCorrectionIndex(KB_DIR)
const exercises = JSON.parse(readFileSync(YUHONAS_JSON, 'utf-8'))
  .map(fromYuhonasRaw)
  .filter(Boolean)
  .map((ex) => applyExternalCorrection(ex, corrections))

const reviewed = readReviewedExercises(join(KB_DIR, 'exercises'))

const banner = `// AUTO-GENERATED — nicht manuell editieren.
// Quellen: Yuhonas-Submodul und bestätigte Fitness-KB-Übungen
`

writeFileSync(
  OUT_FILE,
  `${banner}
export const EXERCISE_BULK_DATA = ${JSON.stringify(exercises, null, 2)};

export const EXPERT_EXERCISES = ${JSON.stringify(reviewed, null, 2)};

export default EXERCISE_BULK_DATA;
`,
)
console.log(
  `exerciseBulkData.generated.js geschrieben: ${exercises.length} Yuhonas-Übungen, ${reviewed.length} bestätigte Übungen.`,
)
