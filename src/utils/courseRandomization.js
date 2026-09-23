/**
 * Рандомизация тестов модуля курса по правилам из course.body.randomization (конструктор).
 *
 * Логика: в каждом слоте задан пул сценариев (похожие по смыслу имена группируются в конструкторе).
 * На платформе для каждого слота из пула случайно выбирается один тест; у разных пользователей — разные наборы.
 * Выбранные id сохраняются в localStorage по ключу:
 *   courseRandomization:v1:{courseId}:{moduleId}:{userLogin|guest}:{configHash}
 * чтобы при повторном входе тот же пользователь видел те же сценарии, пока не сменят правила в конструкторе.
 *
 * Слот: либо candidate_test_ids (явный список id), либо legacy test_id_min / test_id_max.
 */

function simpleHash(str) {
  let h = 5381
  for (let i = 0; i < str.length; i += 1) {
    h = ((h << 5) + h) ^ str.charCodeAt(i)
  }
  return (h >>> 0).toString(16)
}

/** Логины: для них не применяется рандомизация по слотам — показываются все сценарии модуля по порядку. */
export const RANDOMIZATION_DISABLED_USER_LOGINS = ['cardiology2-user1']

/**
 * Когорта «весь банк»: список логинов лежит в теле курса (course.body.full_bank_logins),
 * чтобы добавлять людей через админку, без пересборки фронта.
 *
 * Такому пользователю курс показывается не очередью, а полным списком кейсов всех тем,
 * и рандомизация по слотам к нему не применяется.
 */
export function getFullBankLogins(course) {
  const list = course?.body?.full_bank_logins
  return Array.isArray(list) ? list.filter((x) => String(x || '').trim()) : []
}

export function isFullBankUser(course, userKey) {
  return isUserLoginInList(userKey, getFullBankLogins(course))
}

/** Логины: единая кнопка «Начать» у всех сценариев (временно, без «Завершен» / «Пройдите предыдущий»). */
export const UNIFORM_SCENARIO_BUTTONS_USER_LOGINS = ['cardiology2-user1']

function isUserLoginInList(userKey, list) {
  const u = String(userKey ?? '')
    .trim()
    .toLowerCase()
  if (!u) return false
  return list.some((x) => String(x).trim().toLowerCase() === u)
}

export function isRandomizationDisabledForUserLogin(userKey) {
  return isUserLoginInList(userKey, RANDOMIZATION_DISABLED_USER_LOGINS)
}

/** Слот темы, в пул которой входит этот тест (темы в конфиге не пересекаются). */
export function findSlotForTestId(config, testId) {
  if (!config || !Array.isArray(config.slots)) return null
  const id = Number(testId)
  return (
    config.slots.find((s) => (s.candidate_test_ids || []).map(Number).includes(id)) || null
  )
}

export function isUniformScenarioButtonsForUserLogin(userKey) {
  return isUserLoginInList(userKey, UNIFORM_SCENARIO_BUTTONS_USER_LOGINS)
}

export function getRandomizationConfig(course) {
  const r = course?.body?.randomization
  if (!r || !r.enabled || !r.module_id || !Array.isArray(r.slots) || r.slots.length === 0) {
    return null
  }
  return r
}

function normalizeSlotForHash(s) {
  const cand = Array.isArray(s.candidate_test_ids)
    ? [...s.candidate_test_ids]
        .map((x) => Number(x))
        .filter((x) => Number.isFinite(x) && x > 0)
        .sort((a, b) => a - b)
    : []
  return {
    order: Number(s.order) || 0,
    test_id_min: Number(s.test_id_min),
    test_id_max: Number(s.test_id_max),
    label: String(s.label || ''),
    candidate_test_ids: cand
  }
}

export function hashRandomizationConfig(config) {
  const slots = [...config.slots].map(normalizeSlotForHash).sort((a, b) => a.order - b.order)

  const stable = JSON.stringify({
    version: config.version ?? 1,
    module_id: Number(config.module_id),
    slots
  })
  return simpleHash(stable)
}

/**
 * @param {Array} moduleTests — module_tests (с .test.id)
 * @param {object} slot — слот из конфига
 */
