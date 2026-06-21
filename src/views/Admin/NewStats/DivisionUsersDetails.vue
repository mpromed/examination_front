<template lang="pug">
.admin-page(v-loading="!summaryStats")
  template(v-if="summaryStats")
    AdminPageHeader(
      :title="pageTitle"
      subtitle="В этом отчете показан процент завершения курса и процент успешных ответов каждого пользователя подразделения (группы). Чтобы посмотреть подробности по каждому пользователю, кликните по его имени или по стрелке справа"
      :items="breadcrumbItems"
    )

    RouterLink.admin-page__back(:to="{ name: 'DivisionDetails', params: { division_id: route.params.division_id, division_name: route.params.division_name } }")
      i.pi.pi-arrow-left
      | Назад к выбору курса

    DataTable.admin-page__table(:value="users" @row-click="(e) => goToUserDetails(e.data)" responsiveLayout="scroll")
      Column(field="login" header="Логин" sortable)
      Column(field="name" header="ФИО" sortable)
      Column(field="completionCount" header="Пройдено кейсов" sortable)
      Column(field="completionRate" header="% завершения курса" sortable)
      Column(field="successRate" header="Средний % успешных ответов" sortable)
      Column(style="width: 40px")
        template(#body)
          i.pi.pi-chevron-right.admin-page__table-chevron
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import statistics from '@/Services/statistics'
import { useGlobalStore } from '@/stores/globalStore'
import { useLoginInfo } from '@/stores/logInfo'
import AdminPageHeader from '@/components/Admin/AdminPageHeader.vue'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'

const route = useRoute()
const router = useRouter()
const globalStore = useGlobalStore()
const loginInfo = useLoginInfo()
const summaryStats = ref(false)
const users = ref([])
const testsQuantity = ref()

const pageTitle = computed(() => `Как пользователи проходят курс "${globalStore.currentCourseName}"`)

const breadcrumbItems = computed(() => [
  { label: 'Общие результаты', route: { path: '/ReporterResults' } },
  { label: globalStore.currentDivisionName, route: { name: 'DivisionDetails', params: { division_id: globalStore.currentDivisionId, division_name: globalStore.currentDivisionName } } },
  { label: globalStore.currentCourseName, route: { name: 'DivisionCoursesDetails', params: { course_id: globalStore.currentCourseId, division_id: globalStore.currentDivisionId, division_name: globalStore.currentDivisionName } } },
])

const calculatePercentages = (user) => {
    const completionRate = ((user.completed_sessions_count / testsQuantity.value) * 100).toFixed(1)
    const successRate = ((user.right_answers / (user.right_answers + user.wrong_answers)) * 100).toFixed(1)
    return {
        completionRate: isNaN(completionRate) ? '0.0%' : `${completionRate}%`,
        successRate: isNaN(successRate) ? '0.0%' : `${successRate}%`
    }
}

const fetchUsers = async () => {
try {
    const courseId = Number(route.params.course_id)
    globalStore.currentCourseId = courseId
    if (globalStore.allCourses && Array.isArray(globalStore.allCourses)) {
        const cachedCourse = globalStore.allCourses.find(c => Number(c.id) === courseId)
        if (cachedCourse) {
            globalStore.currentCourseName = cachedCourse.title
        }
    }

    let response = {}
    if(loginInfo.isReporter === 'group-reporter'){
        response = await statistics.getGroupsStats(
            route.params.division_id,
            route.params.course_id,
            null,
            null,
            'by_users'
        )
        testsQuantity.value = response.data.data.report.group_tests_quantity
    } else {
        response = await statistics.getDivisionsStats(
            route.params.division_id,
            route.params.course_id,
            null,
            null,
            'by_users'
        )
        testsQuantity.value = response.data.data.report.division_tests_quantity
    }

    const reportUsers = response.data.data.report?.users || []
    const allUsersData = response.data.data.users || {}

    const allUsers = Object.values(allUsersData)

    const reportUsersMap = new Map(reportUsers.map(user => [user.user_login, user]))
    users.value = allUsers.map(user => {

        const userFromReport = reportUsersMap.get(user.login) || user
        const percentages = calculatePercentages(userFromReport)
        return {
            login: userFromReport.login || userFromReport.user_login,
            name: userFromReport.name || user.name,
            completionRate: percentages.completionRate,
            successRate: percentages.successRate,
            completionCount: userFromReport.completed_sessions_count || 0,
            ...userFromReport
        }
    })

    summaryStats.value = true
} catch (error) {
    console.error('Ошибка при получении данных:', error)
}
}

const goToUserDetails = (user) => {
    router.push({
        name: 'UserDetails',
        params: {
            login: user.login,
            division_id: route.params.division_id,
            course_id: route.params.course_id,
        }
    })
}

onMounted(() => {
    fetchUsers()
})
</script>

<style scoped lang="scss">
.admin-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 28px 24px 40px;
}

.admin-page__back {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  padding: 8px 14px;
  font-size: var(--fs-md);
  font-weight: 500;
  color: var(--primary);
  background: var(--color-primary-50);
  border-radius: var(--radius-md);
  text-decoration: none;
  transition: background var(--motion-fast);

  &:hover { background: var(--color-primary-100); }
}

.admin-page__table {
  :deep(.p-datatable-tbody > tr) {
    cursor: pointer;
    transition: background var(--motion-fast);
    &:hover { background: var(--color-primary-50); }
  }
}

.admin-page__table-chevron {
  color: var(--mute);
  font-size: 13px;
}

@media (max-width: 768px) {
  .admin-page { padding: 16px; }
}
</style>
