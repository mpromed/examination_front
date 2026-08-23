<template>
  <!-- ======== РАБОЧИЙ СТОЛ ======== -->
  <div v-if="page === 'desk'" class="page">
    <div class="page-inner">
      <div class="page-head">
        <h1>Рабочий стол</h1>
        <p>Добро пожаловать{{ loginInfo.userName ? ', ' + loginInfo.userName : '' }}</p>
      </div>
      <div v-if="loading" class="wg-empty">Загрузка данных…</div>
      <div v-else class="widget-grid">
        <!-- главный блок экрана: следующий шаг обучения -->
        <WidgetCard title="Продолжить обучение" icon="track" hero>
          <template v-if="nextCourse">
            <div class="hero-title">{{ nextCourse.title }}</div>
            <div class="hero-meta">
              Шаг {{ nextCourse.currentStep.index + 1 }} из {{ nextCourse.sequence.length }} ·
              {{ stepLabel(nextCourse, nextCourse.currentStep) }}
            </div>
            <div class="hero-actions">
              <button class="btn hero-btn" @click="openCourse(nextCourse)">Продолжить →</button>
              <div class="hero-progress">
                <div class="progress-bar"><i :style="{ width: (nextCourse.progressPercent || 0) + '%' }"></i></div>
                <span class="num">{{ nextCourse.progressPercent || 0 }}%</span>
              </div>
            </div>
          </template>
          <template v-else-if="courses.length">
            <div class="hero-title">{{ courses[0].title }}</div>
            <div class="hero-meta">Все доступные шаги пройдены — можно повторить материал</div>
            <div class="hero-actions">
              <button class="btn hero-btn" @click="openCourse(courses[0])">Открыть курс →</button>
            </div>
          </template>
          <div v-else class="wg-empty">Курсы пока не назначены</div>
        </WidgetCard>

        <WidgetCard title="Мои курсы" icon="courses">
          <div class="wg-count">{{ courses.length }}</div>
          <div class="wg-sub">назначено курсов</div>
          <div v-for="c in courses.slice(0, 3)" :key="c.id" class="wg-row">
            <span class="wgn">{{ c.title }}</span>
            <span class="wgd">{{ c.progressPercent == null ? '—' : c.progressPercent + '%' }}</span>
          </div>
          <button class="wg-link" @click="$router.push('/cab/student/courses')">Перейти к курсам →</button>
        </WidgetCard>

        <WidgetCard title="Мои результаты" icon="stats">
          <div class="wg-count">{{ passedTests }}<span style="font-size: 15px; color: var(--ink-faint)"> / {{ totalTests }}</span></div>
          <div class="wg-sub">тестов сдано (из назначенных в курсах)</div>
          <button class="wg-link" @click="$router.push('/UserResultsPage')">Подробные результаты →</button>
        </WidgetCard>

        <WidgetCard title="Новые задания" icon="file" :alert="newNotes.length > 0">
          <template v-if="newNotes.length">
            <div class="wg-count">{{ newNotes.length }}</div>
            <div class="wg-sub">новых заданий от преподавателя</div>
            <div v-for="n in newNotes.slice(0, 3)" :key="n.lessonId" class="wg-row">
              <span class="wgn">
                <span class="kind-pill" :class="`k-${noteKind(n.note.kind).key}`">
                  {{ noteKind(n.note.kind).short }}
                </span>
                {{ n.row.topic }}
              </span>
              <span class="wgd">{{ n.row.d.slice(0, 5) }}</span>
            </div>
            <button class="wg-link" @click="$router.push('/cab/student/materials')">
              Открыть задания →
            </button>
          </template>
          <div v-else class="wg-empty">Новых заданий нет</div>
        </WidgetCard>

        <WidgetCard title="Требует внимания" icon="alert" :alert="critItems.length > 0" sim-tip="track-score">
          <template v-if="critItems.length">
            <div v-for="(it, i) in critItems.slice(0, 2)" :key="i" class="wg-achieve" style="margin-bottom: 10px">
              <div class="wg-achieve-icon crit"><CabIcon name="alert" /></div>
              <div>
                <b>{{ it.testName }}</b>
                <span>{{ it.courseTitle }} · балл {{ Math.round(it.bestPercent) }} — ниже порога {{ it.threshold }}</span>
              </div>
            </div>
            <button class="wg-link" @click="$router.push('/cab/student/track')">Перейти к треку →</button>
          </template>
          <div v-else class="wg-empty">Отклонений нет</div>
        </WidgetCard>
      </div>
    </div>
  </div>

  <!-- ======== МОИ КУРСЫ ======== -->
  <div v-if="page === 'courses'" class="page">
    <div class="page-inner">
      <div class="page-head">
        <h1>Мои курсы</h1>
        <p>Курсы, назначенные вашим группам</p>
      </div>
      <div v-if="loading" class="wg-empty">Загрузка данных…</div>
      <div v-else-if="!courses.length" class="wg-empty">Курсы пока не назначены</div>
      <div v-else class="card">
        <div v-for="c in courses" :key="c.id" class="hw-item">
          <div class="hw-top">
            <span class="hw-tag">{{ c.adaptive ? 'адаптивный' : 'стандартный' }}</span>
            <span v-if="c.progressPercent != null" class="hw-type">прогресс {{ c.progressPercent }}%</span>
          </div>
          <div class="hw-title">{{ c.title }}</div>
          <div v-if="c.subtitle" style="font-size: 12.5px; color: var(--ink-soft)">{{ c.subtitle }}</div>
          <div class="hw-bottom">
            <div class="progress-bar"><i :style="{ width: (c.progressPercent || 0) + '%' }"></i></div>
            <button class="hw-link" @click="openCourse(c)">Открыть курс →</button>
          </div>
        </div>
      </div>

      <template v-if="generatedTests.length">
        <div class="page-head" style="margin-top: 26px">
          <h2 style="font-size: 15px; margin: 0">Новое: сгенерировано куратором</h2>
          <p>Материал собран из загруженных документов и одобрен преподавателем — задания те же, что и в курсах</p>
        </div>
        <div class="card">
          <div v-for="pkg in generatedTests" :key="pkg.id" class="hw-item">
            <div class="hw-top">
              <span class="hw-tag">{{ pkg.program }}</span>
              <span v-if="attemptFor(pkg)" class="hw-type" :class="attemptFor(pkg).passed ? '' : 'crit'">
                лучший результат {{ attemptFor(pkg).score }}%
              </span>
            </div>
            <div class="hw-title">{{ pkg.topic }}</div>
            <div style="font-size: 12.5px; color: var(--ink-soft)">
              {{ pkg.test.questions.length }} вопросов + клинический сценарий из {{ pkg.case.steps.length }} шагов
            </div>
            <div class="hw-bottom">
              <div class="progress-bar"><i :style="{ width: (attemptFor(pkg)?.score || 0) + '%' }"></i></div>
              <button class="hw-link" @click="playGenerated(pkg)">
                {{ attemptFor(pkg) ? 'Пройти ещё раз →' : 'Пройти тест →' }}
              </button>
            </div>
          </div>
        </div>
      </template>
    </div>
  </div>

  <!-- ======== МОЙ ТРЕК ======== -->
  <div v-if="page === 'track'" class="page">
    <div class="page-inner">
      <div class="page-head">
        <h1>Мой трек <SimFlag tip="track-score" /></h1>
        <p>Балл — лучший результат по тесту; порог задаёт курс</p>
      </div>
      <div v-if="loading" class="wg-empty">Загрузка данных…</div>
      <template v-else>
        <div class="roadmap" style="margin-bottom: 18px">
          <div
            v-for="(c, i) in courses"
            :key="c.id"
            class="rm-step"
            :class="roadmapState(c)"
          >
            <div class="rm-n">КУРС {{ String(i + 1).padStart(2, '0') }}</div>
            <div class="rm-t">{{ c.title }}</div>
          </div>
        </div>

        <div v-for="c in courses" :key="'trk' + c.id" class="card" style="margin-bottom: 18px">
          <div class="track-row" style="background: var(--bg); border-radius: var(--radius) var(--radius) 0 0">
            <div class="track-topic"><div class="tt">{{ c.title }}</div>
              <div class="ts">{{ c.adaptive ? 'адаптивная последовательность' : 'стандартный режим' }}</div>
            </div>
            <span class="score-num">{{ c.progressPercent == null ? '—' : c.progressPercent + '%' }}</span>
          </div>
          <div v-for="s in c.sequence" :key="s.index" class="track-row">
            <div class="track-topic">
              <div class="tt">{{ stepLabel(c, s) }}</div>
              <div class="ts">шаг {{ s.index + 1 }}{{ s.kind === 'test' && s.pass_threshold ? ' · порог ' + s.pass_threshold + '%' : '' }}</div>
            </div>
            <span class="state-pill" :class="stepState(s).cls">{{ stepState(s).label }}</span>
            <span class="score-num">{{ s.bestPercent == null ? '—' : Math.round(s.bestPercent) }}</span>
          </div>
          <div v-if="!c.sequence.length" class="track-row">
            <div class="track-topic"><div class="ts">Для этого курса последовательность не настроена</div></div>
          </div>
        </div>
      </template>
    </div>
  </div>

  <!-- ======== РАСПИСАНИЕ (демо) ======== -->
  <div v-if="page === 'sched'" class="page">
    <div class="page-inner">
      <div class="page-head">
        <h1>Расписание <SimFlag tip="student-schedule" /></h1>
        <p>
          Группа {{ DEMO_STUDENT_GROUP }} · лекции идут потоком, практика и семинары — только у вашей подгруппы
        </p>
      </div>

      <!-- расписание строит куратор — до этого показывать нечего -->
      <div v-if="!scheduleBuilt" class="card">
        <div class="empty-state">
          <div class="empty-state__icon"><CabIcon name="sched" /></div>
          <div class="empty-state__title">Расписание ещё не опубликовано</div>
          <div class="empty-state__text">
            Куратор образовательного процесса пока не построил расписание учреждения.
            Как только оно появится, здесь будут занятия вашей группы с датами и аудиториями.
          </div>
        </div>
      </div>
      <ScheduleCalendar v-else :rows="myGroupRows" perspective="student" />
    </div>
  </div>

  <!-- ======== МАТЕРИАЛЫ ЗАНЯТИЙ: заметки и файлы от преподавателя ======== -->
  <div v-if="page === 'materials'" class="page">
    <div class="page-inner">
      <div class="page-head">
        <h1>Задания и материалы</h1>
        <p>
          Что задал преподаватель к занятиям и какие файлы к этому приложил.
          Часть файлов общая для группы, часть — только для вашего варианта.
        </p>
      </div>

      <div v-if="!lessonNotes.length" class="card">
        <div class="empty-state">
          <div class="empty-state__icon"><CabIcon name="file" /></div>
          <div class="empty-state__title">Заданий пока нет</div>
          <div class="empty-state__text">
            Здесь появятся домашние задания, подготовка к занятиям и файлы к ним —
            преподаватель выкладывает их перед парой или сразу после неё.
          </div>
        </div>
      </div>

      <div v-for="n in lessonNotes" :key="n.lessonId" class="card note-card" :class="{ 'is-new': n.isNew }">
        <button class="note-head" @click="toggleNote(n.lessonId)">
          <div class="lesson-date">
            <span class="num">{{ n.row.d.slice(0, 5) }}</span>
            <span class="lesson-week">{{ n.row.w }}</span>
          </div>
          <div class="lesson-main">
            <div class="lesson-topic">
              <span v-if="n.isNew" class="new-dot" title="Новое задание"></span>
              <span class="kind-pill" :class="`k-${noteKind(n.note.kind).key}`">
                {{ noteKind(n.note.kind).label }}
              </span>
              {{ n.row.topic }}
            </div>
            <div class="ts">{{ noteSummary(n) }}</div>
          </div>
          <span v-if="n.note.variantCount > 1" class="state-pill warn">вариант {{ n.variant }}</span>
          <CabIcon name="chevron" class="note-chevron" :class="{ open: openNotes[n.lessonId] }" />
        </button>

        <div v-if="openNotes[n.lessonId]" class="note-open">
          <p v-if="n.note.text" class="note-read">{{ n.note.text }}</p>

          <div v-for="f in n.files" :key="f.fileId" class="doc-row">
            <CabIcon name="file" class="fi" />
            <div class="doc-row-name">
              {{ f.name }}
              <div class="ts">{{ formatSize(f.size) }}</div>
            </div>
            <span class="state-pill" :class="f.variant ? 'warn' : 'pending'">
              {{ f.variant ? 'вариант ' + f.variant : 'для всех' }}
            </span>
            <button
              class="btn tiny"
              :disabled="!canDownload(f)"
              :title="canDownload(f) ? 'Скачать файл' : 'Файл загружен в другой сессии браузера'"
              @click="download(f)"
            >Скачать</button>
          </div>

          <div v-if="n.files.length && !n.files.every(canDownload)" class="note-empty">
            Часть файлов недоступна: в демо без сервера файл живёт в памяти вкладки,
            в которой преподаватель его загрузил.
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import WidgetCard from '@/components/Cabinet/WidgetCard.vue'
import CabIcon from '@/components/Cabinet/CabIcon.vue'
import SimFlag from '@/components/Cabinet/SimFlag.vue'
import ScheduleCalendar from '@/components/Cabinet/ScheduleCalendar.vue'
import scenarious from '@/Services/scenarious'
import { useLoginInfo } from '@/stores/logInfo'
import { useGlobalStore } from '@/stores/globalStore'
import {
  getAdaptiveConfig,
  computeAdaptiveSequence,
  getViewedMaterialIds,
  buildMaterialsMap,
  getCourseResetCounter,
} from '@/utils/courseAdaptive'
import {
  isScheduleBuilt, studentRows, DEMO_STUDENT_GROUP, DEMO_STUDENT_ID,
} from '@/utils/cabinetSchedule'
import { formatSize, markNoteSeen, noteKind, publishedNotesFor } from '@/utils/lessonNotes'
import { lessonId } from '@/utils/lessonMaterials'
import { downloadFileBlob, hasFileBlob } from '@/utils/presentationStore'
import { bestAttempt, openGeneratedTest, studentPool } from '@/utils/generatedContent'
import { EventBus } from '@/Services/eventBus'

