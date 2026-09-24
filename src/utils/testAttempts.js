/**
 * Попытки прохождения тестов курса — из сессий (user/results).
 *
 * Зачёт идёт по ПЕРВОЙ попытке: иначе тест можно закрыть перебором — провалить,
 * запомнить правильные ответы и пройти заново. Лучший результат при этом не
 * теряется: он показывается в истории с номером попытки, но шаг не открывает.
 */

/**
 * @param {Array} results   — сессии из user/results
 * @param {number|string} courseId
 * @returns {Object} test_id → { first, best, last, bestAttempt, attempts }
 */
export function attemptStatsByTestId(results, courseId) {
  const byTest = {}

  for (const s of results || []) {
    if (Number(s?.course_id) !== Number(courseId)) continue
    if (!s?.is_complete) continue
    const right = Number(s.right_answers) || 0
    const wrong = Number(s.wrong_answers) || 0
    const total = right + wrong
    // Сессия без единого ответа — не попытка: так открытый и закрытый тест
    // не превращался бы в «первую попытку на 0%».
    if (total === 0) continue

    const list = byTest[s.test_id] || (byTest[s.test_id] = [])
    list.push({
      pct: (right / total) * 100,
      right,
      wrong,
      at: Date.parse(s.created_at || s.finished_at || '') || 0,
      id: Number(s.id) || 0,
    })
  }

  const out = {}
  for (const tid of Object.keys(byTest)) {
    const list = byTest[tid].sort((a, b) => a.at - b.at || a.id - b.id)
    let best = list[0].pct
    let bestAttempt = 1
    for (let i = 1; i < list.length; i += 1) {
      if (list[i].pct > best) {
        best = list[i].pct
        bestAttempt = i + 1
      }
    }
    out[tid] = {
      first: list[0].pct,
      firstRight: list[0].right,
      firstWrong: list[0].wrong,
      best,
      last: list[list.length - 1].pct,
      bestAttempt,
      attempts: list.length,
      // Все попытки по порядку — нужны и проценты, и время: на каком месте
      // человек взял порог и была ли эта пересдача до того, как он прошёл все
      // кейсы темы, или после.
      log: list.map((x) => ({ pct: x.pct, at: x.at, id: x.id })),
    }
  }
  return out
}

/** Зачётный процент — первой попытки. */
export function creditedPercent(stats, testId) {
  const s = stats?.[testId]
  return s ? s.first : null
}
