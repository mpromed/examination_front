/**
 * База URL плеера сценариев (scenarios_front), без завершающего слэша.
 * - VITE_SCENARIO_PLAYER_ORIGIN — явно (любой стенд)
 * - в vite dev без переменной — http://localhost:5175
 * - production-сборка — https://edu.med-game.ru/front
 */
export function getScenarioPlayerOrigin() {
  const fromEnv = String(import.meta.env.VITE_SCENARIO_PLAYER_ORIGIN || '').trim()
  if (fromEnv) return fromEnv.replace(/\/$/, '')
  if (import.meta.env.DEV) return 'http://localhost:5175'
  const baseUrl = String(import.meta.env.VITE_BASE_URL || '')
  if (baseUrl.includes('https://dev2.med-game.ru/api/v1/')) return 'https://edudev.med-game.ru/front'
  return 'https://edu.med-game.ru/front'
}

/**
 * Ссылка на прохождение теста в iframe (?is_platform=true …).
 * @param {number|string} testId
 * @param {{ group_id: number|string, division_id: number|string, course_id: number|string }} q
 */
export function buildScenarioGameHashUrl(testId, q) {
  const base = getScenarioPlayerOrigin()
  const group_id = q?.group_id ?? ''
  const course_id = q?.course_id ?? ''
  // division_id передаём только если есть значение — пустой параметр путает scenarios_front
  const division_id = q?.division_id != null && q.division_id !== '' && q.division_id !== 0
    ? q.division_id
    : null
  const params = `is_platform=true&group_id=${group_id}&course_id=${course_id}`
  return `${base}/#/game/${testId}?${params}${division_id != null ? `&division_id=${division_id}` : ''}`
}