const router = useRouter()
const loginInfo = useLoginInfo()
const route = useRoute()
// Страница кабинета приходит из маршрута /cab/<роль>/<страница>.
const page = computed(() => route.params.page || 'desk')
const globalStore = useGlobalStore()



const loading = ref(true)
// Расписание публикует куратор — флаг общий для всех кабинетов.
const scheduleBuilt = ref(isScheduleBuilt())
// Студент видит поток и свою подгруппу — у преподавателя набор занятий другой.
const myGroupRows = computed(() => studentRows())
const courses = ref([]) // {id,title,subtitle,group_id,division_id,adaptive,sequence,testsById,progressPercent}

// Тесты, которые куратор сгенерировал из документов и одобрил преподаватель.
// Живут вне обычных курсов — источник истины localStorage (utils/generatedContent.js).
const generatedTests = ref(studentPool())
const refreshGenerated = () => { generatedTests.value = studentPool() }
const attemptFor = (pkg) => bestAttempt(pkg)
const playGenerated = (pkg) => openGeneratedTest(pkg)
// DemoTestPlayer шлёт этот сигнал при закрытии любого демо-теста —
// после него мог обновиться и результат сгенерированного.
EventBus.on('close-scenario', refreshGenerated)
onUnmounted(() => EventBus.off('close-scenario', refreshGenerated))