export function buildCandidatesForSlot(moduleTests, slot) {
  const cand = Array.isArray(slot.candidate_test_ids)
    ? [...slot.candidate_test_ids]
        .map((x) => Number(x))
        .filter((x) => Number.isFinite(x) && x > 0)
    : []
  if (cand.length > 0) {
    const set = new Set(cand)
    return moduleTests.filter((mt) => set.has(mt?.test?.id))
  }
  const lo = Math.min(Number(slot.test_id_min), Number(slot.test_id_max))
  const hi = Math.max(Number(slot.test_id_min), Number(slot.test_id_max))
  return moduleTests.filter((mt) => {
    const id = mt?.test?.id
    return id >= lo && id <= hi
  })
}

export function filterModuleTestsByPickedIds(moduleTestsSorted, pickedIds) {
  const byId = new Map(moduleTestsSorted.map((mt) => [mt.test.id, mt]))
  return pickedIds.map((id) => byId.get(id)).filter(Boolean)
}

/**
 * @param {object} params
 * @param {object} params.course — объект course из currentCourse.course
 * @param {number} params.moduleId
 * @param {string} params.userKey — логин или иной стабильный идентификатор
 * @param {Array} params.moduleTestsSorted — module_tests после sort
 * @returns {{ active: boolean, pickedIds: number[]|null, warnings: string[], usedFallback: boolean }}
 */
export function resolveRandomizedTests({ course, moduleId, userKey, moduleTestsSorted }) {
  const config = getRandomizationConfig(course)
  if (!config || Number(config.module_id) !== Number(moduleId)) {
    return { active: false, pickedIds: null, warnings: [], usedFallback: false }
  }

  if (isRandomizationDisabledForUserLogin(userKey) || isFullBankUser(course, userKey)) {
    return { active: false, pickedIds: null, warnings: [], usedFallback: false }
  }

  const slots = [...config.slots].sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0))
  const warnings = []

  for (let i = 0; i < slots.length; i += 1) {
    const slot = slots[i]
    const candidates = buildCandidatesForSlot(moduleTestsSorted, slot)
    if (candidates.length === 0) {
      const cand = Array.isArray(slot.candidate_test_ids) ? slot.candidate_test_ids.filter(Boolean) : []
      if (cand.length > 0) {
        warnings.push(
          `Рандомизация отключена: в слоте ${i + 1} выбранные сценарии не входят в этот модуль курса (проверьте состав модуля).`
        )
      } else {
        warnings.push(
          `Рандомизация отключена: в слоте ${i + 1} нет тестов в диапазоне id ${slot.test_id_min}–${slot.test_id_max}.`
        )
      }
    }
  }

  if (warnings.length > 0) {
    return { active: false, pickedIds: null, warnings, usedFallback: true }
  }

  const configHash = hashRandomizationConfig(config)
  const safeUser = userKey && String(userKey).trim() ? String(userKey).trim() : 'guest'
  const storageKey = `courseRandomization:v1:${course.id}:${moduleId}:${safeUser}:${configHash}`

  let stored = null
  try {
    stored = JSON.parse(localStorage.getItem(storageKey) || 'null')
  } catch {
    stored = null
  }

  if (
    stored &&
    Array.isArray(stored.picked_test_ids) &&
    stored.picked_test_ids.length === slots.length
  ) {
    const valid = stored.picked_test_ids.every((id, idx) => {
      const slot = slots[idx]
      const candidates = buildCandidatesForSlot(moduleTestsSorted, slot)
      const ids = new Set(candidates.map((c) => c.test.id))
      return ids.has(id)
    })
    if (valid) {
      return {
        active: true,
        pickedIds: stored.picked_test_ids,
        warnings: [],
        usedFallback: false
      }
    }
  }

  const picked_test_ids = []
  for (const slot of slots) {
    const candidates = buildCandidatesForSlot(moduleTestsSorted, slot)
    const pick = candidates[Math.floor(Math.random() * candidates.length)]
    picked_test_ids.push(pick.test.id)
  }

  try {
    localStorage.setItem(storageKey, JSON.stringify({ picked_test_ids }))
  } catch {
    /* quota / private mode */
  }

  return {
    active: true,
    pickedIds: picked_test_ids,
    warnings: [],
    usedFallback: false
  }
}
