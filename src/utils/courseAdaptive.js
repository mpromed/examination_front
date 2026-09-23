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
/**
 * @param {object} opts
 * @param {Array}  [opts.pickedMainByTestId] — «какой кейс темы показать»: map исходный test_id шага →
 *        выбранный для этого пользователя. Остальные кейсы темы остаются доработками.
 */
/**
 * Тема — это главный кейс шага плюс его доработки. Если для пользователя выбран другой
 * кейс темы, он становится главным, а прежний главный уходит в доработки: состав темы
 * не меняется, меняется только точка входа.
 */
function applyPickedMain(step, pickedMainByTestId) {
  if (!pickedMainByTestId || step.kind !== 'test') return step
  const picked = Number(pickedMainByTestId[step.test_id])
  if (!Number.isFinite(picked) || picked === Number(step.test_id)) return step
  const pool = [Number(step.test_id), ...(step.remedial_test_ids || []).map(Number)]
  if (!pool.includes(picked)) return step
  return {
    ...step,
    test_id: picked,
    remedial_test_ids: pool.filter((id) => id !== picked),
  }
}

export function computeAdaptiveSequence({ steps, courseId, results, viewedMaterialIds, materialsMap, pickedMainByTestId }) {
  const stats = attemptStatsByTestId(results, courseId)
  const viewed = new Set((viewedMaterialIds || []).map(String))
  const matMap = materialsMap || {}

  const out = []
  let prevDone = true

  for (let i = 0; i < steps.length; i += 1) {
    const step = applyPickedMain(steps[i], pickedMainByTestId)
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

    // Доработки, по которым есть попытки, — для истории. Тема может быть закрыта
    // доработкой, а «свой» кейс темы так и остаться неначатым; без этого списка такая
    // попытка нигде не показывалась, хотя шаг по ней зачтён.
    let attemptedRemedials = []
    if (step.kind === 'test' && Array.isArray(step.remedial_test_ids)) {
      attemptedRemedials = step.remedial_test_ids
        .filter((rid) => stats[rid])
        .map((rid) => {
          const r = stats[rid]
          return {
            test_id: rid,
            bestPercent: r.best,
            firstPercent: r.first,
            attempts: r.attempts,
            bestAttempt: r.bestAttempt,
            done: true,
            passed: step.pass_threshold != null && r.first >= Number(step.pass_threshold),
          }
        })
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
      attemptedRemedials,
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
