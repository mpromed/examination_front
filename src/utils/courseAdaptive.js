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
 * Порог темы. Не задан — значит требования к проценту нет и тему закрывает сам
 * факт прохождения кейса: иначе шаг без порога запер бы курс навсегда.
 */
export function passThreshold(step) {
  const raw = Number(step?.pass_threshold)
  return Number.isFinite(raw) ? raw : 0
}

/** Кейсы темы по порядку прохождения: главный, затем доработки. Без повторов. */
export function themeTestIds(step) {
  const out = []
  for (const raw of [step?.test_id, ...(step?.remedial_test_ids || [])]) {
    const id = Number(raw)
    if (!Number.isFinite(id) || out.includes(id)) continue
    out.push(id)
  }
  return out
}

function attemptLog(stat) {
  return stat && Array.isArray(stat.log) ? stat.log : []
}

/** Попытка a позже попытки b? Одинаковое время разводим по номеру сессии. */
function isLater(a, b) {
  if (!b) return true
  if (!a) return false
  return a.at !== b.at ? a.at > b.at : a.id > b.id
}

/**
 * Момент, когда тема исчерпалась, — последняя из первых попыток по её кейсам.
 * null, если хоть один кейс человек ещё не открывал.
 */
function exhaustionPoint(themeIds, stats) {
  let point = null
  for (const id of themeIds) {
    const first = attemptLog(stats[id])[0]
    if (!first) return null
    if (isLater(first, point)) point = first
  }
  return point
}

/**
 * Номер зачётной попытки кейса (с единицы), 0 — зачёта нет.
 *
 * Зачёт даёт первая попытка. Пересдача — только на втором круге и только та,
 * что сделана после того, как человек прошёл все кейсы темы: смысл адаптивного
 * курса в том, что на ту же тему даётся ДРУГОЙ кейс, а не те же вопросы ещё раз.
 * Пересдать кейс раньше никто не мешает, но в зачёт это не идёт.
 */
function creditedAttempt(stat, threshold, secondRoundPoint) {
  const log = attemptLog(stat)
  if (!log.length) return 0
  if (log[0].pct >= threshold) return 1
  if (!secondRoundPoint) return 0
  for (let i = 1; i < log.length; i += 1) {
    if (log[i].pct >= threshold && isLater(log[i], secondRoundPoint)) return i + 1
  }
  return 0
}

/**
 * Кейс темы, который человек проходил реже других: с него продолжается второй
 * круг. При равенстве попыток берётся тот, что раньше в теме, — так человек и
 * идёт по кругу, а не упирается в один и тот же кейс.
 */
function fewestAttemptsTestId(themeIds, stats) {
  let pickedId = null
  let pickedCount = Infinity
  for (const id of themeIds) {
    const count = stats[id] ? stats[id].attempts : 0
    if (count < pickedCount) {
      pickedCount = count
      pickedId = id
    }
  }
  return pickedId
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
    let threshold = null
    // Второй круг темы: все её кейсы пройдены и все провалены.
    let secondRound = false
    // Кейс, который предлагается пройти на втором круге.
    let retryTestId = null
    // Момент, когда тема исчерпалась: пересдачи после него идут в зачёт.
    let point = null
    // Чем тема закрыта: { test_id, attempt } — номер попытки с единицы.
    let creditedBy = null
    // Проценты всех попыток по порядку — «Истории» нужен средний балл по ним,
    // а не только по первым.
    let percents = []

    if (step.kind === 'material') {
      const localId = String(step.material_local_id || step.material_id || '')
      done = viewed.has(localId)
    } else if (step.kind === 'test') {
      threshold = passThreshold(step)
      const themeIds = themeTestIds(step)
      const st = stats[step.test_id] || null
      bestPercent = st ? st.best : null
      firstPercent = st ? st.first : null
      attempts = st ? st.attempts : 0
      bestAttempt = st ? st.bestAttempt : 0
      percents = st ? st.log.map((x) => x.pct) : []

      // Шаг открывает ТОЛЬКО первая попытка — по главному кейсу темы или по любой
      // её доработке: иначе тест берётся перебором.
      for (const id of themeIds) {
        const s = stats[id]
        if (s && s.first >= threshold) {
          creditedBy = { test_id: id, attempt: 1 }
          break
        }
      }

      // Все кейсы темы пройдены, и ни один не взят с первой попытки — идти дальше
      // не с чем, а курс линейный: человек оказался бы в тупике. Поэтому тема
      // уходит на второй круг: её закрывает пересдача выше порога, сделанная
      // после того, как все кейсы темы уже были пройдены.
      point = exhaustionPoint(themeIds, stats)
      if (!creditedBy && themeIds.length && point) {
        secondRound = true
        for (const id of themeIds) {
          const n = creditedAttempt(stats[id], threshold, point)
          if (n > 0) {
            creditedBy = { test_id: id, attempt: n }
            break
          }
        }
        if (!creditedBy) retryTestId = fewestAttemptsTestId(themeIds, stats)
      }

      done = creditedBy != null
    }

    // Доработка существует только как следствие проваленного теста темы: пока
    // кейс темы не пройден с первой попытки, доработок нет — ни в очереди, ни в
    // статистике. Показываются они дальше только те, по которым есть попытка.
    const mainFailed =
      step.kind === 'test' &&
      firstPercent != null &&
      firstPercent < threshold

    let remedialItems = []
    if (
      mainFailed &&
      Array.isArray(step.remedial_test_ids) &&
      step.remedial_test_ids.length
    ) {
      remedialItems = step.remedial_test_ids.map((rid) => {
        const r = stats[rid] || null
        const passAt = creditedAttempt(r, threshold, secondRound ? point : null)
        const passed = passAt > 0
        return {
          test_id: rid,
          bestPercent: r ? r.best : null,
          firstPercent: r ? r.first : null,
          attempts: r ? r.attempts : 0,
          bestAttempt: r ? r.bestAttempt : 0,
          percents: r ? r.log.map((x) => x.pct) : [],
          // done — «доработка уже использована» (по ней выбирается следующая),
          // passed — «зачтена».
          done: r != null,
          passed,
          passAttempt: passed ? passAt : 0,
          secondRound,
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
      percents,
      remedialItems,
      secondRound,
      retryTestId,
      creditedBy,
      passAttempt: creditedBy && Number(creditedBy.test_id) === Number(step.test_id) ? creditedBy.attempt : 0,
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
