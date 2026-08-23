/**
 * Ролевые кабинеты платформы (функционал перенесён из uzd-platform-handoff).
 *
 * Ровно три кабинета (решение зафиксировано в исходном проекте — роли не множить):
 *  - student  («Ординатор»)  — потребляет: курсы, трек по темам, задания.
 *                              Доступен любому авторизованному (роль user-part).
 *  - teacher  («Преподаватель») — свои группы/студенты, сигналы отклонений,
 *                              валидация сгенерированных заданий.
 *                              Требует роль group-reporter или division-reporter.
 *  - curator  («Куратор образовательного процесса») — администрирует систему:
 *                              контент-банк, построение программы/курса из документов,
 *                              массовые сигналы. Требует роль admin-part.
 *
 * Кабинет — не отдельный раздел, а оболочка всего приложения: страницы платформы
 * (курс, результаты, отчёты) рендерятся внутри выбранного кабинета, поэтому
 * навигация сайдбара описана здесь маршрутами, а не внутренними вкладками.
 */

export const CABINETS = [
  {
    key: 'student',
    title: 'Студент',
    shortTitle: 'Кабинет студента',
    subtitle: 'Мои курсы, трек по темам, прогресс обучения и задания.',
    color: '#6FBF8B',
    hasAccess: () => true,
  },
  {
    key: 'teacher',
    title: 'Преподаватель',
    shortTitle: 'Кабинет преподавателя',
    subtitle: 'Закреплённые группы, сигналы по студентам и проверка заданий.',
    color: '#7FB9BD',
    hasAccess: (roles) => roles.includes('group-reporter') || roles.includes('division-reporter'),
  },
  {
    key: 'curator',
    title: 'Куратор образовательного процесса',
    shortTitle: 'Кабинет куратора',
    subtitle: 'Контент-банк, построение программы из документов и сигналы по когорте.',
    color: '#D3A34E',
    hasAccess: (roles) => roles.includes('admin-part'),
  },
]

export function availableCabinets(roles) {
  const r = Array.isArray(roles) ? roles : []
  return CABINETS.filter((c) => c.hasAccess(r))
}

export function cabinetByKey(key) {
  return CABINETS.find((c) => c.key === key) || null
}

export function homeRoute(key) {
  return `/cab/${key}/desk`
}

export function getStoredRoles() {
  try {
    const arr = JSON.parse(localStorage.getItem('userRoles') || '[]')
    return Array.isArray(arr) ? arr : []
  } catch {
    return []
  }
}

/** Выбранный кабинет: определяет, какой сайдбар оборачивает всё приложение. */
export function getActiveCabinet() {
  const cabinet = cabinetByKey(localStorage.getItem('activeCabinet'))
  if (!cabinet || !cabinet.hasAccess(getStoredRoles())) return null
  return cabinet.key
}

export function setActiveCabinet(key) {
  try {
    if (key) localStorage.setItem('activeCabinet', key)
    else localStorage.removeItem('activeCabinet')
  } catch {
    /* приватный режим браузера */
  }
}

const starts = (path, prefix) => String(path).toLowerCase().startsWith(prefix)

/**
 * Пункты сайдбара кабинета. Часть ведёт на страницы кабинета (/cab/...),
 * часть — на общие страницы платформы (курс, результаты, отчёты): они
 * открываются здесь же, внутри кабинета.
 */
export function navItems(role, ctx = {}) {
  const reportsRoute = ctx.isReporter === 'division-reporter' ? '/ReporterResults' : '/GroupsResults'

  if (role === 'student') {
    const items = [
      { key: 'desk', label: 'Рабочий стол', icon: 'desk', to: '/cab/student/desk' },
      {
        key: 'courses', label: 'Мои курсы', icon: 'courses', to: '/cab/student/courses',
        match: (p) => starts(p, '/cab/student/courses') || starts(p, '/course/'),
      },
      { key: 'track', label: 'Мой трек', icon: 'track', to: '/cab/student/track' },
      {
        key: 'results', label: 'Мои результаты', icon: 'stats', to: '/UserResultsPage',
        match: (p) => starts(p, '/userresultspage') || starts(p, '/courseresults'),
      },
      { key: 'sched', label: 'Расписание', icon: 'sched', to: '/cab/student/sched' },
      {
        key: 'materials', label: 'Материалы занятий', icon: 'file', to: '/cab/student/materials',
        // счётчик непрочитанных заданий приходит из оболочки кабинета
        badge: ctx.newNotes || 0,
      },
    ]
    // В ряд мобильных вкладок помещается пять пунктов: страница результатов —
    // таблица во всю ширину, на телефоне она и так неудобна, а сводка по
    // прогрессу есть на рабочем столе.
    return ctx.isMobile ? items.filter((i) => i.key !== 'results') : items
  }

  if (role === 'teacher') {
    // Детальные отчёты — таблицы во всю ширину, на телефоне их не показываем:
    // сводка по группам и курсам есть на странице «Мои студенты».
    const items = [
      { key: 'desk', label: 'Рабочий стол', icon: 'desk', to: '/cab/teacher/desk' },
      { key: 'students', label: 'Мои студенты', icon: 'students', to: '/cab/teacher/students' },
      { key: 'sched', label: 'Моё расписание', icon: 'sched', to: '/cab/teacher/sched' },
      {
        key: 'lessons', label: 'Материалы занятий', icon: 'slides', to: '/cab/teacher/lessons',
        match: (p) => starts(p, '/cab/teacher/lessons'),
      },
      {
        key: 'practice', label: 'Практика', icon: 'hw', to: '/cab/teacher/practice',
        match: (p) => starts(p, '/cab/teacher/practice'),
      },
      {
        key: 'reports', label: 'Отчёты по группам', icon: 'stats', to: reportsRoute,
        match: (p) => ['/groupsresults', '/reporterresults', '/divisionresults', '/divisiondetails',
          '/divisioncoursesdetails', '/divisionusersdetails', '/divisiontestdetails', '/userdetails',
          '/admindivisions'].some((x) => starts(p, x)),
      },
      { key: 'feedback', label: 'Обратная связь', icon: 'review', to: '/Feedback' },
      { key: 'review', label: 'На проверке', icon: 'review', to: '/cab/teacher/review' },
    ]
    // На телефоне в ряд вкладок помещается пять пунктов: убираем отчёты
    // (таблицы во всю ширину), обратную связь и очередь проверки — они есть
    // на рабочем столе.
    const hiddenOnMobile = ['reports', 'feedback', 'review']
    return ctx.isMobile ? items.filter((i) => !hiddenOnMobile.includes(i.key)) : items
  }

  return [
    { key: 'desk', label: 'Рабочий стол', icon: 'desk', to: '/cab/curator/desk' },
    { key: 'content', label: 'Контент-банк', icon: 'courses', to: '/cab/curator/content' },
    { key: 'program', label: 'Программостроитель', icon: 'program', to: '/cab/curator/program' },
    { key: 'sched', label: 'Расписание', icon: 'sched', to: '/cab/curator/sched' },
    { key: 'signals', label: 'Сигналы', icon: 'signals', to: '/cab/curator/signals' },
  ]
}

