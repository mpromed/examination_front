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

const ATTACH_KEY = 'lessonPresentations:v1'

const blobs = new Map() // fileId -> File
const parsedCache = new Map() // fileId -> Promise<ParsedPptx>

/** Стабильный id файла в пределах контент-банка: путь + размер (без даты —
 *  дата генерируется заново при каждой загрузке и ломала бы совпадение). */
export const stableFileId = (f) => `${f.path || f.name}__${f.size}`

export function registerFileBlob(id, file) {
  if (isPptx(file)) blobs.set(id, file)
}

export function hasFileBlob(id) {
  return blobs.has(id)
}

/** Разбор запускается один раз на файл и кэшируется — повторный клик не
 *  распаковывает 95 МБ заново. */
export function getParsedSlides(id) {
  if (!blobs.has(id)) return null
  if (!parsedCache.has(id)) {
    parsedCache.set(id, parsePptx(blobs.get(id)))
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
}
