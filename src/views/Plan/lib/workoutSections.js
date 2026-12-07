export const WORKOUT_SECTIONS = [
  { id: 'warmup', label: 'Allgemeines Warm-up', shortLabel: 'Warm-up' },
  { id: 'activation', label: 'Aktivierung / Mobilität', shortLabel: 'Aktivierung' },
  { id: 'primer', label: 'Primer', shortLabel: 'Primer' },
  { id: 'main', label: 'Hauptübungen', shortLabel: 'Hauptteil' },
  { id: 'accessory', label: 'Ergänzungsübungen', shortLabel: 'Ergänzung' },
  { id: 'finisher', label: 'Abschluss', shortLabel: 'Abschluss' },
];

export const DEFAULT_WORKOUT_SECTION = 'main';

export function exercisesBySection(exercises = []) {
  const knownSections = new Set(WORKOUT_SECTIONS.map((section) => section.id));
  return WORKOUT_SECTIONS
    .map((section) => ({
      ...section,
      exercises: exercises.filter((exercise) => {
        const exerciseSection = knownSections.has(exercise.section) ? exercise.section : DEFAULT_WORKOUT_SECTION;
        return exerciseSection === section.id;
      }),
    }))
    .filter((section) => section.exercises.length > 0);
}

export function orderExercises(exercises = []) {
  return exercisesBySection(exercises).flatMap((section) => section.exercises);
}
