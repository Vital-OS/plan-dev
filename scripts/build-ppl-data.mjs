#!/usr/bin/env node
/* eslint-env node */
// Generiert Push-, Pull- und Legs-Listen aus bestätigten Katalogeinträgen.
import { writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { KB_DIR } from './lib/kb-dir.mjs'
import { readReviewedExercises } from './lib/reviewed-exercises.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = join(__dirname, '..')
const EXERCISES_DIR = join(KB_DIR, 'exercises')
const OUT_DIR = join(REPO_ROOT, 'src/lib/db/firestore')

// Kategorie -> Split-Bucket. Alles andere (core, strength, stretching, ...)
// gehört zu keinem der drei Split-Tage und wird ausgelassen.
const CATEGORY_TO_BUCKET = {
  push: 'push',
  pull: 'pull',
  squat: 'legs',
  lunge: 'legs',
  legs: 'legs',
}

const EXPORT_FIELDS = [
  'exercise_id',
  'id',
  'display_name',
  'name',
  'german',
  'english',
  'category',
  'movement_pattern',
  'movements',
  'equipment',
  'primary_muscles',
  'secondary_muscles',
  'stabilizers',
  'tags',
  'wger_id',
  'yuhonas_id',
]

function slim(exercise) {
  const out = {}
  for (const field of EXPORT_FIELDS) {
    const value = exercise[field]
    if (value !== undefined && value !== null && value !== '' && !(Array.isArray(value) && value.length === 0)) {
      out[field] = value
    }
  }
  out.id = exercise.exercise_id || exercise.id
  return out
}

const buckets = { push: new Map(), pull: new Map(), legs: new Map() }

for (const exercise of readReviewedExercises(EXERCISES_DIR)) {
  const bucket =
    CATEGORY_TO_BUCKET[
      String(exercise.category || '')
        .trim()
        .toLowerCase()
    ]
  if (bucket) buckets[bucket].set(exercise.exercise_id || exercise.id, slim(exercise))
}

const banner = `// AUTO-GENERATED — nicht manuell editieren.
// Quelle: bestätigte Übungen aus der Fitness-KB, gruppiert nach category.
// Neu erzeugen: npm run build:ppl-data (läuft automatisch via build:kb-data).
`

function writeBucket(name, exportName) {
  const list = [...buckets[name].values()].sort((a, b) =>
    (a.display_name || a.id).localeCompare(b.display_name || b.id),
  )
  const outFile = join(OUT_DIR, `${name}.generated.js`)
  const out = `${banner}
export const ${exportName} = ${JSON.stringify(list, null, 2)};

export default ${exportName};
`
  writeFileSync(outFile, out)
  console.log(`${relative(REPO_ROOT, outFile)} geschrieben: ${list.length} Übungen.`)
}

writeBucket('push', 'PUSH_EXERCISES')
writeBucket('pull', 'PULL_EXERCISES')
writeBucket('legs', 'LEGS_EXERCISES')
