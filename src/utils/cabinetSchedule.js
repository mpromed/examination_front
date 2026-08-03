/**
 * Демо-расписание для ролевых кабинетов (перенесено из uzd-platform-handoff,
 * реальные данные блока 1–2 программы УЗД 2026/2027).
 * Реальный алгоритм построения расписания под учреждение — будущий этап
 * (см. SIM_NOTES['schedule-algo'] в utils/cabinetRoles.js).
 */

const prRoomSeq = { i: 0 }
function pr(d, w, block, group) {
  return {
    d, w, block, mod: 'ПР', topic: 'Работа в кабинетах УЗИ и р/о',
    who: group ? `Практика + семинар, группа ${group}` : 'Практика',
    room: `Кабинет УЗИ №${(prRoomSeq.i = (prRoomSeq.i % 3) + 1)}`,
  }
}

export const DEMO_SCHEDULE = [
  { d: '31.08.2026', w: 'Пн', block: 0, mod: 'ОРГ', topic: 'Организационное собрание', who: 'Куратор образовательного процесса', room: 'Конференц-зал' },
  { d: '01.09.2026', w: 'Вт', block: 1, mod: 'Л', topic: 'Физика ультразвука. Биологическое действие УЗ (часть 1)', who: 'Онгоев Н.А.', room: 'Лекционный зал' },
  pr('02.09.2026', 'Ср', 1, null),
  { d: '03.09.2026', w: 'Чт', block: 1, mod: 'Л', topic: 'Физика ультразвука. Биологическое действие УЗ (часть 2)', who: 'Онгоев Н.А.', room: 'Лекционный зал' },
  pr('04.09.2026', 'Пт', 1, null),
  pr('07.09.2026', 'Пн', 2, 1),
  { d: '08.09.2026', w: 'Вт', block: 1, mod: 'РЕЗЕРВ', topic: 'Резервный день после блока 1', who: '—', room: '—' },
  pr('09.09.2026', 'Ср', 2, 2),
  { d: '10.09.2026', w: 'Чт', block: 2, mod: 'Л', topic: 'Печень и желчный пузырь в норме', who: 'Шевякова Е.В.', room: 'Лекционный зал' },
  pr('11.09.2026', 'Пт', 2, 3),
  pr('14.09.2026', 'Пн', 2, 1),
  { d: '15.09.2026', w: 'Вт', block: 2, mod: 'Л', topic: 'Поджелудочная железа в норме', who: 'Шевякова Е.В.', room: 'Лекционный зал' },
  pr('16.09.2026', 'Ср', 2, 2),
  { d: '17.09.2026', w: 'Чт', block: 2, mod: 'Л', topic: 'Селезёнка в норме', who: 'Шевякова Е.В.', room: 'Лекционный зал' },
  pr('18.09.2026', 'Пт', 2, 3),
  pr('21.09.2026', 'Пн', 2, 1),
  { d: '22.09.2026', w: 'Вт', block: 2, mod: 'Л', topic: 'ЖКТ в норме', who: 'Шевякова Е.В.', room: 'Лекционный зал' },
  pr('23.09.2026', 'Ср', 2, 2),
  { d: '24.09.2026', w: 'Чт', block: 2, mod: 'Л', topic: 'Заболевания печени: очаговая и диффузная патология', who: 'Шевякова Е.В.', room: 'Лекционный зал' },
  pr('25.09.2026', 'Пт', 2, 3),
  pr('28.09.2026', 'Пн', 2, 1),
  { d: '29.09.2026', w: 'Вт', block: 2, mod: 'Л', topic: 'Заболевания печени: портальная гипертензия', who: 'Шевякова Е.В.', room: 'Лекционный зал' },
  pr('30.09.2026', 'Ср', 2, 2),
  { d: '01.10.2026', w: 'Чт', block: 2, mod: 'Л', topic: 'Заболевания желчного пузыря и протоков', who: 'Шевякова Е.В.', room: 'Лекционный зал' },
  pr('02.10.2026', 'Пт', 2, 3),
  pr('05.10.2026', 'Пн', 2, 1),
  { d: '06.10.2026', w: 'Вт', block: 2, mod: 'Л', topic: 'Заболевания поджелудочной железы', who: 'Шевякова Е.В.', room: 'Лекционный зал' },
  pr('07.10.2026', 'Ср', 2, 2),
  { d: '08.10.2026', w: 'Чт', block: 2, mod: 'Л·Л', topic: 'Селезёнка (заболевания) + патология желудка и пищевода', who: 'Шевякова Е.В.', room: 'Лекционный зал' },
  pr('09.10.2026', 'Пт', 2, 3),
  pr('12.10.2026', 'Пн', 2, 1),
  { d: '13.10.2026', w: 'Вт', block: 2, mod: 'Л·Л', topic: 'Тонкая/толстая кишка + брюшина и брюшная стенка', who: 'Шевякова Е.В.', room: 'Лекционный зал' },
  pr('14.10.2026', 'Ср', 2, 2),
  { d: '15.10.2026', w: 'Чт', block: 2, mod: 'РЕЗЕРВ', topic: 'Резервный день после блока 2', who: '—', room: '—' },
  pr('16.10.2026', 'Пт', 2, 3),
  pr('19.10.2026', 'Пн', 3, 1),
  { d: '20.10.2026', w: 'Вт', block: 3, mod: 'Л', topic: 'УЗД в урологии (лекция 1)', who: 'Васильева М.А.', room: 'Лекционный зал' },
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