/**
 * Значки «!» — единый источник текста для мест интерфейса, где сейчас
 * имитация, а не реальная логика (паттерн перенесён из uzd-макета).
 * По мере реализации соответствующий пункт убирается вместе со значком.
 */
export const SIM_NOTES = {
  'content-upload':
    'Здесь должна быть логика: документ реально сохраняется и разбирается в контент-банк на элементы контента (chunk: тезис/слайд, методология, задание контроля), а не просто добавляется в список файлов. Это следующий этап — генерация курса из загруженных документов.',
  'content-classify':
    'Тип определяет, как файл участвует в генерации: «Программа» и «Расписание» разбираются структурно — план, список тем и часы, без векторизации; «Клинрек» и «Контент» режутся на чанки и индексируются для гибридного поиска по теме. Тип угадывается по названию файла и папки, куратор может поправить его вручную для каждого файла или сразу для всей папки.',
  'program-gen':
    'Кнопка показывает будущий сценарий: загруженные документы попадают в векторную базу, по ней собирается дерево тем, программа и задания контроля. Сейчас за кнопкой заранее подготовленный результат — так же, как курсы собираются сегодня вручную через векторизацию базы.',
  'assessment-lifecycle':
    'Здесь должна быть логика: задание — это assessment-item с жизненным циклом «сгенерировано LLM / импортировано → на проверке у преподавателя → одобрено/отклонено/отредактировано → активно в банке», с аудитом.',
  'review-decision':
    'Здесь должна быть логика: решение преподавателя должно менять статус задания в контент-банке и записываться в аудит, а не просто скрывать кнопки на экране.',
  'practice-track':
    'Здесь должна быть логика модуля practice: отметки супервизора уходят в домен practice на бэкенде (practice_rubrics и practice_sessions), балл и номер попытки считает сервер, а зачёт по манипуляции попадает в трек ординатора наравне с результатами тестов. Сейчас отметки живут в браузере преподавателя.',
  'track-score':
    'Здесь балл по теме — лучший результат по тесту из реальных сессий. В целевой модели балл непрерывный (0–100), не фиксируется после события, а затухает во времени к остаточному минимуму; пересечение порога запускает напоминание студенту или эскалацию преподавателю.',
  'signal-escalation':
    'Здесь должна быть логика: эскалация преподавателю/куратору должна срабатывать автоматически при глубоком или давнем провале балла ниже порога.',
  'mass-signal':
    'Массовый сигнал (много студентов проваливают одну тему) должен идти куратору и одновременно обратно в контент-банк как триггер на пересмотр материала — замкнутый цикл «контент → студент → сигнал → контент».',
  'schedule-algo':
    'Кнопка показывает, как это будет работать: сейчас за ней заранее подготовленное расписание, а в рабочей версии его строит алгоритм по данным программы — лекторы и их отпуска, праздничный календарь, шаблон недели учреждения, ротация групп и занятость аудиторий.',
  'student-schedule':
    'Показаны занятия вашей подгруппы: лекции идут потоком, а практика и семинары разведены по подгруппам, поэтому расписание студента и преподавателя не совпадают. В рабочей версии подгруппа берётся из данных группы, а не задаётся демо-настройкой.',
  'lesson-package':
    'Пакет занятия (цель, обязательные тезисы, слайды) в рабочей версии собирается из контент-банка: документы разбираются на элементы контента, слайды генерируются по теме занятия и попадают к преподавателю в статусе «черновик» — до его подтверждения ординаторы их не видят. Сейчас показаны заранее подготовленные пакеты, кнопки подтверждения меняют только экран.',
  'teacher-schedule':
    'Занятия отбираются по преподавателю из расписания, которое построил куратор. В рабочей версии сюда же попадут замены, переносы и занятость аудиторий; сейчас это демонстрация связки «куратор построил → преподаватель увидел своё».',
  'doc-state':
    'Здесь должна быть реальная загрузка документа в контент-банк с разбором содержимого. Сейчас отмечается только статус; список хранится локально в браузере.',
  'curator-assignment':
    'Здесь должна быть постоянная связь «преподаватель ↔ студент» (CuratorAssignment). Сейчас показаны группы, доступные по роли reporter, а статус — сводная статистика по тестам.',
}
