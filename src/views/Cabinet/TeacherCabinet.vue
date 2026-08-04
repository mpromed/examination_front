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
        <WidgetCard :title="unitsTitle" icon="students" sim-tip="curator-assignment">
          <div class="wg-count">{{ report.length }}</div>
          <div class="wg-sub">закреплено за вами (по роли {{ loginInfo.isReporter }})</div>
          <div v-for="u in report.slice(0, 3)" :key="u.unitId" class="wg-row">
            <span class="wgn">{{ u.name }}</span>
            <span class="wgd">{{ u.usersQuantity }} чел.</span>
          </div>
          <button class="wg-link" @click="$router.push('/cab/teacher/students')">Перейти к списку →</button>
        </WidgetCard>

        <WidgetCard title="Сигналы" icon="signals" :alert="signals.length > 0" sim-tip="mass-signal">
          <template v-if="signals.length">
            <div v-for="(s, i) in signals.slice(0, 2)" :key="i" class="wg-achieve" style="margin-bottom: 10px">
              <div class="wg-achieve-icon crit"><CabIcon name="alert" /></div>
              <div>
                <b>{{ s.courseName }}</b>
                <span>{{ s.unitName }} · успешность {{ s.success }}% — ниже порога {{ SIGNAL_THRESHOLD }}%</span>
              </div>
            </div>
            <button class="wg-link" @click="$router.push('/cab/teacher/students')">Все сигналы →</button>
          </template>
          <div v-else class="wg-empty">Отклонений нет</div>
        </WidgetCard>

        <WidgetCard title="Отчёты и статистика" icon="stats">
          <div class="wg-sub">Детальная статистика по группам, курсам и студентам</div>
          <div v-if="!isMobile" class="wg-row"><span class="wgn">Общие результаты</span>
            <button class="wg-link" style="margin-top: 0" @click="$router.push(reportsRoute)">открыть →</button>
          </div>
          <div v-else class="wg-row"><span class="wgn">Сводка по группам</span>
            <button class="wg-link" style="margin-top: 0" @click="$router.push('/cab/teacher/students')">открыть →</button>
          </div>
          <div class="wg-row"><span class="wgn">Обратная связь студентов</span>
            <button class="wg-link" style="margin-top: 0" @click="$router.push('/Feedback')">открыть →</button>
          </div>
        </WidgetCard>

        <WidgetCard title="Мои занятия" icon="sched" sim-tip="teacher-schedule">
          <template v-if="!scheduleBuilt">
            <div class="wg-empty">Куратор ещё не построил расписание</div>
            <button class="wg-link" @click="$router.push('/cab/teacher/sched')">Открыть расписание →</button>
          </template>
          <template v-else-if="myUpcoming.length">
            <div v-for="(r, i) in myUpcoming" :key="i" class="wg-row">
              <span class="wgn">{{ r.topic.length > 40 ? r.topic.slice(0, 40) + '…' : r.topic }}</span>
              <span class="wgd">{{ r.d }}<br>{{ r.w }}</span>
            </div>
            <button class="wg-link" @click="$router.push('/cab/teacher/sched')">Всё моё расписание →</button>
          </template>
          <template v-else>
            <div class="wg-empty">Впереди занятий нет</div>
            <button class="wg-link" @click="$router.push('/cab/teacher/sched')">Открыть расписание →</button>
          </template>
        </WidgetCard>

        <WidgetCard title="На проверке" icon="review" sim-tip="assessment-lifecycle">
          <div class="wg-count">{{ reviewItems.length }}</div>
          <div class="wg-sub">заданий ожидают вашей проверки</div>
          <button class="wg-link" @click="$router.push('/cab/teacher/review')">Перейти к проверке →</button>
        </WidgetCard>
      </div>
    </div>
  </div>

  <!-- ======== МОИ СТУДЕНТЫ / ГРУППЫ ======== -->
  <div v-if="page === 'students'" class="page">
    <div class="page-inner">
      <div class="page-head">
        <h1>{{ unitsTitle }} <SimFlag tip="curator-assignment" /></h1>
        <p>Сводка успеваемости по курсам · порог сигнала {{ SIGNAL_THRESHOLD }}%</p>
      </div>
      <div v-if="loading" class="wg-empty">Загрузка данных…</div>
      <div v-else-if="!report.length" class="wg-empty">Нет доступных групп — обратитесь к администратору за настройкой доступа</div>
      <div v-for="u in report" v-else :key="u.unitId" class="card" style="margin-bottom: 18px">
        <div class="stud-row" style="background: var(--bg); border-radius: var(--radius) var(--radius) 0 0">
          <div class="cab-avatar">{{ initials(u.name) }}</div>
          <div class="stud-name">{{ u.name }}
            <div class="sn-sub">{{ u.usersQuantity }} студентов</div>
          </div>
          <button v-if="!isMobile" class="hw-link" @click="$router.push(reportsRoute)">Подробный отчёт →</button>
        </div>
        <div v-for="c in u.courses" :key="c.course_id" class="track-row">
          <div class="track-topic">
            <div class="tt">{{ courseName(c.course_id) }}</div>
            <div class="ts">завершение {{ completion(u, c) }}% · успешность {{ success(c) }}%</div>
          </div>
          <span class="state-pill" :class="unitState(u, c).cls">{{ unitState(u, c).label }}</span>
          <span class="score-num">{{ success(c) }}</span>
        </div>
        <div v-if="!u.courses.length" class="track-row">
          <div class="track-topic"><div class="ts">По этой группе пока нет данных</div></div>
        </div>
      </div>
    </div>
  </div>

  <!-- ======== МОЁ РАСПИСАНИЕ ======== -->
  <div v-if="page === 'sched'" class="page">
    <div class="page-inner">
      <div class="page-head">
        <h1>Моё расписание <SimFlag tip="teacher-schedule" /></h1>
        <p>
          Занятия, которые ведёте вы: лекции идут на весь поток, практика и семинары —
          по подгруппам, поэтому их больше, чем в расписании одного студента
        </p>
      </div>

      <!-- расписание строит куратор — до этого показывать нечего -->
      <div v-if="!scheduleBuilt" class="card">
        <div class="empty-state">
          <div class="empty-state__icon"><CabIcon name="sched" /></div>
          <div class="empty-state__title">Расписание ещё не построено</div>
          <div class="empty-state__text">
            Расписание учреждения собирает куратор образовательного процесса из программы:
            блоки и лекции, преподаватели с отпусками, шаблон недели и аудитории.
            Как только он его построит, здесь появятся ваши занятия.
          </div>
        </div>
      </div>

      <template v-else-if="myRows.length">
        <div class="widget-grid" style="margin-bottom: 18px">
          <WidgetCard title="Ближайшее занятие" icon="sched">
            <template v-if="myUpcoming.length">
              <div class="wg-sub" style="font-weight: 600; color: var(--ink)">{{ myUpcoming[0].topic }}</div>
              <div class="wg-row">
                <span class="wgn">
                  {{ MOD_LABEL[myUpcoming[0].mod] || myUpcoming[0].mod }} ·
                  {{ myUpcoming[0].group ? 'группа ' + myUpcoming[0].group : 'поток' }} ·
                  {{ myUpcoming[0].room }}
                </span>
                <span class="wgd">{{ myUpcoming[0].d }}<br>{{ myUpcoming[0].w }}</span>
              </div>
            </template>
            <div v-else class="wg-empty">Впереди занятий нет</div>
          </WidgetCard>

          <WidgetCard title="Нагрузка в расписании" icon="stats">
            <div class="wg-count">{{ myRows.length }}</div>
            <div class="wg-sub">занятий закреплено за вами</div>
            <div class="wg-row">
              <span class="wgn">Лекции</span><span class="wgd">{{ myLectures }}</span>
            </div>
            <div class="wg-row">
              <span class="wgn">Практика и семинары</span><span class="wgd">{{ myPractice }}</span>
            </div>
          </WidgetCard>
        </div>

        <ScheduleCalendar :rows="myRows" perspective="teacher" />
      </template>

      <div v-else class="card">
        <div class="empty-state">
          <div class="empty-state__icon"><CabIcon name="sched" /></div>
          <div class="empty-state__title">В расписании нет ваших занятий</div>
          <div class="empty-state__text">
            Расписание построено, но за вами не закреплено ни одного занятия.
            Закрепление лектора за блоком делает куратор.
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- ======== НА ПРОВЕРКЕ ======== -->
  <div v-if="page === 'review'" class="page">
    <div class="page-inner">
      <div class="page-head">
        <h1>На проверке <SimFlag tip="review-decision" /></h1>
        <p>Задания, сгенерированные LLM или импортированные из материалов, ждут валидации преподавателя</p>
      </div>
      <div v-if="reviewItems.length" class="card">
        <div v-for="(r, i) in reviewItems" :key="i" class="review-item" :class="{ done: r.done }">
          <div class="review-top">
            <span class="review-tag">{{ r.tag }}</span>
            <span v-if="r.done" class="done-badge">{{ r.approved ? '✓ одобрено' : '✕ отклонено' }}</span>
          </div>
          <div class="review-text">{{ r.text }}</div>
          <div class="review-actions">
            <button class="btn approve" @click="reviewAction(r, true)">Одобрить</button>
            <button class="btn reject" @click="reviewAction(r, false)">Отклонить</button>
          </div>
        </div>
      </div>
      <div v-else class="card card-pad">
        <div class="wg-sub" style="margin-bottom: 4px; font-weight: 500; color: var(--ink)">Очередь пуста</div>
        <div class="wg-sub">
          Задания появятся здесь, когда куратор образовательного процесса запустит генерацию
          курса из загруженных документов: каждое сгенерированное задание проходит цикл
          «сгенерировано → на проверке → одобрено/отклонено → активно в банке». <SimFlag tip="assessment-lifecycle" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRoute } from 'vue-router'
