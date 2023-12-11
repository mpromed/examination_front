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
const props = defineProps(['resultData'])
console.log(props.resultData)
</script>

<style scoped lang="scss">
.table{
    font-family: 'Inter', sans-serif;
}
</style>