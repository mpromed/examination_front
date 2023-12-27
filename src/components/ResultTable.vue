<template lang="pug">
div(class="warning_text" v-if="globalStore.testStatuses[props.scenarioId] < 2") Тест не пройден
el-table(
      v-loading="loading"
      :data="singleResult"
      :default-sort="{ prop: 'id', order: 'ascending'}"
      style="width: 100%; height: 100%"
      border
      class="table"
      v-if="globalStore.testStatuses[props.scenarioId] == 2"
  )
      //- el-table-column(prop="id" label="№" sortable width="65")
      el-table-column(prop="body.questionText" label="Содержание вопроса" sortable min-width="80")
      el-table-column(prop="body.answers[0]" label="Ответ" sortable min-width="80")
      el-table-column(prop="body.isRight" label="Результат" sortable min-width="30")
</template>

<script setup>
import { ref, onMounted } from 'vue'
import scenarious from '@/Services/scenarious'
import {useGlobalStore} from '@/stores/globalStore'

const globalStore = useGlobalStore()
const props = defineProps(['scenarioId'])
const summary = ref(0)
const singleResult = ref()
const scenarioStatus = ref()

const getResults = async () => {
  try {
    console.log("getResults")

    const response = await scenarious.getSingleResult(props.scenarioId);
    console.log(response.data.data)
    singleResult.value = response.data.data.map(item => {
      return {
        body: {
          ...item.body,
          isRight: item.body.isRight ? 'Верно' : 'Неверно'
        }
      };
    });
    console.log(singleResult.value)
    calculateAccuracy()
  } catch(error){
    console.log(error);
  }
}

const getStatus = async () => {
  try {
    const status = {
      "test_ids": [ props.scenarioId ]
    };
    const response = await scenarious.getStatuses(status);
    scenarioStatus.value = response.data.data.test_status
  } catch(error){
    console.log(error);
  }
}

const calculateAccuracy = () => {
  if(singleResult.value.length > 0){
    const correctAnswers = singleResult.value.filter(result => result.body.isRight === true).length;
    const totalQuestions = singleResult.value.length;

    summary.value = (correctAnswers / totalQuestions) * 100 + "%"

    singleResult.value.push({
      body: {
        answers: ["Итог:"],
        isRight: summary.value
      }})
    }
};

onMounted(() => {
  getResults()
})
</script>

<style scoped lang="scss">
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
</style>