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

function bestPercentByTestId(results, courseId) {
  const best = {}
  for (const s of results || []) {
    if (Number(s?.course_id) !== Number(courseId)) continue
    if (!s?.is_complete) continue
    const right = Number(s.right_answers) || 0
    const wrong = Number(s.wrong_answers) || 0
    const total = right + wrong
    if (total === 0) continue
    const pct = (right / total) * 100
    const tid = s.test_id
    if (best[tid] == null || pct > best[tid]) best[tid] = pct
  }
  return best
}

function viewedKey(courseId, userLogin, resetCounter) {
  const user = userLogin && String(userLogin).trim() ? String(userLogin).trim() : 'guest'
  const rc = Number(resetCounter) || 0
  return `courseAdaptive:viewed:${courseId}:${user}:r${rc}`
}

/** Удаляет orphan-ключи прошлых reset_counter версий, чтобы localStorage не разрастался. */
function pruneOldKeys(prefix, currentKey) {
  try {
    for (let i = localStorage.length - 1; i >= 0; i -= 1) {
      const k = localStorage.key(i)
      if (k && k.startsWith(prefix) && k !== currentKey) {
        localStorage.removeItem(k)
      }
    }
  } catch { /* private mode */ }
}

export function getCourseResetCounter(course) {
  const rc = course?.body?.reset_counter
  return Number(rc) || 0
}

export function getViewedMaterialIds(courseId, userLogin, resetCounter) {
  try {
    const raw = localStorage.getItem(viewedKey(courseId, userLogin, resetCounter))
    const arr = JSON.parse(raw || '[]')
    return Array.isArray(arr) ? arr.map(String).filter(Boolean) : []
  } catch {
    return []
  }
}

export function markMaterialViewed(courseId, userLogin, localId, resetCounter) {
  const key = viewedKey(courseId, userLogin, resetCounter)
  const ids = new Set(getViewedMaterialIds(courseId, userLogin, resetCounter))
  ids.add(String(localId))
  try {
    localStorage.setItem(key, JSON.stringify([...ids]))
    const user = userLogin && String(userLogin).trim() ? String(userLogin).trim() : 'guest'
    pruneOldKeys(`courseAdaptive:viewed:${courseId}:${user}:r`, key)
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
  const best = bestPercentByTestId(results, courseId)
  const viewed = new Set((viewedMaterialIds || []).map(String))
  const matMap = materialsMap || {}

  const out = []
  let prevDone = true

  for (let i = 0; i < steps.length; i += 1) {
    const step = steps[i]
    const unlocked = prevDone
    let done = false
    let bestPercent = null

    if (step.kind === 'material') {
      const localId = String(step.material_local_id || step.material_id || '')
      done = viewed.has(localId)
    } else if (step.kind === 'test') {
      bestPercent = best[step.test_id] != null ? best[step.test_id] : null
      done = bestPercent != null && step.pass_threshold != null && bestPercent >= Number(step.pass_threshold)

      if (!done && step.pass_threshold != null && Array.isArray(step.remedial_test_ids)) {
        const threshold = Number(step.pass_threshold)
        done = step.remedial_test_ids.some((rid) => {
          const rPct = best[rid]
          return rPct != null && rPct >= threshold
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
        const rPct = best[rid] != null ? best[rid] : null
        const threshold = Number(step.pass_threshold)
        return {
          test_id: rid,
          bestPercent: rPct,
          pass_threshold: step.pass_threshold,
          done: rPct != null && !isNaN(threshold) && rPct >= threshold,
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
