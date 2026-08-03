/**
 * Данные демо-версии платформы (VITE_DEMO_MODE=true).
 *
 * Демо показывает три ролевых кабинета без бэкенда: сервисы отдают эти фикстуры
 * вместо запросов к API. Содержание — программа ординатуры УЗД (тот же предмет,
 * что в исходном макете), чтобы демо было связным для заказчика.
 *
 * В обычной сборке файл не используется: все обращения к нему закрыты isDemo().
 */

const svg = (text, color) =>
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200">
      <rect width="320" height="200" fill="${color}"/>
      <path d="M0 150 Q60 120 100 140 T190 130 T320 145" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="3"/>
      <text x="24" y="60" font-family="Inter, sans-serif" font-size="19" font-weight="600" fill="#fff">${text}</text>
    </svg>`
  )

export const DEMO_USER = {
  login: 'demo',
  name: 'Иванов Пётр Сергеевич',
  // Все три роли сразу — чтобы на показе открывался любой кабинет.
  roles: ['user-part', 'public-tests', 'group-reporter', 'admin-part'],
}

export const DEMO_GROUP = { id: 1, name: 'Ординаторы УЗД · 1 год' }
export const DEMO_GROUP_2 = { id: 2, name: 'Ординаторы УЗД · 2 год' }
export const DEMO_DIVISION = { id: 1, name: 'Кафедра лучевой диагностики' }
export const DEMO_COMPANY = { id: 1, name: 'Клинический центр · ординатура' }

const MATERIALS = {
  mat_1: {
    local_id: 'mat_1',
    title: 'Физические основы ультразвука',
    kind: 'text',
    text_body:
      '<h3>Физические основы ультразвука</h3><p>Ультразвук — механические колебания частотой выше 20 кГц. В диагностике используют диапазон 2–15 МГц: чем выше частота, тем лучше разрешение и тем меньше глубина проникновения.</p><p>Ключевые параметры: длина волны, акустический импеданс тканей, коэффициент затухания. На границе сред с разным импедансом возникает отражение — именно оно формирует изображение.</p>',
  },
  mat_2: {
    local_id: 'mat_2',
    title: 'Биологическое действие УЗ и безопасность',
    kind: 'text',
    text_body:
      '<h3>Биологическое действие УЗ</h3><p>Два основных механизма: тепловой (поглощение энергии тканями) и механический (кавитация). Контролируются индексами TI и MI, которые выводятся на экран прибора.</p><p>Принцип ALARA: интенсивность и время экспозиции — настолько низкие, насколько это разумно достижимо.</p>',
  },
  mat_3: {
    local_id: 'mat_3',
    title: 'Ультразвуковая анатомия печени и желчного пузыря',
    kind: 'text',
    text_body:
      '<h3>Печень и желчный пузырь в норме</h3><p>Сегментарное строение печени по Couinaud, нормальные размеры долей, эхогенность паренхимы в сравнении с корковым веществом почки.</p><p>Желчный пузырь: толщина стенки до 3 мм натощак, содержимое анэхогенное, диаметр холедоха до 6 мм.</p>',
  },
  mat_4: {
    local_id: 'mat_4',
    title: 'Протокол исследования органов брюшной полости',
    kind: 'text',
    text_body:
      '<h3>Протокол исследования</h3><p>Подготовка пациента, положение датчика, обязательные срезы и измерения. Порядок описания: печень → желчный пузырь и протоки → поджелудочная железа → селезёнка → сосуды.</p><p>Обязательные элементы заключения и типичные ошибки протоколирования.</p>',
  },
  mat_5: {
    local_id: 'mat_5',
    title: 'Ультразвуковая анатомия почек и мочевыводящих путей',
    kind: 'text',
    text_body:
      '<h3>Почки в норме</h3><p>Размеры, толщина паренхимы, кортико-медуллярная дифференцировка, состояние чашечно-лоханочной системы. Оценка мочевого пузыря и объёма остаточной мочи.</p>',
  },
}

const test = (id, name, text) => ({
  id,
  name,
  text_body: text,
  description: text,
  image_url_1: svg(`Тест ${id}`, '#0E7C86'),
  test_type_id: 1,
  external_url: '',
})

export const DEMO_TESTS = {
  1001: test(1001, 'Физика ультразвука: контрольный тест', 'Частоты, разрешение, артефакты, режимы сканирования.'),
  1002: test(1002, 'Безопасность УЗ-исследования', 'Тепловой и механический индексы, принцип ALARA.'),
  1003: test(1003, 'Печень и желчный пузырь в норме', 'Нормальная анатомия, размеры, эхогенность.'),
  1004: test(1004, 'Заболевания печени: очаговая и диффузная патология', 'Дифференциальная диагностика очаговых образований.'),
  1005: test(1005, 'Заболевания желчного пузыря и протоков', 'ЖКБ, холецистит, полипы, билиарная гипертензия.'),
  1006: test(1006, 'Почки в норме', 'Размеры, паренхима, ЧЛС, допплеровская оценка.'),
  1007: test(1007, 'Обструктивная уропатия', 'Гидронефроз, конкременты, дифференциальная диагностика.'),
}

export const DEMO_COURSES = [
  {
    id: 101,
    title: 'Блок 1. Физика ультразвука',
    subtitle: 'Онгоев Н.А. · 2 лекции',
    description: 'Физические основы УЗ, биологическое действие, безопасность исследования.',
    steps: [
      { kind: 'material', material_local_id: 'mat_1' },
      { kind: 'test', test_id: 1001, pass_threshold: 70, remedial_test_ids: [] },
      { kind: 'material', material_local_id: 'mat_2' },
      { kind: 'test', test_id: 1002, pass_threshold: 70, remedial_test_ids: [] },
    ],
  },
  {
    id: 102,
    title: 'Блок 2. УЗД органов брюшной полости',
    subtitle: 'Шевякова Е.В. · 12 лекций',
    description: 'Нормальная анатомия и патология печени, желчного пузыря, поджелудочной железы, селезёнки.',
    steps: [
      { kind: 'material', material_local_id: 'mat_3' },
      { kind: 'test', test_id: 1003, pass_threshold: 70, remedial_test_ids: [] },
      { kind: 'material', material_local_id: 'mat_4' },
      { kind: 'test', test_id: 1004, pass_threshold: 70, remedial_test_ids: [1005] },
      { kind: 'test', test_id: 1005, pass_threshold: 70, remedial_test_ids: [] },
    ],
  },
  {
    id: 103,
    title: 'Блок 3. УЗД в уронефрологии',
    subtitle: 'Васильева М.А. · 8 лекций',
    description: 'Почки, мочевыводящие пути, предстательная железа: норма и патология.',
    steps: [
      { kind: 'material', material_local_id: 'mat_5' },
      { kind: 'test', test_id: 1006, pass_threshold: 70, remedial_test_ids: [] },
      { kind: 'test', test_id: 1007, pass_threshold: 70, remedial_test_ids: [] },
    ],
  },
]

/** Сессии пользователя: блок 1 сдан, в блоке 2 один тест ниже порога. */
export const DEMO_RESULTS = [
  { course_id: 101, test_id: 1001, is_complete: true, right_answers: 18, wrong_answers: 2 },
  { course_id: 101, test_id: 1002, is_complete: true, right_answers: 16, wrong_answers: 4 },
  { course_id: 102, test_id: 1003, is_complete: true, right_answers: 17, wrong_answers: 3 },
  { course_id: 102, test_id: 1004, is_complete: true, right_answers: 7, wrong_answers: 5 },
]

/** Просмотренные материалы (кладутся в localStorage при входе в демо). */
export const DEMO_VIEWED_MATERIALS = {
  101: ['mat_1', 'mat_2'],
  102: ['mat_3', 'mat_4'],
  103: [],
}

/** Сводка по группам для кабинетов преподавателя и куратора. */
export const DEMO_GROUPS_REPORT = {
  groups: { 1: DEMO_GROUP, 2: DEMO_GROUP_2 },
  courses: {
    101: { id: 101, name: DEMO_COURSES[0].title },
    102: { id: 102, name: DEMO_COURSES[1].title },
    103: { id: 103, name: DEMO_COURSES[2].title },
  },
  groups_report: [
    {
      group_id: 1,
      group_users_quantity: 9,
      courses: [
        { course_id: 101, course_tests_quantity: 2, completed_tests_users_quantity: 17, completed_sessions: 17, right_answers: 320, wrong_answers: 60 },
        { course_id: 102, course_tests_quantity: 3, completed_tests_users_quantity: 14, completed_sessions: 14, right_answers: 190, wrong_answers: 140 },
        { course_id: 103, course_tests_quantity: 2, completed_tests_users_quantity: 4, completed_sessions: 4, right_answers: 41, wrong_answers: 12 },
      ],
    },
    {
      group_id: 2,
      group_users_quantity: 7,
      courses: [
        { course_id: 102, course_tests_quantity: 3, completed_tests_users_quantity: 19, completed_sessions: 19, right_answers: 244, wrong_answers: 61 },
        { course_id: 103, course_tests_quantity: 2, completed_tests_users_quantity: 9, completed_sessions: 9, right_answers: 92, wrong_answers: 71 },
      ],
    },
  ],
}

export const DEMO_DIVISIONS_REPORT = {
  divisions: { 1: DEMO_DIVISION },
  courses: DEMO_GROUPS_REPORT.courses,
  divisions_report: [
    {
      division_id: 1,
      division_users_quantity: 16,
      courses: DEMO_GROUPS_REPORT.groups_report[0].courses,
    },
  ],
}

export function demoCourseDetail(courseId) {
  const c = DEMO_COURSES.find((x) => x.id === Number(courseId))
  if (!c) return null
  const testIds = c.steps.filter((s) => s.kind === 'test').map((s) => s.test_id)
  const materials = c.steps
    .filter((s) => s.kind === 'material')
    .map((s) => MATERIALS[s.material_local_id])
    .filter(Boolean)
  return {
    course: {
      id: c.id,
      title: c.title,
      subtitle: c.subtitle,
      description: c.description,
      is_active: true,
      body: {
        adaptive: { version: 1, enabled: true, steps: c.steps },
        materials,
        randomization: { version: 1, enabled: false, module_id: null, slots: [] },
      },
      modules: [
        {
          id: c.id * 10,
          name: c.title,
          title: c.title,
          module_tests: testIds.map((tid) => ({ id: tid, test_id: tid, test: DEMO_TESTS[tid] })),
        },
      ],
    },
    statuses: { test_status: {} },
  }
}

export function demoGroupCourses() {
  return {
    group_courses: [
      {
        group_id: DEMO_GROUP.id,
        division_id: DEMO_DIVISION.id,
        courses: DEMO_COURSES.map((c) => ({
          id: c.id,
          title: c.title,
          subtitle: c.subtitle,
          description: c.description,
          image_url_1: svg(c.title.split('.')[0], '#0A5A61'),
        })),
      },
    ],
  }
}