// Сколько курсов детализируем (по запросу на курс) — защитный предел.
const MAX_COURSE_DETAILS = 10
const load = async () => {
  loading.value = true
  try {
    const [coursesResp, resultsResp] = await Promise.all([
      scenarious.getCourses(),
      scenarious.getResults(),
    ])
    const groupCourses = coursesResp.data.data.group_courses || []
    const results = resultsResp.data.data || []

    // Уникальные курсы (первая группа побеждает — как в LeftMenu)
    const unique = new Map()
    groupCourses.forEach((gc) => {
      ;(gc.courses || []).forEach((c) => {
        if (!unique.has(c.id)) {
          unique.set(c.id, {
            id: c.id, title: c.title, subtitle: c.subtitle,
            group_id: gc.group_id, division_id: gc.division_id,
          })
        }
      })
    })

    const list = [...unique.values()]
    const detailed = await Promise.all(
      list.slice(0, MAX_COURSE_DETAILS).map(async (c) => {
        try {
          const resp = await scenarious.getCourse(c.id, c.group_id, c.division_id)
          const course = resp.data.data.course
          const testsById = {}
          for (const m of course.modules || []) {
            for (const mt of m.module_tests || []) {
              if (mt?.test?.id) testsById[mt.test.id] = mt.test
            }
          }
          const config = getAdaptiveConfig(course)
          const resetCounter = getCourseResetCounter(course)
          let sequence = []
          if (config) {
            sequence = computeAdaptiveSequence({
              steps: config.steps,
              courseId: c.id,
              results,
              viewedMaterialIds: getViewedMaterialIds(c.id, loginInfo.userLogin, resetCounter),
              materialsMap: buildMaterialsMap(course),
            })
          }
          const doneCount = sequence.filter((s) => s.done).length
          return {
            ...c,
            adaptive: Boolean(config),
            testsById,
            sequence,
            progressPercent: sequence.length ? Math.round((doneCount / sequence.length) * 100) : null,
          }
        } catch {
          return { ...c, adaptive: false, testsById: {}, sequence: [], progressPercent: null }
        }
      })
    )
    courses.value = detailed
  } catch {
    courses.value = []
  } finally {
    loading.value = false
  }
}

