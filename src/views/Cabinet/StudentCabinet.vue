<template>
  <CabinetShell
    v-model="page"
    brand-title="Кабинет студента"
    :brand-sub="loginInfo.userName || loginInfo.userLogin"
    :user-label="'Студент · ' + (loginInfo.userName || loginInfo.userLogin)"
    :nav-items="NAV"
  >
    <!-- ======== РАБОЧИЙ СТОЛ ======== -->
    <div v-if="page === 'desk'" class="page">
      <div class="page-inner">
        <div class="page-head">
          <h1>Рабочий стол</h1>
          <p>Добро пожаловать{{ loginInfo.userName ? ', ' + loginInfo.userName : '' }}</p>
        </div>
        <div v-if="loading" class="wg-empty">Загрузка данных…</div>
        <div v-else class="widget-grid">
          <WidgetCard title="Продолжить обучение" icon="track">
            <template v-if="nextCourse">
              <div class="wg-sub" style="font-weight: 500; color: var(--ink)">{{ nextCourse.title }}</div>
              <div style="font-size: 12px; color: var(--ink-faint); margin-bottom: 12px">
                Шаг {{ nextCourse.currentStep.index + 1 }} из {{ nextCourse.sequence.length }} ·
                {{ stepLabel(nextCourse, nextCourse.currentStep) }}
              </div>
              <button class="hw-link" @click="openCourse(nextCourse)">Открыть курс →</button>
            </template>
            <template v-else-if="courses.length">
              <div class="wg-sub" style="font-weight: 500; color: var(--ink)">{{ courses[0].title }}</div>
              <div style="font-size: 12px; color: var(--ink-faint); margin-bottom: 12px">
                {{ courses[0].adaptive ? 'адаптивная последовательность' : 'стандартный режим' }}
              </div>
              <button class="hw-link" @click="openCourse(courses[0])">Открыть курс →</button>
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
            <button class="wg-link" @click="page = 'courses'">Перейти к курсам →</button>
          </WidgetCard>

          <WidgetCard title="Мои результаты" icon="stats">
            <div class="wg-count">{{ passedTests }}<span style="font-size: 15px; color: var(--ink-faint)"> / {{ totalTests }}</span></div>
            <div class="wg-sub">тестов сдано (из назначенных в курсах)</div>
            <button class="wg-link" @click="$router.push('/UserResultsPage')">Подробные результаты →</button>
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
              <button class="wg-link" @click="page = 'track'">Перейти к треку →</button>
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
          <h1>Расписание <SimFlag tip="schedule-algo" /></h1>
          <p>Демо-данные · построение расписания под учреждение — следующий этап</p>
        </div>
        <ScheduleCalendar :rows="DEMO_SCHEDULE" />
      </div>
    </div>
  </CabinetShell>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import CabinetShell from '@/components/Cabinet/CabinetShell.vue'
import WidgetCard from '@/components/Cabinet/WidgetCard.vue'
import CabIcon from '@/components/Cabinet/CabIcon.vue'
import SimFlag from '@/components/Cabinet/SimFlag.vue'
import ScheduleCalendar from '@/components/Cabinet/ScheduleCalendar.vue'
import scenarious from '@/Services/scenarious'
import materialsApi from '@/Services/materials'
import { useLoginInfo } from '@/stores/logInfo'
import { useGlobalStore } from '@/stores/globalStore'
import { getAdaptiveConfig, computeAdaptiveSequence, getViewedMaterialIds } from '@/utils/courseAdaptive'
import { DEMO_SCHEDULE } from '@/utils/cabinetSchedule'

const router = useRouter()
const loginInfo = useLoginInfo()
const globalStore = useGlobalStore()

const NAV = [
  { key: 'desk', label: 'Рабочий стол', icon: 'desk' },
  { key: 'courses', label: 'Мои курсы', icon: 'courses' },
  { key: 'track', label: 'Мой трек', icon: 'track' },
  { key: 'sched', label: 'Расписание', icon: 'sched' },
]
const page = ref('desk')

const loading = ref(true)
const courses = ref([]) // {id,title,subtitle,group_id,division_id,adaptive,sequence,testsById,progressPercent}

// Сколько курсов детализируем (по запросу на курс) — защитный предел.
const MAX_COURSE_DETAILS = 10
// Названия материалов подгружаются отдельными запросами, поэтому их тоже ограничиваем.
const MAX_MATERIAL_TITLES = 24

const materialTitles = ref({}) // material_id -> title

/** Названия материалов для подписей шагов; без них шаг подписан «Материал №N». */
const loadMaterialTitles = async (list) => {
  const ids = []
  for (const c of list) {
    for (const s of c.sequence) {
      if (s.kind === 'material' && s.material_id != null && !ids.includes(s.material_id)) {
        ids.push(s.material_id)
      }
    }
  }
  const loaded = {}
  await Promise.all(
    ids.slice(0, MAX_MATERIAL_TITLES).map(async (id) => {
      try {
        const resp = await materialsApi.getMaterial(id)
        const title = resp?.data?.data?.title
        if (title) loaded[id] = title
      } catch {
        /* материал недоступен — останется подпись по номеру */
      }
    })
  )
  materialTitles.value = loaded
}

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
          let sequence = []
          if (config) {
            sequence = computeAdaptiveSequence({
              steps: config.steps,
              courseId: c.id,
              results,
              viewedMaterialIds: getViewedMaterialIds(c.id, loginInfo.userLogin),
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
    loadMaterialTitles(detailed)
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
  return materialTitles.value[step.material_id] || `Материал №${step.material_id}`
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
</script>
