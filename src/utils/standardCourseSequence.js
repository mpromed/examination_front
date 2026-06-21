/**
 * Линейная очередь шагов для обычных курсов.
 * Материалы хранятся в course.body.materials (плоский список, единый источник для стандартного
 * и адаптивного режимов). Ссылки на модули — в course.body.standard_materials[module_id].
 * Материалы модуля идут перед тестами того же модуля.
 */

// ─── Просмотренные материалы (localStorage) ──────────────────────────────────

function viewedKey(courseId, userLogin, resetCounter) {
  const u = userLogin && String(userLogin).trim() ? String(userLogin).trim() : 'guest'
  const rc = Number(resetCounter) || 0
  return `standardCourse:viewed:${courseId}:${u}:r${rc}`
}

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

export function getViewedStandardMaterials(courseId, userLogin, resetCounter) {
  try {
    const raw = localStorage.getItem(viewedKey(courseId, userLogin, resetCounter))
    const arr = JSON.parse(raw || '[]')
    return new Set(Array.isArray(arr) ? arr.map(String) : [])
  } catch {
    return new Set()
  }
}

export function markStandardMaterialViewed(courseId, userLogin, localId, resetCounter) {
  const key = viewedKey(courseId, userLogin, resetCounter)
  const set = getViewedStandardMaterials(courseId, userLogin, resetCounter)
  set.add(String(localId))
  try {
    localStorage.setItem(key, JSON.stringify([...set]))
    const u = userLogin && String(userLogin).trim() ? String(userLogin).trim() : 'guest'
    pruneOldKeys(`standardCourse:viewed:${courseId}:${u}:r`, key)
  } catch { /* quota / private mode */ }
}

// ─── Вычисление последовательности ───────────────────────────────────────────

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

function countAttempts(results, courseId, testId) {
  return (results || []).filter(
    (s) => Number(s?.course_id) === Number(courseId) && Number(s?.test_id) === Number(testId)
  ).length
}

function isModuleUnlocked(module, moduleStatuses) {
  if (!module.required_completed_module_seq_no) return true
  const required = module.required_completed_module_seq_no
  const modules = module._allModules || []
  const reqMod = modules.find((m) => m.seq_no === required)
  if (!reqMod) return true
  return Number(moduleStatuses?.[reqMod.id]) === 2
}

export function computeStandardSequence({ course, testStatuses, moduleStatuses, results, viewedMaterials }) {
  if (!course?.modules?.length) return []

  const courseId = course.id
  const best = bestPercentByTestId(results, courseId)
  const viewed = viewedMaterials instanceof Set ? viewedMaterials : new Set()
  const modules = [...course.modules].sort((a, b) => (a.seq_no || 0) - (b.seq_no || 0))

  // Плоская карта inline-материалов курса: local_id → объект
  const matMap = {}
  for (const m of course.body?.materials || []) {
    if (m?.local_id) matMap[m.local_id] = m
  }

  const out = []
  let globalIndex = 0
  let queueOpen = true

  for (const mod of modules) {
    const modUnlocked = isModuleUnlocked({ ...mod, _allModules: modules }, moduleStatuses)

    // Ссылки на материалы модуля: [{ local_id, seq_no }]
    const moduleRefs = [...(course.body?.standard_materials?.[String(mod.id)] || [])].sort(
      (a, b) => (a.seq_no || 0) - (b.seq_no || 0)
    )

    // Тесты модуля
    const tests = [...(mod.module_tests || [])].sort(
      (a, b) => (a.test?.test_seq_no || 0) - (b.test?.test_seq_no || 0)
    )

    // Материалы идут перед тестами модуля
    for (const ref of moduleRefs) {
      const mat = matMap[ref.local_id]
      if (!mat) continue
      const done = viewed.has(String(ref.local_id))
      const unlocked = queueOpen && modUnlocked

      out.push({
        index: globalIndex,
        kind: 'material',
        unlocked,
        done,
        local_id: ref.local_id,
        // Inline-данные для MaterialViewer (без API-запроса)
        materialData: {
          id: ref.local_id,
          kind: mat.kind,
          url: mat.url,
          title: mat.title,
          description: mat.description || '',
        },
        moduleId: mod.id,
        moduleTitle: mod.title,
      })

      if (!done) queueOpen = false
      globalIndex += 1
    }

    for (const mt of tests) {
      const test = mt.test
      if (!test?.id) continue

      const status = Number(testStatuses?.[test.id] ?? 0)
      const done = status === 2
      const unlocked = queueOpen && modUnlocked

      out.push({
        index: globalIndex,
        kind: 'test',
        unlocked,
        done,
        test_id: test.id,
        moduleId: mod.id,
        moduleTitle: mod.title,
        bestPercent: best[test.id] ?? null,
        attempts: countAttempts(results, courseId, test.id),
        pass_threshold: null,
        remedialItems: [],
      })

      if (!done) queueOpen = false
      globalIndex += 1
    }
  }

  return out
}

export function isStandardSequenceComplete(sequence) {
  return Array.isArray(sequence) && sequence.length > 0 && sequence.every((s) => s.done)
}
