/**
 * Заметки преподавателя к занятию: текст + файлы, которые скачивают ординаторы.
 *
 * Часть файлов общая для всех, часть раздаётся по вариантам — как раздатка на
 * контрольной: у первого варианта свой набор задач, у второго свой, а методичка
 * одна на всех. Поэтому у файла есть поле variant: 0 — «для всех», 1..N — номер
 * варианта; ординатор видит общие файлы плюс файлы своего варианта и ничего
 * больше (см. filesForStudent — фильтрация одна и та же и на экране студента,
 * и в подсчёте «сколько файлов увидит вариант N» у преподавателя, чтобы эти два
 * числа не могли разойтись).
 *
 * Разбиение по вариантам живёт внутри занятия, а не глобально на студенте:
 * на следующем занятии преподаватель раскладывает ту же группу заново, и это
 * нормально — вариант это свойство раздатки, а не свойство человека.
 *
 * Хранилище — localStorage, как и остальное демо. В нём лежат только метаданные
 * (имя, размер, номер варианта); сам файл в localStorage не положить, он живёт
 * в памяти вкладки (presentationStore.registerFileBlob) — ровно как прикреплённые
 * куратором презентации. На реальном бэкенде здесь был бы URL загруженного файла.
 */

import { ref } from 'vue'
import { DEMO_STUDENTS, lessonStudents } from './cabinetSchedule'

const NOTES_KEY = 'lessonNotes:v1'
const SEEN_KEY = 'lessonNotesSeen:v1'

/**
 * Счётчик изменений: хранилище — обычный localStorage, реактивности у него нет,
 * а непрочитанные задания надо пересчитывать и в сайдбаре, и на рабочем столе.
 * Любая запись бампает версию, экраны считают её зависимостью.
 */
export const notesVersion = ref(0)

/**
 * Вид записи. Преподаватель пишет к занятию не «заметку вообще», а одну из
 * нескольких разных по смыслу вещей, и студенту важно различать их с одного
 * взгляда: «принести готовое к паре» и «сделать после пары» — это разные
 * сроки, а «тема задания» и «уточнение» вообще ничего не требуют прямо сейчас.
 * Поэтому вид — отдельное поле со своим цветом и подписью, а не первое
 * предложение внутри текста.
 *
 * Порядок в списке — от самого срочного к самому необязательному: он же
 * задаёт порядок кнопок выбора у преподавателя.
 */
export const NOTE_KINDS = [
  {
    key: 'prep',
    label: 'Подготовиться к занятию',
    short: 'к занятию',
    hint: 'Сделать заранее и принести готовое на пару',
    placeholder: 'Что сделать до занятия и принести с собой: прочитать, решить, подготовить ответы…',
  },
  {
    key: 'homework',
    label: 'Домашнее задание',
    short: 'домашнее',
    hint: 'Сделать после занятия, к следующему разу',
    placeholder: 'Что сделать после занятия: задачи, протокол осмотра, разбор случая…',
  },
  {
    key: 'topic',
    label: 'Тема задания',
    short: 'тема',
    hint: 'О чём задание и что в него входит — без срока',
    placeholder: 'Тема задания и что в неё входит…',
  },
  {
    key: 'note',
    label: 'Уточнение',
    short: 'уточнение',
    hint: 'Дополнение к уже выданному заданию',
    placeholder: 'Что уточнить по заданию: на что обратить внимание, что изменилось…',
  },
]

export const DEFAULT_KIND = 'homework'

/** Вид записи по ключу — с запасным вариантом на случай старой записи в хранилище. */
export function noteKind(key) {
  return NOTE_KINDS.find((k) => k.key === key) || NOTE_KINDS.find((k) => k.key === DEFAULT_KIND)
}

/** Файл с этим номером варианта виден всем, независимо от разбиения. */
export const COMMON_VARIANT = 0

/** Больше четырёх вариантов раздатки на одном занятии не встречается. */
export const MAX_VARIANTS = 4

const EMPTY = {
  kind: DEFAULT_KIND, text: '', files: [], variantCount: 1, assign: {}, published: false,
}

const readAll = () => {
  try {
    const v = JSON.parse(localStorage.getItem(NOTES_KEY) || '{}')
    return v && typeof v === 'object' ? v : {}
  } catch {
    return {}
  }
}
const writeAll = (m) => {
  try { localStorage.setItem(NOTES_KEY, JSON.stringify(m)) } catch { /* quota */ }
  notesVersion.value += 1
}

/** Заметка занятия — всегда полный объект, даже если её ещё не создавали. */
export function lessonNote(lessonId) {
  const stored = readAll()[lessonId]
  return stored ? { ...EMPTY, ...stored } : { ...EMPTY }
}

/** Точечное обновление: вызывающий передаёт только изменившиеся поля. */
export function saveLessonNote(lessonId, patch) {
  const all = readAll()
  const next = { ...EMPTY, ...(all[lessonId] || {}), ...patch }
  all[lessonId] = next
  writeAll(all)
  return next
}

/** Есть ли что показывать: пустую заметку без файлов публиковать бессмысленно. */
export function noteHasContent(note) {
  return Boolean(note.text.trim() || note.files.length)
}

/* ────────────────────────────────────────────────────────────────────────────
   Что студент уже прочитал

   Отметку «прочитано» ставим не по факту существования задания, а по его
   содержимому: если преподаватель после публикации поправил текст, сменил вид
   или доложил файл — задание снова становится новым, иначе правка прошла бы
   мимо студента незамеченной. Подпись считается от того, что видит именно этот
   студент (его вариант), поэтому смена варианта тоже поднимает уведомление.
   ──────────────────────────────────────────────────────────────────────────── */

