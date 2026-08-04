/**
 * Демо-расписание для ролевых кабинетов (перенесено из uzd-platform-handoff,
 * реальные данные блока 1–2 программы УЗД 2026/2027).
 * Реальный алгоритм построения расписания под учреждение — будущий этап
 * (см. SIM_NOTES['schedule-algo'] в utils/cabinetRoles.js).
 */

const prRoomSeq = { i: 0 }
function pr(d, w, block, group, teacher) {
  return {
    d, w, block, mod: 'ПР', topic: 'Работа в кабинетах УЗИ и р/о',
    who: group ? `Практика + семинар, группа ${group}` : 'Практика',
    teacher: teacher || null,
    group: group || null,
    room: `Кабинет УЗИ №${(prRoomSeq.i = (prRoomSeq.i % 3) + 1)}`,
  }
}

export const DEMO_SCHEDULE = [
  { d: '31.08.2026', w: 'Пн', block: 0, mod: 'ОРГ', topic: 'Организационное собрание', who: 'Куратор образовательного процесса', teacher: 'Куратор образовательного процесса', room: 'Конференц-зал' },
  { d: '01.09.2026', w: 'Вт', block: 1, mod: 'Л', topic: 'Физика ультразвука. Биологическое действие УЗ (часть 1)', who: 'Онгоев Н.А.', teacher: 'Онгоев Н.А.', room: 'Лекционный зал' },
  pr('02.09.2026', 'Ср', 1, null, 'Онгоев Н.А.'),
  { d: '03.09.2026', w: 'Чт', block: 1, mod: 'Л', topic: 'Физика ультразвука. Биологическое действие УЗ (часть 2)', who: 'Онгоев Н.А.', teacher: 'Онгоев Н.А.', room: 'Лекционный зал' },
  pr('04.09.2026', 'Пт', 1, null, 'Онгоев Н.А.'),
  pr('07.09.2026', 'Пн', 2, 1, 'Шевякова Е.В.'),
  { d: '08.09.2026', w: 'Вт', block: 1, mod: 'РЕЗЕРВ', topic: 'Резервный день после блока 1', who: '—', teacher: '—', room: '—' },
  pr('09.09.2026', 'Ср', 2, 2, 'Шевякова Е.В.'),
  { d: '10.09.2026', w: 'Чт', block: 2, mod: 'Л', topic: 'Печень и желчный пузырь в норме', who: 'Шевякова Е.В.', teacher: 'Шевякова Е.В.', room: 'Лекционный зал' },
  pr('11.09.2026', 'Пт', 2, 3, 'Шевякова Е.В.'),
  pr('14.09.2026', 'Пн', 2, 1, 'Шевякова Е.В.'),
  { d: '15.09.2026', w: 'Вт', block: 2, mod: 'Л', topic: 'Поджелудочная железа в норме', who: 'Шевякова Е.В.', teacher: 'Шевякова Е.В.', room: 'Лекционный зал' },
  pr('16.09.2026', 'Ср', 2, 2, 'Шевякова Е.В.'),
  { d: '17.09.2026', w: 'Чт', block: 2, mod: 'Л', topic: 'Селезёнка в норме', who: 'Шевякова Е.В.', teacher: 'Шевякова Е.В.', room: 'Лекционный зал' },
  pr('18.09.2026', 'Пт', 2, 3, 'Шевякова Е.В.'),
  pr('21.09.2026', 'Пн', 2, 1, 'Шевякова Е.В.'),
  { d: '22.09.2026', w: 'Вт', block: 2, mod: 'Л', topic: 'ЖКТ в норме', who: 'Шевякова Е.В.', teacher: 'Шевякова Е.В.', room: 'Лекционный зал' },
  pr('23.09.2026', 'Ср', 2, 2, 'Шевякова Е.В.'),
  { d: '24.09.2026', w: 'Чт', block: 2, mod: 'Л', topic: 'Заболевания печени: очаговая и диффузная патология', who: 'Шевякова Е.В.', teacher: 'Шевякова Е.В.', room: 'Лекционный зал' },
  pr('25.09.2026', 'Пт', 2, 3, 'Шевякова Е.В.'),
  pr('28.09.2026', 'Пн', 2, 1, 'Шевякова Е.В.'),
  { d: '29.09.2026', w: 'Вт', block: 2, mod: 'Л', topic: 'Заболевания печени: портальная гипертензия', who: 'Шевякова Е.В.', teacher: 'Шевякова Е.В.', room: 'Лекционный зал' },
  pr('30.09.2026', 'Ср', 2, 2, 'Шевякова Е.В.'),
  { d: '01.10.2026', w: 'Чт', block: 2, mod: 'Л', topic: 'Заболевания желчного пузыря и протоков', who: 'Шевякова Е.В.', teacher: 'Шевякова Е.В.', room: 'Лекционный зал' },
  pr('02.10.2026', 'Пт', 2, 3, 'Шевякова Е.В.'),
  pr('05.10.2026', 'Пн', 2, 1, 'Шевякова Е.В.'),
  { d: '06.10.2026', w: 'Вт', block: 2, mod: 'Л', topic: 'Заболевания поджелудочной железы', who: 'Шевякова Е.В.', teacher: 'Шевякова Е.В.', room: 'Лекционный зал' },
  pr('07.10.2026', 'Ср', 2, 2, 'Шевякова Е.В.'),
  { d: '08.10.2026', w: 'Чт', block: 2, mod: 'Л·Л', topic: 'Селезёнка (заболевания) + патология желудка и пищевода', who: 'Шевякова Е.В.', teacher: 'Шевякова Е.В.', room: 'Лекционный зал' },
  pr('09.10.2026', 'Пт', 2, 3, 'Шевякова Е.В.'),
  pr('12.10.2026', 'Пн', 2, 1, 'Шевякова Е.В.'),
  { d: '13.10.2026', w: 'Вт', block: 2, mod: 'Л·Л', topic: 'Тонкая/толстая кишка + брюшина и брюшная стенка', who: 'Шевякова Е.В.', teacher: 'Шевякова Е.В.', room: 'Лекционный зал' },
  pr('14.10.2026', 'Ср', 2, 2, 'Шевякова Е.В.'),
  { d: '15.10.2026', w: 'Чт', block: 2, mod: 'РЕЗЕРВ', topic: 'Резервный день после блока 2', who: '—', teacher: '—', room: '—' },
  pr('16.10.2026', 'Пт', 2, 3, 'Шевякова Е.В.'),
  pr('19.10.2026', 'Пн', 3, 1, 'Васильева М.А.'),
  { d: '20.10.2026', w: 'Вт', block: 3, mod: 'Л', topic: 'УЗД в урологии (лекция 1)', who: 'Васильева М.А.', teacher: 'Васильева М.А.', room: 'Лекционный зал' },
]

