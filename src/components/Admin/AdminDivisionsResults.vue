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
      { label: 'Средний процент завершения', backgroundColor: '#0E7490', data: completionData },
      { label: 'Средний процент успешных ответов', backgroundColor: '#059669', data: successRateData },
    ],
  }
})

const chartOptions = {
  plugins: {
    datalabels: {
      display: true,
      color: 'white',
      anchor: 'center',
      align: 'center',
      font: { weight: 'bold', size: 14 },
      formatter: (value) => `${value}%`,
    },
  },
  scales: { y: { beginAtZero: true, max: 100, ticks: { stepSize: 25 } } },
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
