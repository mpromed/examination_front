<template lang="pug">
  main(v-loading="usersData == false && showUsers")

      div(class="table-header" :class="{ 'non-detailed': !props.detailedStats }" @click="handleHeaderClick" v-if="usersData != false")
          .table-title(v-if="usersData.length === 0") {{ props.testInfo.name }}
          .table-title(v-if="props.showStats && props.detailedStats") {{ props.name + ' ' + testStatus + ' ' + successRate }}
          .table-title(v-if="props.showStats && !props.detailedStats && hasAggregateStats") {{ props.name }} {{ testStatus }}. Верно: {{ totalRightAnswers }} ({{ successRate }}) · Неверно: {{ totalWrongAnswers }}
          .table-title(v-if="props.showStats && !props.detailedStats && !hasAggregateStats") {{ props.name }} {{ testStatus }}
          .table-title(v-if="!props.showStats") {{ props.name }} Тест без статистики
 
      div(class="table-header" :class="{ 'non-detailed': !props.detailedStats }" @click="handleHeaderClick" v-if="usersData == false")
        .table-title(v-if="props.showStats && props.detailedStats") {{ props.name + ' ' + testStatus }}
        .table-title(v-if="props.showStats && !props.detailedStats") {{ props.name }} {{ testStatus }}
        .table-title(v-if="!props.showStats") {{ props.name }} Тест без статистики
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

/* .table-title{
    text-decoration: none !important;
    font-family: 'Inter', sans-serif;
    font-weight: 400;
    color: #274470;
    font-size: 14px;
    padding: 0.05% 1%;
}
.table-header {
    cursor: pointer !important;
    display: flex;
    justify-content: space-between;
    margin-top: 2%;
    padding: 8px;
    background: #fdfdfd;
    border: 2px solid #ebeef5;
    transition: background 0.3s ease, box-shadow 0.3s ease;
}

.table-header:hover {
    background: #f5f5f5;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    border-color: #dcdfe6;
} */


.table{
    font-family: 'Inter', sans-serif;
}
.warning_text{
    font-family: 'Inter', sans-serif;
    display: flex;
    justify-content: center;
    padding: 2vh;
    border: 1px solid #ebeef5;
    color: #274470;
}



.user-container{
  padding: 2vh;
  border: 1px solid #ebeef5;
  background: rgb(248, 248, 248);
  display: flex;
}
.user_info{
  font-family: 'Inter', sans-serif;
  font-weight: 700;
  color: #274470 !important;
  font-size: 16px !important;
  margin-left: 0.5vw;
  margin-top: 0.5vh;
  min-width: 10vw;
}
.user_accuracy{
  // justify-self: start;
  min-width: 9vw !important;
}
.user_total_accuracy{
  min-width: 35vw;
}
.user_index{
  min-width: 3vw;
}
.table-btn{
  display: flex;
  // margin-left: 2vw;
}
.table{
  font-family: "Inter", sans-serif !important;
}
</style>