onMounted(load)

const nextCourse = computed(() => {
  for (const c of courses.value) {
    const current = c.sequence.find((s) => s.unlocked && !s.done)
    if (current) return { ...c, currentStep: current }
  }
  return null
})

const critItems = computed(() => {
  const out = []
  for (const c of courses.value) {
    for (const s of c.sequence) {
      if (s.kind === 'test' && s.unlocked && !s.done && s.bestPercent != null) {
        out.push({
          courseTitle: c.title,
          testName: c.testsById[s.test_id]?.name || `Тест №${s.test_id}`,
          bestPercent: s.bestPercent,
          threshold: s.pass_threshold,
        })
      }
    }
  }
  return out
})

const totalTests = computed(() =>
  courses.value.reduce((acc, c) => acc + c.sequence.filter((s) => s.kind === 'test').length, 0)
)
const passedTests = computed(() =>
  courses.value.reduce((acc, c) => acc + c.sequence.filter((s) => s.kind === 'test' && s.done).length, 0)
)

const stepLabel = (course, step) => {
  if (step.kind === 'test') return course.testsById[step.test_id]?.name || `Тест №${step.test_id}`
  return step.materialData?.title || 'Учебный материал'
}

const stepState = (s) => {
  if (s.done) return { cls: 'ok', label: 'пройдено' }
  if (!s.unlocked) return { cls: 'pending', label: 'впереди' }
  if (s.kind === 'test' && s.bestPercent != null) return { cls: 'crit', label: 'ниже порога' }
  return { cls: 'warn', label: 'текущий шаг' }
}

