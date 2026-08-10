/**
 * Практический трек: рубрики манипуляций, отметки супервизора и прогресс.
 *
 * Зачем: тест проверяет знание, а манипуляцию нужно увидеть. Преподаватель
 * отмечает пункты протокола и время, система считает балл и попытку.
 *
 * Модель повторяет домен practice на бэкенде (таблицы practice_rubrics и
 * practice_sessions): рубрика — чек-лист с обязательными пунктами, нормативом
 * времени и лимитом попыток; отработка — отметки, время, комментарий.
 * Здесь та же арифметика, чтобы преподаватель в демо и в бою видел один балл.
 */

const SESSIONS_KEY = 'practiceSessions:v1'

/**
 * Рубрики протоколов УЗД. Обязательные пункты — то, без чего исследование
 * не считается выполненным; остальные влияют только на балл.
 */
export const RUBRICS = [
  {
    id: 1,
    name: 'УЗИ органов брюшной полости: базовый протокол',
    topic: 'Ультразвуковая диагностика органов брюшной полости',
    description: 'Полный обход органов с документированием размеров и структуры.',
    timeLimit: 25 * 60,
    maxAttempts: 3,
    checklist: [
      { text: 'Проверил подготовку пациента и показания к исследованию', required: true },
      { text: 'Выбрал конвексный датчик и настроил глубину/усиление', required: true },
      { text: 'Печень: измерил КВР правой доли, оценил эхогенность и сосудистый рисунок', required: true },
      { text: 'Жёлчный пузырь: размеры, толщина стенки, содержимое', required: true },
      { text: 'Поджелудочная железа: головка, тело, хвост, вирсунгов проток', required: true },
      { text: 'Селезёнка и почки: размеры, структура, ЧЛС', required: true },
      { text: 'Осмотрел свободную жидкость в отлогих местах', required: false },
      { text: 'Оформил протокол с заключением и рекомендациями', required: true },
    ],
  },
  {
    id: 2,
    name: 'ЭхоКГ: стандартные позиции',
    topic: 'Эхокардиография',
    description: 'Получение и документирование стандартных сечений, базовые измерения.',
    timeLimit: 30 * 60,
    maxAttempts: 3,
    checklist: [
      { text: 'Уложил пациента на левый бок, наложил ЭКГ-электроды', required: true },
      { text: 'Парастернальная позиция по длинной оси: ЛЖ, аорта, МК', required: true },
      { text: 'Парастернальная по короткой оси на уровне папиллярных мышц', required: true },
      { text: 'Апикальная четырёхкамерная позиция', required: true },
      { text: 'Измерил ФВ по Симпсону', required: true },
      { text: 'Оценил клапаны в режиме цветового допплера', required: true },
      { text: 'Осмотрел перикард на наличие выпота', required: false },
      { text: 'Оформил протокол с ключевыми измерениями', required: true },
    ],
  },
  {
    id: 3,
    name: 'УЗДГ брахиоцефальных артерий',
    topic: 'Сосудистая ультразвуковая диагностика',
    description: 'Дуплексное сканирование с оценкой стенозов и скоростных показателей.',
    timeLimit: 20 * 60,
    maxAttempts: 3,
    checklist: [
      { text: 'Линейный датчик, корректный угол инсонации (≤60°)', required: true },
      { text: 'Измерил КИМ общей сонной артерии с двух сторон', required: true },
      { text: 'Осмотрел бифуркацию и устья внутренних сонных артерий', required: true },
      { text: 'Оценил бляшки: локализация, структура, процент стеноза', required: true },
      { text: 'Позвоночные артерии: ход, направление кровотока, ЛСК', required: true },
      { text: 'Провёл пробы при подозрении на позиционную компрессию', required: false },
      { text: 'Оформил заключение с процентом стеноза по NASCET', required: true },
    ],
  },
  {
    id: 4,
    name: 'FAST-протокол при травме',
    topic: 'Неотложная ультразвуковая диагностика',
    description: 'Быстрый поиск свободной жидкости у пациента с травмой.',
    timeLimit: 5 * 60,
    maxAttempts: 5,
    checklist: [
      { text: 'Правый верхний квадрант (карман Морисона)', required: true },
      { text: 'Левый верхний квадрант (селезёночно-почечный карман)', required: true },
      { text: 'Подрёберный доступ к перикарду', required: true },
      { text: 'Надлобковый доступ (малый таз)', required: true },
      { text: 'Плевральные синусы (extended FAST)', required: false },
      { text: 'Озвучил результат бригаде в течение норматива', required: true },
    ],
  },
]

/** Демо-состав группы: без ФИО реальных людей. */
export const PRACTICE_STUDENTS = [
  { id: 101, name: 'Ординатор А.', group: 'УЗД-1' },
  { id: 102, name: 'Ординатор Б.', group: 'УЗД-1' },
  { id: 103, name: 'Ординатор В.', group: 'УЗД-1' },
  { id: 104, name: 'Ординатор Г.', group: 'УЗД-2' },
  { id: 105, name: 'Ординатор Д.', group: 'УЗД-2' },
]

