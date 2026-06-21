<template lang="pug">
.admin-page(v-loading="usersData === false")
  AdminPageHeader(
    :title="pageTitle"
    subtitle="В этом отчете показан результат прохождения выбранного кейса пользователями подразделения (группы).<br>Чтобы посмотреть подробности по каждому пользователю, кликните по его имени или стрелке справа"
    :items="breadcrumbItems"
  )

  RouterLink.admin-page__back(:to="{ name: 'DivisionCoursesDetails', params: { course_id: globalStore.currentCourseId, division_id: globalStore.currentDivisionId, division_name: globalStore.currentDivisionName } }")
    i.pi.pi-arrow-left
    | Назад к списку кейсов

  .admin-page__section
    span.admin-page__section-title Пользователи подразделения (группы)

    .admin-page__list
      div(v-for="user in usersData" :key="user.index")
        button.admin-test-details__row(type="button" @click="toggleUserTable(user.index)")
          span.admin-test-details__user {{ user.index + 1 }}. {{ user.login }}
          span.admin-test-details__name {{ user.name }}
          Tag.admin-test-details__status(:value="userStatusText(user.status)" :severity="statusSeverity(user.status)")
          span.admin-test-details__summary(v-if="user.status === 2") Итог: {{ user.summary }}
          i.pi.admin-test-details__chevron(v-if="user.status === 2 && detailedStats" :class="showUserTable[user.index] ? 'pi-chevron-up' : 'pi-chevron-down'")

        .admin-test-details__table(v-show="showUserTable[user.index]")
          DataTable(:value="user.table" responsiveLayout="scroll")
            template(#empty)
              | Нет данных
            Column(field="body.question_text" header="Содержание вопроса" sortable style="min-width: 200px")
            Column(header="Ответ" style="min-width: 150px")
              template(#body="{ data }")
                .admin-test-details__answer {{ data.body.answersFormatted }}
            Column(field="body.isRight" header="Результат" sortable style="min-width: 80px")
              template(#body="{ data }")
                Tag(:value="data.body.isRight" :severity="resultSeverity(data.body.isRight)")
</template>


<script setup>
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import statistics from '@/Services/statistics';
import { useGlobalStore } from '@/stores/globalStore';
import { useLoginInfo } from '@/stores/logInfo'
import AdminPageHeader from '@/components/Admin/AdminPageHeader.vue'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'

const route = useRoute();
const globalStore = useGlobalStore();
const loginInfo = useLoginInfo()

const usersData = ref(false);
const showUserTable = ref([]);
const testName = ref('');
const detailedStats = ref(true);

const pageTitle = computed(() => `Результаты кейса в курсе "${globalStore.currentCourseName}"`)

const breadcrumbItems = computed(() => [
  { label: 'Общие результаты', route: { path: '/ReporterResults' } },
  { label: globalStore.currentDivisionName, route: { name: 'DivisionDetails', params: { division_id: globalStore.currentDivisionId, division_name: globalStore.currentDivisionName } } },
  { label: globalStore.currentCourseName, route: { name: 'DivisionCoursesDetails', params: { course_id: globalStore.currentCourseId, division_id: globalStore.currentDivisionId, division_name: globalStore.currentDivisionName } } },
  { label: testName.value },
])

const userStatusText = (status) => {
    switch (status) {
        case 0: return 'Не начат';
        case 1: return 'Не завершен';
        case 2: return 'Пройден';
        default: return 'Неизвестно';
    }
};

const statusSeverity = (status) => {
    switch (status) {
        case 2: return 'success';
        case 1: return 'warning';
        default: return 'info';
    }
};

const resultSeverity = (value) => {
  if (value === 'Верно') return 'success'
  if (value === 'Неверно') return 'danger'
  if (value === 'Подсказка') return 'warning'
  return 'info'
}

const toggleUserTable = async (index) => {
    const shouldLoadData = !showUserTable.value[index];
    showUserTable.value[index] = shouldLoadData;

    if (shouldLoadData && !usersData.value[index].table) {
        await loadUserTableData(index);
    }
};

const getTestUsers = async () => {
try {
    let response = {}
    if(loginInfo.isReporter === "group-reporter"){
        response = await statistics.getGroupsStats(
            route.params.division_id,
            route.params.course_id,
            route.params.test_id
        );
    } else {
        response = await statistics.getDivisionsStats(
            route.params.division_id,
            route.params.course_id,
            route.params.test_id
        );
    }

    const data = response.data.data;

    testName.value = data.test.name;

    const reportUsersMap = new Map(
        data.report.users.map(user => [user.user_login, user])
    );

    usersData.value = Object.values(data.users).map((user, index) => {
        const reportUser = reportUsersMap.get(user.login);

        return {
            index,
            login: user.login,
            name: user.name,
            status: reportUser
                ? reportUser.completed_sessions_count > 0
                    ? 2
                    : 1
                : 0,
            summary: reportUser && (reportUser.right_answers + reportUser.wrong_answers)
                ? `${((reportUser.right_answers / (reportUser.right_answers + reportUser.wrong_answers)) * 100).toFixed(0)}%`
                : '—',
            table: null
        };
    });

    showUserTable.value = usersData.value.map(() => false);
} catch (error) {
    console.error(error);
}
};



const loadUserTableData = async (index) => {
    try {
        const user = usersData.value[index];

        let response = {}
        if(loginInfo.isReporter === "group-reporter"){
            response = await statistics.getGroupsStats(route.params.division_id, route.params.course_id, route.params.test_id, user.login);
        } else {
            response = await statistics.getDivisionsStats(route.params.division_id, route.params.course_id, route.params.test_id, user.login);
        }


        const data = response.data.data || [];


        const hintAnswersSet = new Set(
            data.filter(item => item.body && item.body.isHint)
                .map(item => item.body.answers.toString())
        );

        user.table = data
            .filter((item) => item.body.isRight != undefined && (!hintAnswersSet.has(item.body.answers.toString()) || item.body.isHint))
            .map(item => {
                return {
                    body: {
                        ...item.body,
                        question_text: item.question_text || item.body.questionText || '',
                        answers: item.body.answers,
                        isRight: item.body.isHint ? 'Подсказка' : (item.body.isRight ? 'Верно' : 'Неверно'),
                        answersFormatted: formatAnswers(item.body.answers)
                    }
                };
            })
    } catch (error) {
        console.error(error);
        usersData.value[index].table = []
    }
};

getTestUsers();
const formatAnswers = (answers) => {
  if (answers && answers.length > 0) {
    return answers.map(answer => `- ${answer}`).join(`\n`);
  } else {
    return '-';
  }
};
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

.admin-page__section {
  margin-top: 20px;
}

.admin-page__section-title {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: var(--fs-md);
  color: var(--text);
}

.admin-page__list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 12px;
}

.admin-test-details__row {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  cursor: pointer;
  text-align: left;
  transition: border-color var(--motion-fast);

  &:hover { border-color: var(--primary-light); }
}

.admin-test-details__user {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: var(--fs-md);
  color: var(--text);
}

.admin-test-details__name {
  color: var(--mute);
  font-size: 13px;
}

.admin-test-details__summary {
  color: var(--text);
  font-size: 13px;
  font-weight: 500;
}

.admin-test-details__chevron {
  margin-left: auto;
  color: var(--mute);
  font-size: 13px;
}

.admin-test-details__table {
  margin-top: 8px;
}

.admin-test-details__answer {
  white-space: pre-line;
}

@media (max-width: 768px) {
  .admin-page { padding: 16px; }
}
</style>
