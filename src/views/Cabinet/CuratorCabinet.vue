<template>
  <CabinetShell
    v-model="page"
    brand-title="Платформа · Куратор"
    :brand-sub="loginInfo.userName || loginInfo.userLogin"
    :user-label="'Куратор образовательного процесса · ' + (loginInfo.userName || loginInfo.userLogin)"
    :nav-items="NAV"
  >
    <!-- ======== РАБОЧИЙ СТОЛ ======== -->
    <div v-if="page === 'desk'" class="page">
      <div class="page-inner">
        <div class="page-head">
          <h1>Рабочий стол</h1>
          <p>Куратор образовательного процесса</p>
        </div>
        <div class="widget-grid">
          <WidgetCard title="Сигналы" icon="signals" :alert="signals.length > 0" sim-tip="mass-signal">
            <template v-if="signals.length">
              <div class="wg-sub" style="color: #8a4038">
                «{{ signals[0].courseName }}» · {{ signals[0].unitName }} — успешность {{ signals[0].success }}% (ниже порога)
              </div>
              <button class="wg-link" style="color: #8a4038" @click="page = 'signals'">Перейти к сигналам →</button>
            </template>
            <template v-else>
              <div class="wg-empty">Массовых отклонений нет</div>
              <button class="wg-link" @click="page = 'signals'">Перейти к сигналам →</button>
            </template>
          </WidgetCard>

          <WidgetCard title="Контент-банк" icon="courses" sim-tip="content-upload">
            <div class="wg-count">{{ files.length }}</div>
            <div class="wg-sub">документов в контент-банке</div>
            <button class="wg-link" @click="page = 'content'">Перейти к банку →</button>
          </WidgetCard>

          <WidgetCard title="Программа" icon="program" sim-tip="program-gen">
            <div class="wg-sub">{{ programStatus || 'Не сформирована' }}</div>
            <button class="wg-link" @click="page = 'program'">Перейти к программе →</button>
          </WidgetCard>

          <WidgetCard title="Расписание — ближайшие дни" icon="sched" sim-tip="schedule-algo">
            <div v-for="(r, i) in upcoming" :key="i" class="wg-row">
              <span class="wgn">{{ r.topic.length > 42 ? r.topic.slice(0, 42) + '…' : r.topic }}</span>
              <span class="wgd">{{ r.d }}<br>{{ r.w }}</span>
            </div>
            <button class="wg-link" @click="page = 'sched'">Всё расписание →</button>
          </WidgetCard>
        </div>
      </div>
    </div>

    <!-- ======== КОНТЕНТ-БАНК ======== -->
    <div v-if="page === 'content'" class="page">
      <div class="page-inner">
        <div class="page-head">
          <h1>Контент-банк</h1>
          <p>Документы и контент, из которых будет генерироваться курс</p>
        </div>
        <div
          class="upload-zone"
          @dragover.prevent
          @drop.prevent="onDrop"
        >
          <CabIcon name="upload" style="width: 26px; height: 26px; color: var(--ink-faint)" strokeWidth="1.4" />
          <p>Перетащите документы или нажмите, чтобы загрузить</p>
          <div style="display: flex; align-items: center; gap: 8px">
            <button class="btn" @click="fileInput && fileInput.click()">Загрузить документ</button>
            <SimFlag tip="content-upload" />
          </div>
          <input ref="fileInput" type="file" multiple style="display: none" @change="onPick" />
        </div>
        <div class="file-list">
          <div v-for="(f, i) in files" :key="f.name + i" class="file-row">
            <CabIcon name="file" class="fi" strokeWidth="1.5" />
            <span class="fn">{{ f.name }}</span>
            <span class="fs">{{ f.size ? formatSize(f.size) + ' · ' : '' }}загружено</span>
            <button class="fx" title="Убрать из списка" @click="removeFile(i)">✕</button>
          </div>
        </div>
      </div>
    </div>

    <!-- ======== ПРОГРАММОСТРОИТЕЛЬ ======== -->
    <div v-if="page === 'program'" class="page">
      <div class="page-inner">
        <div class="page-head">
          <h1>Программостроитель</h1>
          <p>Генерация программы курса из загруженных документов</p>
        </div>

        <div class="doc-checklist-head">
          <h3>Документы для построения программы <SimFlag tip="doc-state" /></h3>
          <span class="doc-summary">
            загружено {{ docStats.uploaded }} · пропущено {{ docStats.skipped }} · осталось {{ docStats.left }} из {{ docs.length }}
          </span>
        </div>
        <div class="card" style="margin-bottom: 22px">
          <div v-for="(d, i) in docs" :key="d.name" class="doc-row">
            <div class="doc-row-name">{{ d.name }}</div>
            <div v-if="d.status === 'pending'" class="doc-row-actions">
              <button class="btn" @click="docAction(i, 'uploaded')">Загрузить</button>
              <button class="btn" @click="docAction(i, 'skipped')">Пропустить</button>
            </div>
            <span v-else class="state-pill" :class="d.status === 'uploaded' ? 'ok' : 'pending'">
              {{ d.status === 'uploaded' ? 'загружено' : 'пропущено' }}
            </span>
          </div>
        </div>

        <div class="card card-pad gen-box">
          <div style="display: flex; align-items: center; gap: 8px; align-self: flex-start">
            <button class="btn primary" :disabled="generating" @click="generateProgram">Сформировать программу</button>
            <SimFlag tip="program-gen" />
          </div>
          <div class="gen-status">
            <span v-if="generating" class="spinner"></span>
            <span>{{ genText }}</span>
          </div>
          <div v-if="blocks.length" class="block-grid">
            <div v-for="b in blocks" :key="b.n" class="block-tile">
              <div class="bn">БЛОК {{ b.n }}</div>
              <div class="bt">{{ b.t }}</div>
              <div class="bl">{{ b.l }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ======== РАСПИСАНИЕ УЧРЕЖДЕНИЯ (демо) ======== -->
    <div v-if="page === 'sched'" class="page">
      <div class="page-inner">
        <div class="page-head">
          <h1>Расписание учреждения <SimFlag tip="schedule-algo" /></h1>
          <p>Демо-данные · построение расписания под учреждение — следующий этап</p>
        </div>
        <ScheduleCalendar :rows="DEMO_SCHEDULE" />
      </div>
    </div>

    <!-- ======== СИГНАЛЫ ======== -->
    <div v-if="page === 'signals'" class="page">
      <div class="page-inner">
        <div class="page-head">
          <h1>Сигналы</h1>
          <p>Массовые отклонения по темам и курсам</p>
        </div>
        <div v-if="loadingSignals" class="wg-empty">Загрузка данных…</div>
        <template v-else-if="signals.length">
          <div v-for="(s, i) in signals" :key="i" class="alert-card" style="margin-bottom: 14px">
            <CabIcon name="alert" class="alert-icon" strokeWidth="1.5" />
            <div class="alert-body">
              <div class="at">«{{ s.courseName }}» — успешность {{ s.success }}% (порог {{ SIGNAL_THRESHOLD }}%)</div>
              <div class="ad">{{ s.unitName }} · вероятная причина — материал, а не отдельные студенты</div>
            </div>
            <button class="btn dark" :disabled="s.sent" @click="reviewSignal(s)">
              {{ s.sent ? 'Отправлено ✓' : 'Пересмотреть контент' }}
            </button>
            <SimFlag tip="mass-signal" />
          </div>
        </template>
        <div v-else class="card card-pad">
          <div class="wg-sub" style="margin-bottom: 4px; font-weight: 500; color: var(--ink)">Массовых отклонений нет</div>
          <div class="wg-sub">
            Сигнал появится, когда значительная часть студентов провалит одну и ту же тему.
            Он уйдёт и преподавателю, и обратно в контент-банк — как триггер на пересмотр материала. <SimFlag tip="mass-signal" />
          </div>
        </div>
      </div>
    </div>
  </CabinetShell>
</template>

<script setup>
import { computed, inject, onMounted, ref } from 'vue'
import CabinetShell from '@/components/Cabinet/CabinetShell.vue'
import WidgetCard from '@/components/Cabinet/WidgetCard.vue'
import CabIcon from '@/components/Cabinet/CabIcon.vue'
import SimFlag from '@/components/Cabinet/SimFlag.vue'
import ScheduleCalendar from '@/components/Cabinet/ScheduleCalendar.vue'
import statistics from '@/Services/statistics'
import { useLoginInfo } from '@/stores/logInfo'
import { DEMO_SCHEDULE, DEMO_TODAY } from '@/utils/cabinetSchedule'

const loginInfo = useLoginInfo()

const NAV = [
  { key: 'desk', label: 'Рабочий стол', icon: 'desk' },
  { key: 'content', label: 'Контент-банк', icon: 'courses' },
  { key: 'program', label: 'Программостроитель', icon: 'program' },
  { key: 'sched', label: 'Расписание', icon: 'sched' },
  { key: 'signals', label: 'Сигналы', icon: 'signals' },
]
const page = ref('desk')
const toast = inject('cabToast', () => {})

/* ---------- Контент-банк (локальное хранение списка; разбор на chunks — следующий этап) ---------- */
const FILES_KEY = 'curatorContentBank:v1'
const files = ref([])
const fileInput = ref(null)

const loadFiles = () => {
  try {
    const arr = JSON.parse(localStorage.getItem(FILES_KEY) || '[]')
    files.value = Array.isArray(arr) ? arr : []
  } catch { files.value = [] }
}
const saveFiles = () => {
  try { localStorage.setItem(FILES_KEY, JSON.stringify(files.value)) } catch { /* quota */ }
}
const addFiles = (list) => {
  for (const f of list) {
    files.value.push({ name: f.name, size: f.size || 0, date: new Date().toISOString() })
    toast(`«${f.name}» добавлен в контент-банк`)
  }
  saveFiles()
}
const onPick = (e) => {
  addFiles([...(e.target.files || [])])
  e.target.value = ''
}
const onDrop = (e) => addFiles([...(e.dataTransfer?.files || [])])
const removeFile = (i) => {
  files.value.splice(i, 1)
  saveFiles()
}
const formatSize = (bytes) => {
  if (bytes > 1024 * 1024) return (bytes / 1024 / 1024).toFixed(1) + ' МБ'
  if (bytes > 1024) return Math.round(bytes / 1024) + ' КБ'
  return bytes + ' Б'
}

/* ---------- Чек-лист документов программы ---------- */
const DOCS_KEY = 'curatorDocChecklist:v1'
const DEFAULT_DOCS = [
  { name: 'ФГОС специальности', status: 'pending' },
  { name: 'Профессиональный стандарт', status: 'pending' },
  { name: 'Действующий учебный план', status: 'pending' },
  { name: 'Рабочая программа', status: 'pending' },
  { name: 'Фонд оценочных средств', status: 'pending' },
  { name: 'Формат существующих зачетов', status: 'pending' },
  { name: 'Список преподавателей / список лекций', status: 'pending' },
  { name: 'Пример расписания учреждения', status: 'pending' },
  { name: 'Контент по темам (папки с материалами)', status: 'pending' },
]
const docs = ref([])
const loadDocs = () => {
  try {
    const arr = JSON.parse(localStorage.getItem(DOCS_KEY) || 'null')
    docs.value = Array.isArray(arr) && arr.length ? arr : DEFAULT_DOCS.map((d) => ({ ...d }))
  } catch { docs.value = DEFAULT_DOCS.map((d) => ({ ...d })) }
}
const docAction = (i, status) => {
  docs.value[i].status = status
  try { localStorage.setItem(DOCS_KEY, JSON.stringify(docs.value)) } catch { /* quota */ }
}
const docStats = computed(() => {
  const uploaded = docs.value.filter((d) => d.status === 'uploaded').length
  const skipped = docs.value.filter((d) => d.status === 'skipped').length
  return { uploaded, skipped, left: docs.value.length - uploaded - skipped }
})

/* ---------- Программостроитель (имитация; реальная генерация курса — следующий этап) ---------- */
const generating = ref(false)
const genText = ref('')
const blocks = ref([])
const programStatus = ref('')
let genTimers = []

const DEMO_BLOCKS = [
  { n: 1, t: 'Физика УЗ', l: 'Онгоев Н.А. · 2 лекции' },
  { n: 2, t: 'Брюшная полость', l: 'Шевякова Е.В. · 12 лекций' },
  { n: 3, t: 'Уронефрология', l: 'Васильева/Феданов · 8' },
  { n: 4, t: 'Гинекология', l: 'Романовская О.А. · 10' },
  { n: 5, t: 'Щитовидная/молочные железы', l: 'Зорина Н.А. · 10' },
  { n: 6, t: 'Эхокардиография', l: 'Едигарова/Яковлев · 23' },
  { n: 7, t: 'Акушерство (ДОТ)', l: 'Скворцова М.Ю. · 20' },
  { n: 8, t: 'Сосуды', l: 'Онгоев/Шевякова · 8' },
]

const generateProgram = () => {
  genTimers.forEach(clearTimeout)
  genTimers = []
  blocks.value = []
  generating.value = true
  genText.value = 'Анализирую загруженные документы…'
  genTimers.push(setTimeout(() => { genText.value = 'Строю дерево тем и порядок блоков…' }, 900))
  genTimers.push(setTimeout(() => {
    generating.value = false
    genText.value = 'Программа сформирована · 93 лекции · 8 блоков (демо)'
    blocks.value = DEMO_BLOCKS
    programStatus.value = 'Сформирована · 93 лекции · 8 блоков (демо)'
    toast('Программа готова к утверждению')
  }, 1900))
}

/* ---------- Сигналы (реальные данные — если у куратора есть reporter-роль) ---------- */
const SIGNAL_THRESHOLD = 70
const loadingSignals = ref(false)
const signals = ref([])

const loadSignals = async () => {
  if (!loginInfo.isReporter) return
  loadingSignals.value = true
  try {
    const isDivision = loginInfo.isReporter === 'division-reporter'
    const resp = isDivision ? await statistics.getDivisionsStats() : await statistics.getGroupsStats()
    const raw = resp.data.data || {}
    const unitList = Object.values((isDivision ? raw.divisions : raw.groups) || {})
    const names = {}
    Object.values(raw.courses || {}).forEach((c) => { names[c.id != null ? c.id : c.course_id] = c.name })
    const rawReport = (isDivision ? raw.divisions_report : raw.groups_report) || []
    const out = []
    for (const r of rawReport) {
      const unitId = isDivision ? r.division_id : r.group_id
      const unitName = unitList.find((u) => u.id == unitId)?.name || `#${unitId}`
      for (const c of Object.values(r.courses || {})) {
        const total = (c.right_answers || 0) + (c.wrong_answers || 0)
        if (!total) continue
        const success = Math.round(((c.right_answers || 0) / total) * 100)
        if (success < SIGNAL_THRESHOLD) {
          out.push({ unitName, courseName: names[c.course_id] || `Курс №${c.course_id}`, success, sent: false })
        }
      }
    }
    signals.value = out.sort((a, b) => a.success - b.success)
  } catch {
    signals.value = []
  } finally {
    loadingSignals.value = false
  }
}

const reviewSignal = (s) => {
  s.sent = true
  toast('Тема поставлена в очередь на пересмотр контента')
}

/* ---------- Виджет расписания ---------- */
const upcoming = computed(() => {
  const idx = DEMO_SCHEDULE.findIndex((r) => r.d === DEMO_TODAY)
  return DEMO_SCHEDULE.slice(idx + 1, idx + 4)
})

onMounted(() => {
  loadFiles()
  loadDocs()
  loadSignals()
})
</script>