import { computed, inject, onMounted, ref } from 'vue'
import WidgetCard from '@/components/Cabinet/WidgetCard.vue'
import CabIcon from '@/components/Cabinet/CabIcon.vue'
import SimFlag from '@/components/Cabinet/SimFlag.vue'
import ScheduleCalendar from '@/components/Cabinet/ScheduleCalendar.vue'
import statistics from '@/Services/statistics'
import { useLoginInfo } from '@/stores/logInfo'
import { useGlobalStore } from '@/stores/globalStore'
import { MOD_LABEL, isScheduleBuilt, teacherRows, upcomingRows } from '@/utils/cabinetSchedule'

const loginInfo = useLoginInfo()
const globalStore = useGlobalStore()
const isMobile = computed(() => globalStore.isMobile)
const route = useRoute()
// Страница кабинета приходит из маршрута /cab/<роль>/<страница>.
const page = computed(() => route.params.page || 'desk')



const SIGNAL_THRESHOLD = 70

/* ---------- Моё расписание: занятия, закреплённые за преподавателем ---------- */
const scheduleBuilt = ref(false)
const myRows = computed(() => teacherRows())
const myUpcoming = computed(() => upcomingRows(myRows.value, 3))
const myLectures = computed(() => myRows.value.filter((r) => String(r.mod).startsWith('Л')).length)
const myPractice = computed(() => myRows.value.filter((r) => r.mod === 'ПР').length)

