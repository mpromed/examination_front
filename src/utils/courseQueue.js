/**
 * Текущий шаг курса — первый незавершённый в линейной очереди.
 * Пройденные шаги в рабочую область не попадают.
 */
export function getCurrentStep(sequence) {
  if (!Array.isArray(sequence) || !sequence.length) return null
  if (sequence.every((s) => s.done)) return null
  return sequence.find((s) => s.unlocked && !s.done) || null
}

export function stepTransitionKey(step) {
  if (!step) return 'none'
  if (step.kind === 'material') return `material-${step.local_id || step.material_local_id || step.material_id}`
  return `test-${step.test_id}`
}