const readSeen = () => {
  try {
    const v = JSON.parse(localStorage.getItem(SEEN_KEY) || '{}')
    return v && typeof v === 'object' ? v : {}
  } catch {
    return {}
  }
}

export function noteSignature(note, files) {
  const ids = files.map((f) => f.fileId).sort().join('|')
  return [note.kind, note.text.trim(), ids].join('§')
}

export function markNoteSeen(lessonId, signature) {
  const all = readSeen()
  if (all[lessonId] === signature) return
  all[lessonId] = signature
  try { localStorage.setItem(SEEN_KEY, JSON.stringify(all)) } catch { /* quota */ }
  notesVersion.value += 1
}

export function isNoteSeen(lessonId, signature) {
  return readSeen()[lessonId] === signature
}

/* ────────────────────────────────────────────────────────────────────────────
   Варианты
   ──────────────────────────────────────────────────────────────────────────── */

/**
 * Номер варианта ординатора. Пока преподаватель не разложил группу, все
 * получают первый вариант — иначе ординатор без назначения не увидел бы
 * ни одного файла с вариантом и решил бы, что преподаватель ничего не выложил.
 */
export function studentVariant(lessonId, studentId) {
  const note = lessonNote(lessonId)
  if (note.variantCount < 2) return 1
  return note.assign[studentId] || 1
}

export function setStudentVariant(lessonId, studentId, variant) {
  const note = lessonNote(lessonId)
  return saveLessonNote(lessonId, { assign: { ...note.assign, [studentId]: variant } })
}

/**
 * «Первый-второй рассчитайсь»: ординаторы раскладываются по кругу в том
 * порядке, в котором они в списке группы. Раскладка детерминированная —
 * повторное нажатие даёт тот же результат, преподаватель может нажать
 * кнопку ещё раз, не боясь, что у половины группы сменится вариант.
 */
export function autoSplit(lessonId, row) {
  const note = lessonNote(lessonId)
  const students = lessonStudents(row)
  const count = Math.max(1, note.variantCount)
  const assign = {}
  students.forEach((s, i) => { assign[s.id] = (i % count) + 1 })
  return saveLessonNote(lessonId, { assign })
}

/** Сколько ординаторов сейчас в каждом варианте — для подписи под кнопкой. */
export function variantCounts(lessonId, row) {
  const note = lessonNote(lessonId)
  const out = {}
  for (let v = 1; v <= note.variantCount; v += 1) out[v] = 0
  lessonStudents(row).forEach((s) => {
    const v = studentVariant(lessonId, s.id)
    if (out[v] != null) out[v] += 1
  })
  return out
}

/* ────────────────────────────────────────────────────────────────────────────
   Файлы
   ──────────────────────────────────────────────────────────────────────────── */

export function addNoteFiles(lessonId, items) {
  const note = lessonNote(lessonId)
  return saveLessonNote(lessonId, { files: [...note.files, ...items] })
}

export function removeNoteFile(lessonId, fileId) {
  const note = lessonNote(lessonId)
  return saveLessonNote(lessonId, { files: note.files.filter((f) => f.fileId !== fileId) })
}

export function setFileVariant(lessonId, fileId, variant) {
  const note = lessonNote(lessonId)
  return saveLessonNote(lessonId, {
    files: note.files.map((f) => (f.fileId === fileId ? { ...f, variant } : f)),
  })
}

/**
 * Что видит конкретный ординатор: общие файлы плюс файлы своего варианта.
 * Если преподаватель уменьшил число вариантов, файлы «осиротевших» вариантов
 * не показываются никому — тихо скрыть лишнее правильнее, чем показать
 * половине группы чужую раздатку.
 */
export function filesForVariant(note, variant) {
  return note.files.filter(
    (f) => f.variant === COMMON_VARIANT || (f.variant === variant && f.variant <= note.variantCount),
  )
}

export function filesForStudent(lessonId, studentId) {
  const note = lessonNote(lessonId)
  return filesForVariant(note, studentVariant(lessonId, studentId))
}

/* ────────────────────────────────────────────────────────────────────────────
   Выборка для кабинета студента
   ──────────────────────────────────────────────────────────────────────────── */

/**
 * Опубликованные заметки по занятиям ординатора — вместе со строкой
 * расписания, чтобы показать дату и тему. Занятия идут от свежих к старым:
 * заметка нужнее всего сразу после пары.
 */
export function publishedNotesFor(rows, studentId, idOf) {
  return rows
    .map((row) => ({ row, id: idOf(row) }))
    .map(({ row, id }) => ({ row, id, note: lessonNote(id) }))
    .filter(({ note }) => note.published && noteHasContent(note))
    .map(({ row, id, note }) => {
      const files = filesForStudent(id, studentId)
      const signature = noteSignature(note, files)
      return {
        row,
        lessonId: id,
        note,
        variant: studentVariant(id, studentId),
        files,
        signature,
        isNew: !isNoteSeen(id, signature),
      }
    })
    .reverse()
}

/** Сколько заданий студент ещё не открывал — для счётчика в меню. */
export function unseenNotesFor(rows, studentId, idOf) {
  return publishedNotesFor(rows, studentId, idOf).filter((n) => n.isNew)
}

export function studentById(id) {
  return DEMO_STUDENTS.find((s) => s.id === id) || null
}

/** Размер файла человеку — нужен и преподавателю в списке, и студенту перед скачиванием. */
export function formatSize(bytes) {
  const b = Number(bytes) || 0
  if (b >= 1024 * 1024) return `${(b / 1024 / 1024).toFixed(1)} МБ`
  if (b >= 1024) return `${Math.round(b / 1024)} КБ`
  return `${b} Б`
}