/** Заранее проведённые отработки, чтобы экран не был пустым при первом заходе. */
const SEED = [
  { rubricId: 1, userId: 101, done: [0, 1, 2, 3, 4, 5, 6, 7], duration: 21 * 60, performedAt: '2026-05-12', comment: '' },
  { rubricId: 1, userId: 102, done: [0, 1, 2, 3, 5, 7], duration: 27 * 60, performedAt: '2026-05-12', comment: 'Пропустил поджелудочную, назначена пересдача' },
  { rubricId: 2, userId: 101, done: [0, 1, 2, 3, 4, 5, 7], duration: 28 * 60, performedAt: '2026-05-19', comment: '' },
  { rubricId: 4, userId: 103, done: [0, 1, 2, 3, 5], duration: 4 * 60 + 40, performedAt: '2026-05-20', comment: '' },
]

export const findRubric = (id) => RUBRICS.find((r) => String(r.id) === String(id)) || null
export const findStudent = (id) => PRACTICE_STUDENTS.find((s) => String(s.id) === String(id)) || null

/**
 * Балл и зачёт — та же арифметика, что в controller/practice.go:
 * балл считается по всем пунктам, зачёт — только по обязательным,
 * превышение норматива времени снимает пятую часть балла.
 */
export function evaluate(rubric, doneIndexes, duration) {
  const done = new Set(doneIndexes)
  const total = rubric.checklist.length
  const passed = rubric.checklist.filter((_, i) => done.has(i)).length
  const required = rubric.checklist.filter((c) => c.required)
  const requiredPassed = rubric.checklist.filter((c, i) => c.required && done.has(i)).length

  let score = total ? Math.floor((passed * 100) / total) : 0
  const overtime = rubric.timeLimit > 0 && duration > rubric.timeLimit
  if (overtime) score = Math.floor((score * 4) / 5)

  return {
    score,
    overtime,
    isPassed: required.length === 0 || requiredPassed === required.length,
    missedRequired: rubric.checklist
      .map((c, i) => ({ ...c, i }))
      .filter((c) => c.required && !done.has(c.i)),
  }
}

function readSessions() {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* хранилище недоступно — работаем с заготовкой */ }
  return SEED.map((s, i) => ({ id: i + 1, ...s }))
}

function writeSessions(list) {
  try {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(list))
  } catch { /* приватный режим браузера: отметки живут до перезагрузки */ }
}

/** Все отработки с посчитанным баллом и номером попытки. */
export function sessions() {
  const list = readSessions()
  const counter = {}
  return list
    .slice()
    .sort((a, b) => String(a.performedAt).localeCompare(String(b.performedAt)))
    .map((s) => {
      const rubric = findRubric(s.rubricId)
      const key = `${s.rubricId}:${s.userId}`
      counter[key] = (counter[key] || 0) + 1
      const res = rubric ? evaluate(rubric, s.done, s.duration) : { score: 0, isPassed: false, overtime: false }
      return { ...s, attempt: counter[key], rubricName: rubric ? rubric.name : '—', ...res }
    })
    .reverse()
}

/** Сколько попыток осталось: лимит задан рубрикой. */
export function attemptsLeft(rubricId, userId) {
  const rubric = findRubric(rubricId)
  if (!rubric) return 0
  const used = readSessions().filter(
    (s) => String(s.rubricId) === String(rubricId) && String(s.userId) === String(userId),
  ).length
  return Math.max(0, rubric.maxAttempts - used)
}

/** Запись отработки. Возвращает null, если попытки исчерпаны. */
export function recordSession({ rubricId, userId, done, duration, comment, performedAt }) {
  if (attemptsLeft(rubricId, userId) <= 0) return null
  const list = readSessions()
  const id = list.reduce((max, s) => Math.max(max, s.id || 0), 0) + 1
  const item = { id, rubricId: Number(rubricId), userId: Number(userId), done, duration, comment, performedAt }
  list.push(item)
  writeSessions(list)
  return item
}

/** Прогресс ординатора по рубрике: лучший результат, а не последний. */
export function progress(list = sessions()) {
  const byKey = new Map()
  for (const s of list) {
    const key = `${s.rubricId}:${s.userId}`
    const cur = byKey.get(key)
    if (!cur) {
      byKey.set(key, {
        rubricId: s.rubricId,
        userId: s.userId,
        rubricName: s.rubricName,
        attempts: 1,
        bestScore: s.score,
        bestTime: s.duration,
        isPassed: s.isPassed,
        lastAttempt: s.performedAt,
      })
      continue
    }
    cur.attempts += 1
    cur.bestScore = Math.max(cur.bestScore, s.score)
    cur.bestTime = Math.min(cur.bestTime, s.duration)
    cur.isPassed = cur.isPassed || s.isPassed
    if (String(s.performedAt) > String(cur.lastAttempt)) cur.lastAttempt = s.performedAt
  }
  return [...byKey.values()]
}

/** Сводка по рубрике для списка: сколько ординаторов её закрыли. */
export function rubricSummary(rubricId, list = sessions()) {
  const rows = progress(list).filter((p) => String(p.rubricId) === String(rubricId))
  const passed = rows.filter((p) => p.isPassed).length
  return {
    attempted: rows.length,
    passed,
    pending: PRACTICE_STUDENTS.length - rows.length,
    avgScore: rows.length ? Math.round(rows.reduce((a, p) => a + p.bestScore, 0) / rows.length) : 0,
  }
}

/** 25 * 60 → «25:00». */
export function fmtTime(seconds) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${String(s).padStart(2, '0')}`
}