export const DEMO_TODAY = '08.10.2026'
export const CALENDAR_MONTHS = [
  { year: 2026, month: 9, label: 'Сентябрь 2026' },
  { year: 2026, month: 10, label: 'Октябрь 2026' },
]

export const MOD_LABEL = { 'Л': 'Лекция', 'Л·Л': 'Лекция', 'ПР': 'Практика', 'РЕЗЕРВ': 'Резервный день', 'ОРГ': 'Оргсобрание' }

export function modTagClass(mod) {
  if (mod === 'РЕЗЕРВ') return 'reserve'
  if (mod === 'ПР') return 'pr'
  if (mod === 'ОРГ') return 'org'
  return ''
}

export function parseRowDate(d) {
  const [dd, mm, yyyy] = d.split('.').map(Number)
  return new Date(Date.UTC(yyyy, mm - 1, dd))
}
export function dateKey(dt) {
  return dt.toISOString().slice(0, 10)
}

export function buildMonthCells(year, month) {
  const first = new Date(Date.UTC(year, month - 1, 1))
  const firstWeekday = (first.getUTCDay() + 6) % 7 // 0 = понедельник
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate()
  const cells = []
  for (let i = firstWeekday; i > 0; i -= 1) {
    cells.push({ date: new Date(Date.UTC(year, month - 1, 1 - i)), inMonth: false })
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    cells.push({ date: new Date(Date.UTC(year, month - 1, d)), inMonth: true })
  }
  while (cells.length % 7 !== 0) {
    const next = new Date(cells[cells.length - 1].date)
    next.setUTCDate(next.getUTCDate() + 1)
    cells.push({ date: next, inMonth: false })
  }
  return cells
}

/* ────────────────────────────────────────────────────────────────────────────
   Состояние расписания и выборка «моих» занятий

   Расписание строит куратор — до этого у преподавателя и студента его нет.
   Флаг общий для всех кабинетов, поэтому живёт здесь, а не в компоненте.
   ──────────────────────────────────────────────────────────────────────────── */

export const SCHEDULE_KEY = 'curatorSchedule:v1'

export function isScheduleBuilt() {
  try {
    return localStorage.getItem(SCHEDULE_KEY) === '1'
  } catch {
    return false
  }
}

export function setScheduleBuilt(built) {
  try {
    if (built) localStorage.setItem(SCHEDULE_KEY, '1')
    else localStorage.removeItem(SCHEDULE_KEY)
  } catch {
    /* приватный режим браузера */
  }
}

/**
 * Преподаватель, под которым показывается демо: в рабочей версии занятия
 * фильтруются по идентификатору преподавателя из расписания учреждения.
 */
export const DEMO_TEACHER = 'Шевякова Е.В.'

/** Группа, под которой показывается демо-студент (в рабочей версии — его группа). */
export const DEMO_STUDENT_GROUP = 1

/**
 * Расписание группы студента: лекции идут потоком (без группы), а практика
 * и семинары — только своей группы: остальные подгруппы в это время в других
 * кабинетах. Поэтому расписания студента и преподавателя не совпадают:
 * студент видит один поток и свою подгруппу, преподаватель — все свои занятия
 * со всеми подгруппами.
 */
export function studentRows(group = DEMO_STUDENT_GROUP, rows = DEMO_SCHEDULE) {
  return rows.filter((r) => !r.group || r.group === group)
}

/** Занятия конкретного преподавателя: лекции + его семинары и практики. */
export function teacherRows(teacher = DEMO_TEACHER, rows = DEMO_SCHEDULE) {
  return rows.filter((r) => r.teacher === teacher)
}

/**
 * Подпись занятия зависит от того, кто смотрит:
 * студенту важно, кто ведёт, преподавателю — с какой подгруппой, куратору — и то и другое.
 */
export function rowWho(row, perspective = 'curator') {
  if (row.mod === 'РЕЗЕРВ' || row.mod === 'ОРГ') return row.who
  if (perspective === 'student') return row.teacher || row.who
  if (perspective === 'teacher') return row.group ? `Группа ${row.group}` : 'Поток'
  return row.who
}

/** Ближайшие занятия после опорной даты — для виджета на рабочем столе. */
export function upcomingRows(rows, limit = 3, today = DEMO_TODAY) {
  const todayTs = parseRowDate(today).getTime()
  return rows.filter((r) => parseRowDate(r.d).getTime() > todayTs).slice(0, limit)
}
