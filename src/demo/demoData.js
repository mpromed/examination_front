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
  // Тесты блоков курса с лекциями (генетика)
  2001: test(2001, 'Блок 1: НИПТ — контрольный тест', 'Сроки, фетальная фракция, показания, тактика при положительном результате.'),
  2002: test(2002, 'Блок 2: Кариотипирование', 'Разрешение метода, мягкие маркёры, сроки инвазивной диагностики.'),
  2003: test(2003, 'Блок 3: ХМА', 'CNV, выявляемость при МВП, VUS, место WES.'),
  2004: test(2004, 'Блок 4: ПГТ', 'ПГТ-А, ПГТ-М, ПГТ-СР, биопсия трофэктодермы, остаточный риск.'),
  2005: test(2005, 'Блок 5: NGS и преконцепционный скрининг', 'Носительство, риски, панели, показания к WES.'),
}

/* ── Курс с лекциями: реальный адаптивный курс по генетике (Эвоген, 2026):
   текстовые блоки-тезисы и видеолекции Kinescope из course_spec_genetics.json ── */
export const GENETICS_MATERIALS = {
  gen_1: {"local_id": "gen_1", "title": "Введение: структура курса", "kind": "text", "text_body": "<p>Курс состоит из <strong>5 тематических блоков</strong> по генетике и пренатальной диагностике. Каждый блок включает теоретический материал и клинический тест. Если вы не набираете 70% в основном тесте — открывается ремедиационный сценарий. Пройдите его успешно, чтобы перейти к следующему блоку.</p><p>Темы: НИПТ → кариотипирование → ХМА → ПГТ → NGS-диагностика.</p><p>Курс основан на УМП Эвоген «Применение генетических исследований в практике врача-акушера-гинеколога» (2026).</p>"},
  gen_2: {"local_id": "gen_2", "title": "Видеолекция 1: Основы пренатальной диагностики", "kind": "video", "url": "https://kinescope.io/embed/dac9eb81-d413-4733-ae04-ab4d944b8c50", "description": "Введение в методы пренатальной диагностики хромосомных аномалий"},
  gen_3: {"local_id": "gen_3", "title": "Блок 1: НИПТ — неинвазивное пренатальное тестирование", "kind": "text", "text_body": "<p><strong>Ключевые тезисы блока 1 (НИПТ):</strong></p><ul><li>НИПТ — анализ внеклеточной фетальной ДНК из крови матери; проводится с 10 нед беременности</li><li>Чувствительность для трисомии 21 >99,3%; специфичность >99,9%</li><li>Фетальная фракция ≥4% — условие достоверного результата (снижается при ожирении и малом сроке)</li><li>НИПТ — скрининговый, не диагностический тест: положительный результат требует инвазивной верификации</li><li>Показания: возраст ≥35 лет, повышенный риск по комбинированному скринингу, УЗ-маркёры</li></ul>"},
  gen_4: {"local_id": "gen_4", "title": "Видеолекция 2: Кариотипирование и ХМА", "kind": "video", "url": "https://kinescope.io/embed/14e31b0e-9332-411c-84e8-b2326dcaf5b2", "description": "Цитогенетические и молекулярно-цитогенетические методы диагностики"},
  gen_5: {"local_id": "gen_5", "title": "Блок 2: Кариотипирование хромосомных аномалий", "kind": "text", "text_body": "<p><strong>Ключевые тезисы блока 2 (Кариотипирование):</strong></p><ul><li>Стандартный кариотип (GTG-бэндинг) выявляет числовые аномалии и перестройки >5–10 Мб</li><li>«Мягкие маркёры» T21: эхогенный фокус ЛЖ, укороченная бедренная кость, пиелоэктазия, отсутствие носовой косточки</li><li>≥2 мягких маркёра или совокупный риск >1:150 → показание к инвазивной диагностике</li><li>Биопсия ворсин хориона: 10–13 нед; амниоцентез: 15–18 нед</li><li>Мозаицизм <5% может быть пропущен стандартным кариотипом</li></ul>"},
  gen_6: {"local_id": "gen_6", "title": "Видеолекция 3: ХМА и микроделеционные синдромы", "kind": "video", "url": "https://kinescope.io/embed/88e75fe5-2fd7-4d38-a554-f85f047f8144", "description": "Хромосомный микроматричный анализ: принцип, разрешение, клиническое применение"},
  gen_7: {"local_id": "gen_7", "title": "Блок 3: ХМА — хромосомный микроматричный анализ", "kind": "text", "text_body": "<p><strong>Ключевые тезисы блока 3 (ХМА):</strong></p><ul><li>ХМА (CGH-array, SNP-array) выявляет копийные вариации (CNV) по всему геному с разрешением >100 кб</li><li>При нормальном кариотипе + МВП: ХМА выявляет патологию в дополнительных 10–15% случаев</li><li>Наиболее частые синдромы: del22q11.2 (ДиДжордж), del1p36, del16p11.2 (РАС), del7q11.23 (Вильямс)</li><li>ХМА не выявляет сбалансированные транслокации и точечные мутации → при отрицательном ХМА: WES</li><li>VUS (вариант неопределённой значимости) требует консультации генетика и родительского тестирования</li></ul>"},
  gen_8: {"local_id": "gen_8", "title": "Видеолекция 4: ПГТ и преконцепционный скрининг", "kind": "video", "url": "https://kinescope.io/embed/fc0e2e52-c576-470f-a29e-5281d2729e8e", "description": "Преимплантационное генетическое тестирование и скрининг носительства"},
  gen_9: {"local_id": "gen_9", "title": "Блок 4: ПГТ — преимплантационное генетическое тестирование", "kind": "text", "text_body": "<p><strong>Ключевые тезисы блока 4 (ПГТ):</strong></p><ul><li>ПГТ-А (анеуплоидий): показан при возрасте >35 лет, повторных неудачах ЭКО, привычном невынашивании</li><li>ПГТ-М (моногенных болезней): при носительстве АД/АР/Х-сцепленных заболеваний у обоих/одного из родителей</li><li>ПГТ-СР (структурных перестроек): при сбалансированных транслокациях у одного из родителей</li><li>Биопсия трофэктодермы (5–6 день): 5–10 клеток → NGS/ПЦР-анализ</li><li>ПГТ снижает, но не полностью исключает риск: аллельное выпадение, мозаицизм</li></ul>"},
  gen_10: {"local_id": "gen_10", "title": "Блок 5: NGS и преконцепционный скрининг носительства", "kind": "text", "text_body": "<p><strong>Ключевые тезисы блока 5 (NGS и ПС):</strong></p><ul><li>Преконцепционный скрининг выявляет носительство АР- и Х-сцепленных болезней до наступления беременности</li><li>Частые мишени ПС: СМА (SMN1, 1:40–50), муковисцидоз (CFTR, 1:25), ФКУ, НСТ</li><li>При выявлении носительства у обоих — риск больного ребёнка 25%; предлагается ПГТ-М или пренатальная диагностика</li><li>NGS-панели тромбофилии: FV Leiden, FII 20210G>A, MTHFR — при привычном невынашивании</li><li>WES (полноэкзомное секвенирование) — при отрицательных кариотипе и ХМА у ребёнка с НИР/МВП</li></ul>"},
}

