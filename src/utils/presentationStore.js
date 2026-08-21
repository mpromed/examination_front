/**
 * Связка «загруженный .pptx» ↔ «занятие расписания», плюс кэш разобранных
 * слайдов. localStorage хранит только метаданные и саму привязку (какой
 * файл к какому занятию прикреплён) — реальный File-блоб и распарсенные
 * слайды в JSON не кладутся: блобы бинарные, картинки — blob:-URL, которые
 * всё равно не переживут перезагрузку страницы. В настоящей системе файл
 * лежал бы на сервере и открывался по обычному URL; здесь, в демо без
 * бэкенда, блобы живут в памяти вкладки на время сессии — этого достаточно,
 * чтобы куратор прикрепил презентацию и тут же переключился в кабинет
 * преподавателя посмотреть, как это будет выглядеть (тот же таб, тот же
 * инстанс приложения — переключение роли эту память не сбрасывает).
 */

import { parsePptx, isPptx } from './pptxParser'
import { DEMO_TESTS } from '@/demo/demoData'

const ATTACH_KEY = 'lessonPresentations:v1'
const TEST_ATTACH_KEY = 'lessonTests:v1'

const blobs = new Map() // fileId -> File
const parsedCache = new Map() // fileId -> Promise<ParsedPptx>

/** Стабильный id файла в пределах контент-банка: путь + размер (без даты —
 *  дата генерируется заново при каждой загрузке и ломала бы совпадение). */
export const stableFileId = (f) => `${f.path || f.name}__${f.size}`

/** Файл любого типа: презентацию потом разберём, остальное — отдадим на
 *  скачивание ординатору как есть (см. downloadFileBlob). */
export function registerFileBlob(id, file) {
  blobs.set(id, file)
}

export function hasFileBlob(id) {
  return blobs.has(id)
}

export function getFileBlob(id) {
  return blobs.get(id) || null
}

/**
 * Отдать файл пользователю. Ссылку на блоб освобождаем сразу после клика —
 * иначе каждое скачивание держало бы копию файла в памяти вкладки до её
 * закрытия (на 95-мегабайтных презентациях это заметно).
 */
export function downloadFileBlob(id, fallbackName = 'file') {
  const file = blobs.get(id)
  if (!file) return false
  const url = URL.createObjectURL(file)
  const a = document.createElement('a')
  a.href = url
  a.download = file.name || fallbackName
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 0)
  return true
}

/** Разбор запускается один раз на файл и кэшируется — повторный клик не
 *  распаковывает 95 МБ заново. Не-презентации разбирать нечем. */
export function getParsedSlides(id) {
  const file = blobs.get(id)
  if (!file || !isPptx(file)) return null
  if (!parsedCache.has(id)) {
    parsedCache.set(id, parsePptx(file))
  }
  return parsedCache.get(id)
}

const read = () => { try { return JSON.parse(localStorage.getItem(ATTACH_KEY) || '{}') } catch { return {} } }
const write = (m) => { try { localStorage.setItem(ATTACH_KEY, JSON.stringify(m)) } catch { /* quota */ } }

/** lessonId → { fileId, fileName } — имя хранится отдельно, чтобы показать
 *  «прикреплено: файл.pptx» даже если блоб этого файла уже вышел из памяти
 *  (например, после перезагрузки страницы). */
export function attachPresentation(lessonId, fileId, fileName) {
  const m = read()
  m[lessonId] = { fileId, fileName }
  write(m)
}

export function detachPresentation(lessonId) {
  const m = read()
  delete m[lessonId]
  write(m)
}

export function attachedPresentation(lessonId) {
  return read()[lessonId] || null
}

export function clearAllAttachments() {
  try { localStorage.removeItem(ATTACH_KEY) } catch { /* quota */ }
  try { localStorage.removeItem(TEST_ATTACH_KEY) } catch { /* quota */ }
}

/* ────────────────────────────────────────────────────────────────────────────
   Тест (и, если провалил, тест-доработка), закреплённый за занятием —
   куратор выбирает из уже существующих в системе тестов, не сочиняет новый.
   ──────────────────────────────────────────────────────────────────────────── */

const readTests = () => { try { return JSON.parse(localStorage.getItem(TEST_ATTACH_KEY) || '{}') } catch { return {} } }
const writeTests = (m) => { try { localStorage.setItem(TEST_ATTACH_KEY, JSON.stringify(m)) } catch { /* quota */ } }

export function attachTest(lessonId, testId, remedialTestId) {
  const m = readTests()
  m[lessonId] = { testId, remedialTestId: remedialTestId || null }
  writeTests(m)
}

export function detachTest(lessonId) {
  const m = readTests()
  delete m[lessonId]
  writeTests(m)
}

export function attachedTest(lessonId) {
  return readTests()[lessonId] || null
}

/** Стабильный номер курса для пары занятие+файл — чтобы прогресс по
 *  материалам не сбрасывался при повторном открытии в течение сессии. */
function courseIdFor(lessonId) {
  let h = 0
  for (let i = 0; i < lessonId.length; i += 1) h = (h * 31 + lessonId.charCodeAt(i)) >>> 0
  return 9600 + (h % 300)
}

/**
 * Курс «презентация → тест» в форме, которую ждёт AdaptiveQueue.vue: один
 * материал (реальные слайды .pptx, рендерится PresentationSlideDeck внутри
 * MaterialViewer) → тест → если не сдал порог, тест-доработка (тот же
 * remedial_test_ids/activeRemedial механизм, что уже работает в
 * courseAdaptive.js для обычных курсов — здесь ничего нового не изобретено).
 */
export function buildCourseFromPresentation({ lessonId, title, program, slides, testId, remedialTestId, passThreshold = 70 }) {
  if (!slides?.length || !testId || !DEMO_TESTS[testId]) return null
  const courseId = courseIdFor(lessonId)
  const materialLocalId = `${courseId}-slides`
  const materials = [{
    local_id: materialLocalId,
    title,
    kind: 'presentation',
    slides,
  }]
  const remedialIds = remedialTestId && DEMO_TESTS[remedialTestId] ? [remedialTestId] : []
  const steps = [
    { kind: 'material', material_local_id: materialLocalId },
    { kind: 'test', test_id: testId, pass_threshold: passThreshold, remedial_test_ids: remedialIds },
  ]
  const moduleTests = [testId, ...remedialIds].map((id) => ({ id, test_id: id, test: DEMO_TESTS[id] }))
  return {
    course: {
      id: courseId,
      title,
      subtitle: program,
      description: `Презентация из ${slides.length} слайдов + тест «${DEMO_TESTS[testId].name}»`,
      is_active: true,
      body: {
        adaptive: { version: 1, enabled: true, steps },
        materials,
        randomization: { version: 1, enabled: false, module_id: null, slots: [] },
      },
      modules: [{ id: courseId * 10, name: title, title, module_tests: moduleTests }],
    },
    statuses: { test_status: {} },
  }
}
