import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { load } from 'js-yaml'

export function readReviewedExercises(directory) {
  const exercises = new Map()
  function visit(path) {
    for (const entry of readdirSync(path, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const file = join(path, entry.name)
      if (entry.isDirectory()) {
        visit(file)
      } else if (entry.isFile() && entry.name.endsWith('.yml') && !entry.name.startsWith('unreviewed_')) {
        const records = load(readFileSync(file, 'utf8'))?.exercises
        if (!Array.isArray(records)) continue
        for (const exercise of records) {
          const id = exercise?.exercise_id || exercise?.id
          if (id && exercise.review_state?.status === 'approved' && !exercises.has(id)) {
            exercises.set(id, exercise)
          }
        }
      }
    }
  }
  visit(directory)
  return [...exercises.values()]
}
