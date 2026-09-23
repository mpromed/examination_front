import { attemptStatsByTestId } from '@/utils/testAttempts'

/**
 * Адаптивное обучение: строго линейная последовательность шагов курса
 * (course.body.adaptive.steps) — «материал → тест → материал → тест».
 *
 * Шаги материалов ссылаются на course.body.materials по material_local_id.
 * Просмотр материала отмечается в localStorage.
 */

export function getAdaptiveConfig(course) {
  const a = course?.body?.adaptive
  if (!a || !a.enabled || !Array.isArray(a.steps) || a.steps.length === 0) return null
  return a
}

/** Плоская карта inline-материалов курса: local_id → объект */
export function buildMaterialsMap(course) {
  const map = {}
  for (const m of course?.body?.materials || []) {
    if (m?.local_id) map[m.local_id] = m
  }
  return map
}

function viewedKey(courseId, userLogin) {
  const user = userLogin && String(userLogin).trim() ? String(userLogin).trim() : 'guest'
  return `courseAdaptive:viewed:${courseId}:${user}`
}

export function getViewedMaterialIds(courseId, userLogin) {
  try {
    const raw = localStorage.getItem(viewedKey(courseId, userLogin))
    const arr = JSON.parse(raw || '[]')
    return Array.isArray(arr) ? arr.map(String).filter(Boolean) : []
  } catch {
    return []
  }
}

export function markMaterialViewed(courseId, userLogin, localId) {
  const ids = new Set(getViewedMaterialIds(courseId, userLogin))
  ids.add(String(localId))
  try {
    localStorage.setItem(viewedKey(courseId, userLogin), JSON.stringify([...ids]))
  } catch { /* quota / private mode */ }
}

/**
 * @param {object} opts
 * @param {Array}  opts.steps           — course.body.adaptive.steps
 * @param {string} opts.courseId
 * @param {Array}  opts.results
 * @param {Array}  opts.viewedMaterialIds — из getViewedMaterialIds()
 * @param {object} opts.materialsMap    — из buildMaterialsMap()
 */
export function computeAdaptiveSequence({ steps, courseId, results, viewedMaterialIds, materialsMap }) {
  const stats = attemptStatsByTestId(results, courseId)
  const viewed = new Set((viewedMaterialIds || []).map(String))
  const matMap = materialsMap || {}

  const out = []
  let prevDone = true

  for (let i = 0; i < steps.length; i += 1) {
    const step = steps[i]
    const unlocked = prevDone
    let done = false
    let bestPercent = null
    let firstPercent = null
    let attempts = 0
    let bestAttempt = 0

    if (step.kind === 'material') {
      const localId = String(step.material_local_id || step.material_id || '')
      done = viewed.has(localId)
    } else if (step.kind === 'test') {
      const st = stats[step.test_id] || null
      bestPercent = st ? st.best : null
      firstPercent = st ? st.first : null
      attempts = st ? st.attempts : 0
      bestAttempt = st ? st.bestAttempt : 0

      // Шаг открывает ТОЛЬКО первая попытка: пересдача результат показывает,
      // но следующий шаг не разблокирует — иначе тест берётся перебором.
      done = firstPercent != null && step.pass_threshold != null && firstPercent >= Number(step.pass_threshold)

      if (!done && step.pass_threshold != null && Array.isArray(step.remedial_test_ids)) {
        const threshold = Number(step.pass_threshold)
        done = step.remedial_test_ids.some((rid) => {
          const r = stats[rid]
          return r != null && r.first >= threshold
        })
      }
    }

    let remedialItems = []
    if (
      step.kind === 'test' &&
      bestPercent != null &&
      Array.isArray(step.remedial_test_ids) &&
      step.remedial_test_ids.length
    ) {
      remedialItems = step.remedial_test_ids.map((rid) => {
        const r = stats[rid] || null
        return {
          test_id: rid,
          bestPercent: r ? r.best : null,
          firstPercent: r ? r.first : null,
          attempts: r ? r.attempts : 0,
          bestAttempt: r ? r.bestAttempt : 0,
          // done — «доработка уже использована» (по ней выбирается следующая),
          // passed — «зачтена», то есть первая попытка взяла порог.
          done: r != null,
          passed: r != null && step.pass_threshold != null && r.first >= Number(step.pass_threshold),
        }
      })
    }

    // Для материалов прикладываем inline-данные, чтобы не делать API-запрос
    const materialData = step.kind === 'material'
      ? matMap[step.material_local_id || ''] || null
      : null

    out.push({
      ...step,
      index: i,
      unlocked,
      done,
      bestPercent,
      firstPercent,
      attempts,
      bestAttempt,
      remedialItems,
      // удобный local_id для markMaterialViewed
      material_local_id: step.material_local_id || (step.material_id ? String(step.material_id) : undefined),
      materialData,
    })

    prevDone = unlocked && done
  }
  return out
}

export function isSequenceComplete(sequence) {
  return Array.isArray(sequence) && sequence.length > 0 && sequence.every((s) => s.done)
}
