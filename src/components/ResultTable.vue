<template lang="pug">
el-table(
      v-loading="loading"
      :data="props.resultData.results"
      :default-sort="{ prop: 'id', order: 'ascending'}"
      style="width: 100%; height: 100%"
      border
      class="table"
      
  )
      el-table-column(prop="id" label="№" sortable width="65")
      el-table-column(prop="question" label="Содержание вопроса" sortable min-width="80")
      el-table-column(prop="answer" label="Ответ" sortable min-width="80")
      el-table-column(prop="result" label="Результат" sortable min-width="30")
</template>

<script setup>
import { ref, onMounted } from 'vue'
const props = defineProps(['resultData'])
const summary = ref(0)
console.log(props.resultData.results.filter(result => result.result === 'Верно').length);
const calculateAccuracy = () => {

  const correctAnswers = props.resultData.results.filter(result => result.result === 'Верно').length;
  const totalQuestions = props.resultData.results.length;

  summary.value = (correctAnswers / totalQuestions) * 100 + "%"

  props.resultData.results.push({
    answer: "Итог:",
    result: summary.value
  })
};

onMounted(() => {
    calculateAccuracy()
})
</script>

<style scoped lang="scss">
.table{
    font-family: 'Inter', sans-serif;
}
</style>