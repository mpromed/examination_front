<template lang="pug">
.divisions-results(v-if="resultsData")
  DataTable.divisions-results__table(:value="resultsData.divisions_report" @row-click="(e) => goToDivisionResults(e.data)" responsiveLayout="scroll")
    ColumnGroup(type="header")
      Row
        Column(header="Подразделение" :rowspan="2")
        template(v-for="course in courseList" :key="'head-' + course.id")
          Column(:header="course.name" :colspan="2")
      Row
        template(v-for="course in courseList" :key="'subhead-' + course.id")
          Column(header="Завершение")
          Column(header="Успешность")

    Column(field="division_id")
      template(#body="{ data }")
        span.divisions-results__value {{ getDivisionName(data) }}
    template(v-for="course in courseList" :key="'cols-' + course.id")
      Column
        template(#body="{ data }")
          span.divisions-results__value {{ getCompletionPercentage(data, course.id) }}%
      Column
        template(#body="{ data }")
          span.divisions-results__value {{ getSuccessRate(data, course.id) }}%

  .divisions-results__chart
    Chart(type="bar" :data="chartData" :options="chartOptions" class="divisions-results__bar-chart")
</template>

<script setup>
import { computed } from 'vue'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import ColumnGroup from 'primevue/columngroup'
import Row from 'primevue/row'
import Chart from 'primevue/chart'
import ChartDataLabels from 'chartjs-plugin-datalabels'
import { Chart as ChartJS, registerables } from 'chart.js'
import { useRouter } from 'vue-router'
import { useGlobalStore } from '@/stores/globalStore'

ChartJS.register(...registerables, ChartDataLabels)

const globalStore = useGlobalStore()
const props = defineProps({ resultsData: Object })
const router = useRouter()

const courseList = computed(() => Object.values(props.resultsData.courses))
const divisionsList = computed(() => Object.values(props.resultsData.divisions))

const chartData = computed(() => {
  const labels = []
  const completionData = []
  const successRateData = []

  if (props.resultsData && props.resultsData.courses && props.resultsData.divisions_report) {
    globalStore.divisionsReport = props.resultsData.divisions_report

    courseList.value.forEach((course) => {
      labels.push(course.name)
      completionData.push(0)
      successRateData.push(0)
    })

    const divisionCount = props.resultsData.divisions_report.length
    props.resultsData.divisions_report.forEach((division) => {
      courseList.value.forEach((course, index) => {
        completionData[index] += parseFloat(getCompletionPercentage(division, course.id))
        successRateData[index] += parseFloat(getSuccessRate(division, course.id))
      })
    })

    completionData.forEach((value, index) => {
      completionData[index] = (value / divisionCount).toFixed(1)
    })
    successRateData.forEach((value, index) => {
      successRateData[index] = (value / divisionCount).toFixed(1)
    })
  }

  return {
    labels,
    datasets: [
      {
        label: 'Средний процент завершения',
        backgroundColor: '#0891B2',
        borderRadius: { topLeft: 4, topRight: 4, bottomLeft: 0, bottomRight: 0 },
        borderSkipped: false,
        maxBarThickness: 34,
        data: completionData,
      },
      {
        label: 'Средний процент успешных ответов',
        backgroundColor: '#B7791F',
        borderRadius: { topLeft: 4, topRight: 4, bottomLeft: 0, bottomRight: 0 },
        borderSkipped: false,
        maxBarThickness: 34,
        data: successRateData,
      },
    ],
  }
})

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  // Значения читаются в подсказке при наведении, а не подписью на каждом столбце:
  // числа на всех марках превращают график в таблицу и мешают сравнивать высоты.
  interaction: { mode: 'index', intersect: false },
  plugins: {
    datalabels: { display: false },
    legend: {
      position: 'top',
      align: 'start',
      labels: {
        usePointStyle: true,
        pointStyle: 'rectRounded',
        boxWidth: 9,
        boxHeight: 9,
        padding: 18,
        color: '#475467',
        font: { size: 12.5, family: "'Inter', sans-serif" },
      },
    },
    tooltip: {
      backgroundColor: '#101828',
      padding: 12,
      cornerRadius: 10,
      titleFont: { size: 12.5, family: "'Inter', sans-serif", weight: '600' },
      bodyFont: { size: 12.5, family: "'Inter', sans-serif" },
      bodySpacing: 6,
      displayColors: true,
      usePointStyle: true,
      callbacks: { label: (ctx) => ` ${ctx.dataset.label}: ${ctx.parsed.y}%` },
    },
  },
  // Сетка рецессивна: только горизонтальные линии, оси без рамки.
  scales: {
    y: {
      beginAtZero: true,
      max: 100,
      border: { display: false },
      grid: { color: '#E7EAEF', drawTicks: false },
      ticks: {
        stepSize: 25,
        padding: 10,
        color: '#8A94A6',
        font: { size: 11.5, family: "'Inter', sans-serif" },
        callback: (v) => `${v}%`,
      },
    },
    x: {
      border: { display: false },
      grid: { display: false },
      ticks: {
        color: '#475467',
        font: { size: 12, family: "'Inter', sans-serif" },
        maxRotation: 0,
        autoSkip: false,
        callback(value) {
          // длинные названия курсов переносим, а не обрезаем
          const label = String(this.getLabelForValue(value))
          return label.length > 28 ? label.match(/.{1,28}(\s|$)/g).map((s) => s.trim()) : label
        },
      },
    },
  },
}

const goToDivisionResults = (division) => {
  globalStore.currentDivisionCourses = courseList.value
  const name = divisionsList.value.find((m) => m.id == division.division_id)?.name
  globalStore.currentDivisionName = name
  globalStore.currentDivisionId = division.division_id
  router.push({ name: 'DivisionDetails', params: { division_id: division.division_id, division_name: name } })
}

const getDivisionName = (row) => divisionsList.value.find((m) => m.id == row.division_id)?.name

const getCompletionPercentage = (division, courseId) => {
  const course = division.courses.find((c) => c.course_id === courseId)
  if (!course) return 0
  return ((course.completed_tests_users_quantity / (course.course_tests_quantity * division.division_users_quantity)) * 100).toFixed(1)
}

const getSuccessRate = (division, courseId) => {
  const course = division.courses.find((c) => c.course_id === courseId)
  if (!course || course.completed_tests_users_quantity === 0) return 0
  return ((course.right_answers / (course.right_answers + course.wrong_answers)) * 100).toFixed(1)
}
</script>

<style scoped lang="scss">
.divisions-results {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.divisions-results__table {
  :deep(.p-datatable-tbody > tr) {
    cursor: pointer;
    transition: background var(--motion-fast);
    &:hover { background: var(--color-primary-50); }
  }
}

.divisions-results__value {
  display: block;
  text-align: center;
  color: var(--text);
}

.divisions-results__chart {
  height: 320px;
  padding: 16px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
}

.divisions-results__bar-chart {
  height: 100%;
  width: 100%;
}
</style>