const loading = ref(true)
const isDivision = computed(() => loginInfo.isReporter === 'division-reporter')
const unitsTitle = computed(() => (isDivision.value ? 'Мои подразделения' : 'Мои группы'))
const reportsRoute = computed(() => (isDivision.value ? '/ReporterResults' : '/GroupsResults'))

const courseNames = ref({}) // course_id -> name
const report = ref([]) // {unitId, name, usersQuantity, courses:[{course_id,...}]}

const load = async () => {
  loading.value = true
  try {
    const resp = isDivision.value
      ? await statistics.getDivisionsStats()
      : await statistics.getGroupsStats()
    const raw = resp.data.data || {}
    const unitList = Object.values((isDivision.value ? raw.divisions : raw.groups) || {})
    const names = {}
    Object.values(raw.courses || {}).forEach((c) => {
      names[c.id != null ? c.id : c.course_id] = c.name
    })
    courseNames.value = names
    const rawReport = (isDivision.value ? raw.divisions_report : raw.groups_report) || []
    report.value = rawReport.map((r) => {
      const unitId = isDivision.value ? r.division_id : r.group_id
      return {
        unitId,
        name: unitList.find((u) => u.id == unitId)?.name || `#${unitId}`,
        usersQuantity: (isDivision.value ? r.division_users_quantity : r.group_users_quantity) || 0,
        courses: Object.values(r.courses || {}),
      }
    })
  } catch {
    report.value = []
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  load()
  scheduleBuilt.value = isScheduleBuilt()
})

const courseName = (id) => courseNames.value[id] || `Курс №${id}`

const completion = (u, c) => {
  const denom = (c.course_tests_quantity || 0) * (u.usersQuantity || 0)
  if (!denom) return 0
  return (((c.completed_tests_users_quantity || 0) / denom) * 100).toFixed(0)
}
const success = (c) => {
  const total = (c.right_answers || 0) + (c.wrong_answers || 0)
  if (!total) return 0
  return (((c.right_answers || 0) / total) * 100).toFixed(0)
}
const hasAttempts = (c) => (c.right_answers || 0) + (c.wrong_answers || 0) > 0

const unitState = (u, c) => {
  if (!hasAttempts(c)) return { cls: 'pending', label: 'нет данных' }
  const s = Number(success(c))
  if (s >= SIGNAL_THRESHOLD) return { cls: 'ok', label: 'без отклонений' }
  if (s >= 50) return { cls: 'warn', label: 'требует внимания' }
  return { cls: 'crit', label: 'ниже порога' }
}

const signals = computed(() => {
  const out = []
  for (const u of report.value) {
    for (const c of u.courses) {
      if (!hasAttempts(c)) continue
      const s = Number(success(c))
      if (s < SIGNAL_THRESHOLD) {
        out.push({ unitName: u.name, courseName: courseName(c.course_id), success: s })
      }
    }
  }
  return out.sort((a, b) => a.success - b.success)
})

const initials = (name) => {
  const parts = String(name || '').trim().split(/\s+/)
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase() || '·'
}

// Очередь валидации заданий: наполняется куратором на этапе генерации курса
// (assessment-item lifecycle). Пока генерация не реализована — очередь пуста.
const reviewItems = ref([])
const toast = inject('cabToast', () => {})
const reviewAction = (item, approved) => {
  item.done = true
  item.approved = approved
  toast(approved ? 'Задание добавлено в банк контроля' : 'Задание отправлено на доработку')
}
</script>