const roadmapState = (c) => {
  if (c.progressPercent === 100) return 'done'
  if (c.progressPercent != null && c.progressPercent > 0) return 'now'
  if (nextCourse.value && nextCourse.value.id === c.id) return 'now'
  return 'next'
}

const openCourse = (c) => {
  globalStore.getCourse(c.id, c.group_id, c.division_id)
  router.push(`/Course/${c.id}`)
}

/* ---------- Материалы занятий: то, что выложил преподаватель ---------- */
// Файлы отфильтрованы по варианту ординатора той же функцией, которой
// преподаватель считает «сколько увидит вариант N» — чужую раздатку сюда
// не пропустит (utils/lessonNotes.js).
const lessonNotes = ref([])
const refreshNotes = () => {
  lessonNotes.value = publishedNotesFor(myGroupRows.value, DEMO_STUDENT_ID, lessonId)
}
const newNotes = computed(() => lessonNotes.value.filter((n) => n.isNew))

const openNotes = ref({})
// Задание считается прочитанным, когда студент его раскрыл, а не когда просто
// зашёл в раздел: иначе счётчик обнулялся бы, даже если он ничего не открыл.
const toggleNote = (id) => {
  const opening = !openNotes.value[id]
  openNotes.value = { ...openNotes.value, [id]: opening }
  if (!opening) return
  const n = lessonNotes.value.find((x) => x.lessonId === id)
  if (n?.isNew) {
    markNoteSeen(id, n.signature)
    n.isNew = false
  }
}

const noteSummary = (n) => {
  const parts = [`${n.row.d} (${n.row.w})`]
  if (n.files.length) parts.push(`файлов: ${n.files.length}`)
  return parts.join(' · ')
}
// Блоб живёт в памяти вкладки: если преподаватель загрузил файл в другой
// сессии, метаданные из localStorage есть, а самого файла нет.
const canDownload = (f) => hasFileBlob(f.fileId)
const download = (f) => { downloadFileBlob(f.fileId, f.name) }

// Кабинет — один компонент на все разделы: при переходе между ними он не
// перемонтируется. Поэтому заметки перечитываем на входе в раздел, иначе
// опубликованное преподавателем не появилось бы до перезагрузки страницы.
onMounted(refreshNotes)
watch(page, (p) => { if (p === 'materials') refreshNotes() })
</script>
