<template lang="pug">
.admin-page(v-if="Data")
  AdminPageHeader(
    :title="pageTitle"
    subtitle="Чтобы посмотреть подробные отчеты по каждому курсу, кликните по названию курса в таблице или по кнопкам под диаграммами"
    :items="breadcrumbItems"
  )

  DataTable.admin-page__table(:value="Data.courses" @row-click="(e) => openReportModal(e.data)" responsiveLayout="scroll")
    Column(header="Курс")
      template(#body="{ data }")
        span.admin-page__value {{ getCourseName(data.course_id) }}
    Column(header="Процент завершения")
      template(#body="{ data }")
        span.admin-page__value {{ getCompletionPercentage(data.course_id) }}%
    Column(header="Процент успешных ответов")
      template(#body="{ data }")
        span.admin-page__value {{ getSuccessRate(data.course_id) }}%

  .admin-page__chart
    Chart(type="bar" :data="chartData" :options="chartOptions" class="admin-page__bar-chart")

  .admin-page__reports
    .admin-page__report-group(v-for="course in Data.courses" :key="course.course_id")
      span.admin-page__report-title Отчеты по курсу «{{ getCourseName(course.course_id) }}»
      .admin-page__report-buttons
        Button(label="По кейсам курса" outlined @click="goToCoursesResults(course)")
        Button(label="По пользователям" outlined severity="warning" @click="goToUsersResults(course)")

  Dialog(v-model:visible="dialogVisible" modal header="Выберите подробный отчет" :style="{ width: '32rem' }")
    .admin-page__dialog-buttons
      Button.admin-page__dialog-btn(label="По кейсам курса" @click="goToCoursesResults()")
      Button.admin-page__dialog-btn(label="По пользователям" severity="warning" @click="goToUsersResults()")
    .admin-page__dialog-descr
      p.admin-page__dialog-descr-item По кейсам курса — узнать, как каждый кейс проходят все пользователи
      p.admin-page__dialog-descr-item По пользователям — узнать, как каждый пользователь проходит все кейсы
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import Chart from 'primevue/chart'
import AdminPageHeader from '@/components/Admin/AdminPageHeader.vue'
import { useGlobalStore } from '@/stores/globalStore'
import { useLoginInfo } from '@/stores/logInfo'

const dialogVisible = ref(false)
const router = useRouter()

const globalStore = useGlobalStore()
const loginInfo = useLoginInfo()
const chosenCourse = ref(null)

const route = useRoute()

const Data = ref(
  loginInfo.isReporter === "group-reporter"
    ? globalStore.currentReportData.groups_report.find(div => div.group_id == route.params.division_id)
    : globalStore.currentReportData.divisions_report.find(div => div.division_id == route.params.division_id)
);

const divisionName = route.params.division_name
globalStore.currentDivisionName = route.params.division_name

const pageTitle = computed(() => `Статистика подразделения ${divisionName}`)

const breadcrumbItems = computed(() => [
  { label: 'Общие результаты', route: { path: '/ReporterResults' } },
  { label: divisionName },
])

const getCourseName = (courseId) => {
    return globalStore.currentReportData.courses.find(c => c.id === courseId)?.name
}

const getCompletionPercentage = (courseId) => {
    let course = Data.value.courses.find(c => c.course_id === courseId)
    if(loginInfo.isReporter === "group-reporter"){
        return ((course.completed_tests_users_quantity / (course.course_tests_quantity * Data.value.group_users_quantity)) * 100).toFixed(1)
    } else {
        return ((course.completed_tests_users_quantity / (course.course_tests_quantity * Data.value.division_users_quantity)) * 100).toFixed(1)
    }

}

const getSuccessRate = (courseId) => {
    let course = Data.value.courses.find(course => course.course_id === courseId)
    if (course.completed_tests_users_quantity === 0) return 0
    return ((course.right_answers / (course.right_answers + course.wrong_answers)) * 100).toFixed(1)
}

const chartData = computed(() => {
    const labels = []
    const completionData = []
    const successRateData = []

     Data.value.courses.forEach(course => {
        let name = getCourseName(course.course_id)
        labels.push(name);
        completionData.push(0);
        successRateData.push(0);
    });

        Data.value.courses.forEach((course, index) => {
            const completionPercentage = getCompletionPercentage(course.course_id);
            const successRate = getSuccessRate(course.course_id);

            completionData[index] += parseFloat(completionPercentage);
            successRateData[index] += parseFloat(successRate);
        });

    return {
        labels: labels,
        datasets: [
        {
            label: 'Процент завершения',
            backgroundColor: '#0E7490',
            data: completionData
        },
        {
            label: 'Процент успешных ответов',
            backgroundColor: '#059669',
            data: successRateData
        }
        ]
    }
})

const chartOptions = {
plugins: {
    datalabels: {
      display: true,
      color: 'white',
      anchor: 'center',
      align: 'center',
      font: {
        weight: 'bold',
        size: 14,
      },

      formatter: (value) => `${value}%`
    }
  },
scales: {
    y: {
    beginAtZero: true,
    max: 100,
    ticks: {
        stepSize: 25
    }
    }
}
}

const goToCoursesResults = (course) => {

    globalStore.getCourse(course?.course_id ?? chosenCourse.value.course_id, route.params.division_id)

    if(course?.course_id){
        chosenCourse.value = course
    }

    dialogVisible.value = false
    router.push({ name: 'DivisionCoursesDetails', params: { course_id: chosenCourse.value.course_id,  division_id: route.params.division_id, division_name: divisionName } })
}
const goToUsersResults = (course) => {
    if(course?.course_id){
        chosenCourse.value = course
    }
    dialogVisible.value = false
    router.push({ name: 'DivisionUsersDetails', params: { course_id: chosenCourse.value.course_id,  division_id: route.params.division_id, division_name: divisionName } })
}

const openReportModal = (row) => {
    chosenCourse.value = row
    dialogVisible.value = true
}
</script>

<style scoped lang="scss">
.admin-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 28px 24px 40px;
}

.admin-page__table {
  :deep(.p-datatable-tbody > tr) {
    cursor: pointer;
    transition: background var(--motion-fast);
    &:hover { background: var(--color-primary-50); }
  }
}

.admin-page__value {
  display: block;
  text-align: center;
  color: var(--text);
}

.admin-page__chart {
  margin-top: 24px;
  height: 320px;
  padding: 16px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
}

.admin-page__bar-chart {
  height: 100%;
  width: 100%;
}

.admin-page__reports {
  margin-top: 24px;
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.admin-page__report-group {
  flex: 1 1 240px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
}

.admin-page__report-title {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: var(--fs-md);
  color: var(--text);
}

.admin-page__report-buttons {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.admin-page__dialog-buttons {
  display: flex;
  gap: 12px;
}

.admin-page__dialog-btn {
  flex: 1;
}

.admin-page__dialog-descr {
  margin-top: 16px;
  display: flex;
  gap: 12px;
}

.admin-page__dialog-descr-item {
  flex: 1;
  margin: 0;
  font-size: 13px;
  color: var(--mute);
  text-align: center;
}

@media (max-width: 768px) {
  .admin-page { padding: 16px; }
}
</style>
