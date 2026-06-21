<template lang="pug">
.test-results-row(
  :class="{ 'test-results-row--clickable': props.detailedStats }"
  @click="handleHeaderClick"
)
  template(v-if="usersData != false")
    span.test-results-row__title(v-if="usersData.length === 0") {{ props.testInfo.name }}
    span.test-results-row__title(v-if="props.showStats && props.detailedStats") {{ props.name }} {{ testStatus }} {{ successRate }}
    span.test-results-row__title(v-if="props.showStats && !props.detailedStats && hasAggregateStats") {{ props.name }} {{ testStatus }}. Верно: {{ totalRightAnswers }} ({{ successRate }}) · Неверно: {{ totalWrongAnswers }}
    span.test-results-row__title(v-if="props.showStats && !props.detailedStats && !hasAggregateStats") {{ props.name }} {{ testStatus }}
    span.test-results-row__title(v-if="!props.showStats") {{ props.name }} Тест без статистики
  template(v-else)
    span.test-results-row__title(v-if="props.showStats && props.detailedStats") {{ props.name }} {{ testStatus }}
    span.test-results-row__title(v-if="props.showStats && !props.detailedStats") {{ props.name }} {{ testStatus }}
    span.test-results-row__title(v-if="!props.showStats") {{ props.name }} Тест без статистики
  i.pi.pi-chevron-right.test-results-row__chevron(v-if="props.detailedStats")
</template>
  
  <script setup>
  import { ref, onMounted } from 'vue'
  import scenarious from '@/Services/scenarious'
  import statistics from '@/Services/statistics'
  import { useGlobalStore } from '@/stores/globalStore'
  import {useLoginInfo} from '@/stores/logInfo'
  import { defineProps } from 'vue'
  import { useRouter } from 'vue-router'
  
  const props = defineProps({
    group_id: {
      type: Number,
      required: true
    },
    test_id: {
      type: Number,
      required: true
    },
    name: {
      type: String,
      required: true
    },
    course_id: {
      type: Number,
      required: true
    },
    division_id: {
      type: Number,
      required: true
    },
    showStats: {
      type: Boolean,
      required: true
    }, 
    detailedStats: {
      type: Boolean,
      required: true
    }
  })
  
  const router = useRouter()
  const globalStore = useGlobalStore()
  const loginInfo = useLoginInfo()
  const usersData = ref(false)
  const testStatus = ref('')
  const successRate = ref('')
const totalRightAnswers = ref(null)
const totalWrongAnswers = ref(null)
const hasAggregateStats = ref(false)
  
  
const handleHeaderClick = () => {
  if (!props.detailedStats) return
  router.push({ name: 'DivisionTestDetails', params: { course_id: props.course_id, division_id: props.division_id, test_id: props.test_id } })
  }
  
  const getTestUsers = async () => {
    try {
      let response = {}

      if(loginInfo.isReporter === "group-reporter"){
        response = await statistics.getGroupsStats(props.division_id, props.course_id, props.test_id, null, null);
      } else {
        response = await statistics.getDivisionsStats(props.division_id, props.course_id, props.test_id, null, null);
      }
      // const response = await statistics.getDivisionsStats(props.division_id, props.course_id, props.test_id, null, null);
  
      if (response.data && response.data.status === "success") {
        const report = response.data.data.report;
        const users = report.users;
  
        usersData.value = users.map((user) => {
          const totalSessions = user.total_sessions_count;
          const completedSessions = user.completed_sessions_count;
          const rightAnswers = user.right_answers;
          const wrongAnswers = user.wrong_answers;
  
          const status = completedSessions > 0 ? 'Завершен' : 'Не завершен';
          const accuracy = totalSessions > 0 ? ((rightAnswers / (rightAnswers + wrongAnswers)) * 100).toFixed(1) + '%' : '0%';
  
          return {
            name: user.user_login,
            status: status,
            accuracy: accuracy,
            totalSessions: totalSessions,
            completedSessions: completedSessions,
            rightAnswers: rightAnswers,
            wrongAnswers: wrongAnswers
          };
        });
  
        // Устанавливаем статус теста и процент успешных ответов
        testStatus.value = usersData.value.length > 0 ? 'Завершен' : 'Не завершен';
        const allRight = users.reduce((sum, user) => sum + user.right_answers, 0);
        const allWrong = users.reduce((sum, user) => sum + user.wrong_answers, 0);
        const totalAnswers = allRight + allWrong;
        successRate.value = totalAnswers > 0 ? ((allRight / totalAnswers) * 100).toFixed(1) + '%' : '0%';
        totalRightAnswers.value = allRight
        totalWrongAnswers.value = allWrong
        hasAggregateStats.value = totalAnswers > 0
        
      }
    } catch (error) {
      console.error(error);
    }
  }
  
  onMounted(() => {
    getTestUsers();
  })
  </script>

<style scoped lang="scss">
.test-results-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 18px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);

  &--clickable {
    cursor: pointer;
    transition: border-color var(--motion-fast);
    &:hover { border-color: var(--primary-light); }
  }
}

.test-results-row__title {
  font-size: var(--fs-md);
  color: var(--text);
  font-weight: 500;
}

.test-results-row__chevron {
  margin-left: auto;
  color: var(--mute);
  font-size: 13px;
}
</style>