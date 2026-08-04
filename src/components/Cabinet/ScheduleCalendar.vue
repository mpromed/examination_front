<template>
  <!-- На телефоне сетка 7×N нечитаема — показываем ленту занятий по дням -->
  <div v-if="isMobile" class="card sched-list">
    <div v-for="(day, i) in agenda" :key="i" class="sched-day">
      <div class="sched-day-head">
        <span class="sched-day-date">{{ day.d }}</span>
        <span class="sched-day-week">{{ day.w }}</span>
      </div>
      <div v-for="(r, j) in day.events" :key="j" class="sched-item">
        <span class="mod-tag" :class="modTagClass(r.mod)">{{ MOD_LABEL[r.mod] || r.mod }}</span>
        <div class="sched-item-body">
          <div class="sched-item-topic">{{ r.topic }}</div>
          <div class="sched-item-meta">{{ rowWho(r, perspective) }}<template v-if="r.room && r.room !== '—'"> · {{ r.room }}</template></div>
        </div>
      </div>
    </div>
  </div>

  <div v-else class="card">
    <div class="room-legend">
      <span><i style="background: var(--accent-dark)"></i>Л — лекционный зал</span>
      <span><i style="background: #6B4FA0"></i>ПР — кабинет (практика)</span>
      <span><i style="background: var(--pending)"></i>резерв / оргсобрание</span>
    </div>
    <div class="cal-wrap">
      <div v-for="m in months" :key="m.label" class="cal-month">
        <div class="cal-month-title">{{ m.label }}</div>
        <div class="cal-grid">
          <div v-for="w in WEEKDAYS" :key="w" class="cal-weekday">{{ w }}</div>
          <div
            v-for="cell in monthCells(m)"
            :key="cell.key"
            class="cal-day"
            :class="{ out: !cell.inMonth, today: cell.key === todayKey }"
          >
            <div class="cal-daynum">{{ cell.dayNum }}</div>
            <div
              v-for="(r, i) in cell.events"
              :key="i"
              class="cal-event mod-tag"
              :class="modTagClass(r.mod)"
              :title="`${r.topic} · ${r.who} · ${r.room}`"
            >
              <span class="ce-mod">{{ MOD_LABEL[r.mod] || r.mod }}</span>
              <span class="ce-who">{{ rowWho(r, perspective) }}</span>
              <span class="ce-room">{{ r.room }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import {
  CALENDAR_MONTHS, MOD_LABEL, modTagClass, parseRowDate, dateKey, buildMonthCells, DEMO_TODAY, rowWho,
} from '@/utils/cabinetSchedule'
import { useGlobalStore } from '@/stores/globalStore'

const globalStore = useGlobalStore()
const isMobile = computed(() => globalStore.isMobile)

const props = defineProps({
  rows: { type: Array, required: true },
  months: { type: Array, default: () => CALENDAR_MONTHS },
  /** Кто смотрит: студенту показываем преподавателя, преподавателю — подгруппу. */
  perspective: { type: String, default: 'curator' },
})

const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

const todayKey = computed(() => dateKey(parseRowDate(DEMO_TODAY)))

const rowsByDate = computed(() => {
  const byDate = {}
  props.rows.forEach((r) => {
    const key = dateKey(parseRowDate(r.d))
    ;(byDate[key] = byDate[key] || []).push(r)
  })
  return byDate
})

const monthKeys = computed(() => new Set(props.months.map((m) => `${m.year}-${m.month}`)))

/** Лента занятий для телефона: дни по порядку, внутри дня — события. */
const agenda = computed(() => {
  const days = []
  for (const r of props.rows) {
    const last = days[days.length - 1]
    if (last && last.d === r.d) last.events.push(r)
    else days.push({ d: r.d, w: r.w, events: [r] })
  }
  return days
})

const monthCells = (m) => {
  return buildMonthCells(m.year, m.month).map((c) => {
    const key = dateKey(c.date)
    const cellMonthKey = `${c.date.getUTCFullYear()}-${c.date.getUTCMonth() + 1}`
    // события «чужого» месяца, у которого есть собственная сетка, не дублируем
    const suppressed = !c.inMonth && monthKeys.value.has(cellMonthKey)
    return {
      key,
      inMonth: c.inMonth,
      dayNum: c.date.getUTCDate(),
      events: suppressed ? [] : rowsByDate.value[key] || [],
    }
  })
}
</script>
