<template lang="pug">
.admin-page(v-loading="!testsData")
  AdminPageHeader(
    :title="pageTitle"
    subtitle="В этом отчете показан результат выбранного пользователя во всех кейсах курса. Чтобы посмотреть подробности по каждому кейсу, кликните по его названию или стрелке справа"
    :items="breadcrumbItems"
  )

  RouterLink.admin-page__back(:to="{ name: 'DivisionUsersDetails', params: { course_id: globalStore.currentCourseId, division_id: globalStore.currentDivisionId, division_name: globalStore.currentDivisionName } }")
    i.pi.pi-arrow-left
    | Назад к списку пользователей

  .admin-page__section
    span.admin-page__section-title Кейсы курса

    .admin-page__list
      div(v-for="test in testsData" :key="test.id")
        button.admin-test-details__row(type="button" :class="{ 'admin-test-details__row--static': !test.need_track_stats || test.total_sessions_count === 0 }" @click="toggleTestTable(test)")
          span.admin-test-details__user {{ test.name }}
          span.admin-test-details__summary {{ getSummary(test) }}
          i.pi.admin-test-details__chevron(v-if="test.need_track_stats && test.total_sessions_count > 0" :class="showTestTable[test.test_id] ? 'pi-chevron-up' : 'pi-chevron-down'")

        .admin-test-details__table(v-if="test.need_track_stats && showTestTable[test.test_id]")
          DataTable(:value="test.table" responsiveLayout="scroll")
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
import { computed, ref, onMounted } from 'vue';
import statistics from '@/Services/statistics';
import { useLoginInfo } from '@/stores/logInfo'
import { useGlobalStore } from '@/stores/globalStore';
import { useRoute } from 'vue-router';
import AdminPageHeader from '@/components/Admin/AdminPageHeader.vue'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'

const loginInfo = useLoginInfo()
const globalStore = useGlobalStore();
const route = useRoute();

const testsData = ref(null);
const showTestTable = ref({});

const pageTitle = computed(() => `Результат пользователя в курсе "${globalStore.currentCourseName}"`)

const breadcrumbItems = computed(() => [
  { label: 'Общие результаты', route: { path: '/ReporterResults' } },
  { label: globalStore.currentDivisionName, route: { name: 'DivisionDetails', params: { division_id: globalStore.currentDivisionId, division_name: globalStore.currentDivisionName } } },
  { label: globalStore.currentCourseName, route: { name: 'DivisionCoursesDetails', params: { course_id: globalStore.currentCourseId, division_id: globalStore.currentDivisionId, division_name: globalStore.currentDivisionName } } },
])

const resultSeverity = (value) => {
  if (value === 'Верно') return 'success'
  if (value === 'Неверно') return 'danger'
  if (value === 'Подсказка') return 'warning'
  return 'info'
}

const normalizeBool = (value, fallback = false) => {
    if (typeof value === 'boolean') return value
    if (typeof value === 'string') {
        if (value.toLowerCase() === 'true') return true
        if (value.toLowerCase() === 'false') return false
    }
    if (typeof value === 'number') {
        if (value === 1) return true
        if (value === 0) return false
    }
    return fallback
}

const fetchTests = async () => {
    try {

        let response = {}
        if(loginInfo.isReporter === 'group-reporter'){
            response = await statistics.getGroupsStats(
                route.params.division_id,
                route.params.course_id,
                null,
                route.params.login,
                'by_users'
            )
        } else {
            response = await statistics.getDivisionsStats(
                route.params.division_id,
                route.params.course_id,
                null,
                route.params.login,
                'by_users'
            );
        }



        const testDetails = response.data.data.tests;
        const reportTests = response.data.data.report.tests;

        const emptyReport = {
            right_answers: 0,
            wrong_answers: 0,
            sessions_quantity: 0,
            total_sessions_count: 0,
        };

        if (testDetails && reportTests) {
            let tests = Object.values(testDetails).map(test => {
                const reportTest = reportTests.find(t => t.test_id === test.id) || emptyReport;
                const rightAnswers = reportTest.right_answers ?? 0
                const wrongAnswers = reportTest.wrong_answers ?? 0
                const needTrackStats = normalizeBool(
                    test.need_track_stats !== undefined ? test.need_track_stats : reportTest.need_track_stats,
                    false,
                )
                return {
                    ...reportTest,
                    right_answers: rightAnswers,
                    wrong_answers: wrongAnswers,
                    need_track_stats: needTrackStats,
                    name: test.name || 'Без названия',
                    test_id: test.id,
                    table: null,
                };
            });

            const withData = tests.filter(test => test.total_sessions_count > 0);
            const withoutData = tests.filter(test => test.total_sessions_count === 0);

            withData.sort((a, b) => a.name.localeCompare(b.name));
            withoutData.sort((a, b) => a.name.localeCompare(b.name));

            testsData.value = [...withData, ...withoutData];
        }
    } catch (error) {
        console.error('Ошибка при получении тестов:', error);
    }
};



const toggleTestTable = async (test) => {
        if (!test.need_track_stats || test.total_sessions_count === 0) {
            return;
        }

        if (test.table == null) {
            try {

                let response = {}
                if(loginInfo.isReporter === 'group-reporter'){
                    response = await statistics.getGroupsStats(
                        route.params.division_id,
                        route.params.course_id,
                        test.test_id,
                        route.params.login,
                        'by_users'
                    )
                } else {
                    response = await statistics.getDivisionsStats(
                        route.params.division_id,
                        route.params.course_id,
                        test.test_id,
                        route.params.login,
                        'by_users'
                    );
                }

                const hintAnswersSet = new Set(
                    response.data.data.filter(item => item.body && item.body.isHint)
                        .map(item => item.body.answers.toString())
                );
                test.table = response.data.data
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
                console.error(`Ошибка при загрузке данных теста ${test.test_id}:`, error);
                test.table = []
            }
        }
        showTestTable.value[test.test_id] = !showTestTable.value[test.test_id];
    };

    const formatAnswers = (answers) => {
    if (answers && answers.length > 0) {
        return answers.map(answer => `- ${answer}`).join(`\n`);
    } else {
        return '-';
    }
    };

    const getSummary = (test) => {
        if(test.completed_sessions_count == 0 && test.total_sessions_count > 0){
            return 'Не завершен'
        } else if(test.total_sessions_count == 0){
            return 'Не начат'
        }
        const right = test.right_answers ?? 0
        const wrong = test.wrong_answers ?? 0
        const total = right + wrong
        if (!test.need_track_stats) {
            if (total === 0) {
                return 'Пройден'
            }
            const percent = Math.round((right / total) * 100)
            return `Пройден. Верно: ${right} (${percent}%) · Неверно: ${wrong}`
        }
        if (total === 0) {
            return 'Нет данных'
        }
        const percent = Math.round((right / total) * 100)
        return `Средний % успешных ответов: ${percent}%`
    }

    onMounted(() => {
        fetchTests();
    });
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

  &--static {
    cursor: default;
    &:hover { border-color: var(--border); }
  }
}

.admin-test-details__user {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: var(--fs-md);
  color: var(--text);
}

.admin-test-details__summary {
  color: var(--mute);
  font-size: 13px;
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