export const GENETICS_STEPS = [
  {"kind": "material", "material_local_id": "gen_1"},
  {"kind": "material", "material_local_id": "gen_2"},
  {"kind": "material", "material_local_id": "gen_3"},
  {"kind": "test", "test_id": 2001, "pass_threshold": 70, "remedial_test_ids": []},
  {"kind": "material", "material_local_id": "gen_4"},
  {"kind": "material", "material_local_id": "gen_5"},
  {"kind": "test", "test_id": 2002, "pass_threshold": 70, "remedial_test_ids": []},
  {"kind": "material", "material_local_id": "gen_6"},
  {"kind": "material", "material_local_id": "gen_7"},
  {"kind": "test", "test_id": 2003, "pass_threshold": 70, "remedial_test_ids": []},
  {"kind": "material", "material_local_id": "gen_8"},
  {"kind": "material", "material_local_id": "gen_9"},
  {"kind": "test", "test_id": 2004, "pass_threshold": 70, "remedial_test_ids": []},
  {"kind": "material", "material_local_id": "gen_10"},
  {"kind": "test", "test_id": 2005, "pass_threshold": 70, "remedial_test_ids": []},
]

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
  {
    id: 104,
    title: 'Генетика в акушерстве и гинекологии',
    subtitle: 'Видеолекции + тезисы · 5 блоков',
    description:
      'Применение генетических исследований в практике врача-акушера-гинеколога: НИПТ, кариотипирование, ХМА, ПГТ, NGS. Курс собран из реальной программы ДПО: видеолекции и тезисы блоков.',
    steps: GENETICS_STEPS,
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
  // Курс с лекциями специально не начат: на показе его проходят с нуля.
  104: [],
}

/** Сводка по группам для кабинетов преподавателя и куратора. */
export const DEMO_GROUPS_REPORT = {
  groups: { 1: DEMO_GROUP, 2: DEMO_GROUP_2 },
  courses: {
    101: { id: 101, name: DEMO_COURSES[0].title },
    102: { id: 102, name: DEMO_COURSES[1].title },
    103: { id: 103, name: DEMO_COURSES[2].title },
    104: { id: 104, name: DEMO_COURSES[3].title },
  },
  groups_report: [
    {
      group_id: 1,
      group_users_quantity: 9,
      courses: [
        { course_id: 101, course_tests_quantity: 2, completed_tests_users_quantity: 17, completed_sessions: 17, right_answers: 320, wrong_answers: 60 },
        { course_id: 102, course_tests_quantity: 3, completed_tests_users_quantity: 14, completed_sessions: 14, right_answers: 190, wrong_answers: 140 },
        { course_id: 103, course_tests_quantity: 2, completed_tests_users_quantity: 4, completed_sessions: 4, right_answers: 41, wrong_answers: 12 },
        { course_id: 104, course_tests_quantity: 5, completed_tests_users_quantity: 11, completed_sessions: 11, right_answers: 158, wrong_answers: 34 },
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

const ALL_MATERIALS = { ...MATERIALS, ...GENETICS_MATERIALS }

export function demoCourseDetail(courseId) {
  const c = DEMO_COURSES.find((x) => x.id === Number(courseId))
  if (!c) return null
  const testIds = c.steps.filter((s) => s.kind === 'test').map((s) => s.test_id)
  const materials = c.steps
    .filter((s) => s.kind === 'material')
    .map((s) => ALL_MATERIALS[s.material_local_id])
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
