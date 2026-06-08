/**
 * Адаптивное обучение: строго линейная последовательность шагов курса
 * (course.body.adaptive.steps) — «материал → тест → материал → тест».
 *
 * Шаг открывается, когда предыдущий пройден:
 *   - material: просмотрен (флаг в localStorage);
 *   - test: сдан на ≥ pass_threshold % (лучшая завершённая сессия).
 *
 * Прогресс по тестам берётся из сессий пользователя (GET user/results),
 * по материалам — из localStorage (просмотр отмечается на клиенте).
 */

export function getAdaptiveConfig(course) {
  const a = course?.body?.adaptive
  if (!a || !a.enabled || !Array.isArray(a.steps) || a.steps.length === 0) {
    return null
  }
  return a
}

/** Лучший процент сдачи по каждому тесту курса из завершённых сессий. */
function bestPercentByTestId(results, courseId) {
  const best = {}
  for (const s of results || []) {
    if (Number(s?.course_id) !== Number(courseId)) continue
    if (!s?.is_complete) continue
    const right = Number(s.right_answers) || 0
    const wrong = Number(s.wrong_answers) || 0
    const total = right + wrong
    const pct = total > 0 ? (right / total) * 100 : 0
    const tid = s.test_id
    if (best[tid] == null || pct > best[tid]) best[tid] = pct
  }
  return best
}

/** Ключ localStorage для просмотренных материалов курса конкретным пользователем. */
export function viewedMaterialsStorageKey(courseId, userLogin) {
  const user = userLogin && String(userLogin).trim() ? String(userLogin).trim() : 'guest'
  return `courseAdaptive:viewed:${courseId}:${user}`
}

export function getViewedMaterialIds(courseId, userLogin) {
  try {
    const raw = localStorage.getItem(viewedMaterialsStorageKey(courseId, userLogin))
    const arr = JSON.parse(raw || '[]')
    return Array.isArray(arr) ? arr.map((x) => Number(x)).filter(Boolean) : []
  } catch {
    return []
  }
}

export function markMaterialViewed(courseId, userLogin, materialId) {
  const ids = new Set(getViewedMaterialIds(courseId, userLogin))
  ids.add(Number(materialId))
  try {
    localStorage.setItem(viewedMaterialsStorageKey(courseId, userLogin), JSON.stringify([...ids]))
  } catch {
    /* quota / private mode */
  }
}

/**
 * Вычислить состояние линейной последовательности.
 * @returns {Array<{kind, index, unlocked, done, material_id?, test_id?, pass_threshold?, bestPercent}>}
 *   unlocked — шаг доступен (все предыдущие пройдены); done — текущий шаг пройден.
 *   Платформа показывает только шаги с unlocked === true.
 */
export function computeAdaptiveSequence({ steps, courseId, results, viewedMaterialIds }) {
  const best = bestPercentByTestId(results, courseId)
  const viewed = new Set((viewedMaterialIds || []).map((x) => Number(x)))

  const out = []
  let prevDone = true
  for (let i = 0; i < steps.length; i += 1) {
    const step = steps[i]
    const unlocked = prevDone
    let done = false
    let bestPercent = null

    if (step.kind === 'material') {
      done = viewed.has(Number(step.material_id))
    } else if (step.kind === 'test') {
      bestPercent = best[step.test_id] != null ? best[step.test_id] : null
      done = bestPercent != null && bestPercent >= Number(step.pass_threshold || 0)
    }

    // Доработки: показываются рядом с родительским тестом в том же блоке.
    let remedialItems = []
    if (
      step.kind === 'test' &&
      unlocked &&
      !done &&
      bestPercent != null &&
      Array.isArray(step.remedial_test_ids) &&
      step.remedial_test_ids.length
    ) {
      remedialItems = step.remedial_test_ids.map((rid) => ({
        test_id: rid,
        bestPercent: best[rid] != null ? best[rid] : null,
        done: best[rid] != null,
      }))
    }

    out.push({ ...step, index: i, unlocked, done, bestPercent, remedialItems })

    prevDone = unlocked && done
  }
  return out
}

/** Завершена ли вся последовательность. */
export function isSequenceComplete(sequence) {
  return Array.isArray(sequence) && sequence.length > 0 && sequence.every((s) => s.done)
}
