<template lang="pug">
main
  div(class="table-header" @click="showTestTable = !showTestTable")
      .table-title {{ props.testInfo.name }}
      el-button(type="primary" :icon="Minus" plain v-if="showTestTable == true")
      el-button(type="primary" :icon="Plus" plain v-if="showTestTable == false")
  div( class="content-block-transition")

//- div(class="warning_text" v-if="globalStore.testStatuses[props.scenarioId] == 0") Тест не начат
//- div(class="warning_text" v-if="globalStore.testStatuses[props.scenarioId] == 1") Тест не пройден
el-table(
  v-loading="loading"
  :data="singleResult"
  :default-sort="{ prop: 'id', order: 'ascending'}"
  style="width: 100%; height: 100%"
  border
  class="table"
  v-if="singleResult && showTestTable"
)
  //- el-table-column(prop="id" label="№" sortable width="65")
  el-table-column(prop="body.questionText" label="Содержание вопроса" sortable min-width="80")
  el-table-column(label="Ответ" sortable min-width="80")
      template(#default="scope")
        div(:style="{ whiteSpace: 'pre-line' }") {{ scope.row.body.answersFormatted }}
  el-table-column(prop="body.isRight" label="Результат" sortable min-width="30")
</template>

<script setup>
import { ref, onMounted } from 'vue'
import scenarious from '@/Services/scenarious'
import { useGlobalStore } from '@/stores/globalStore'
import { defineProps } from 'vue'
import { Plus, Minus, Delete, Top, Bottom, ArrowUpBold, ArrowDownBold } from '@element-plus/icons-vue'

const props = defineProps({
  testInfo: {
    type: Object,
    required: true
  }
})

const globalStore = useGlobalStore()
const summary = ref(0)
const singleResult = ref(false)
const scenarioStatus = ref()
const singleCourse = ref(false)
const showTestTable = ref(false)

// const getCourse = async () => {
//   try {
//       const response = await scenarious.getCourse(props.testid)
//       singleCourse.value = response.data.data
//       console.log(singleCourse.value)
//     } catch (error) {
//       console.error(error);
//     }
// }

const getResults = async () => {
  try {
    const response = await scenarious.getSingleResult(props.testInfo.id);

    singleResult.value = response.data.data.filter((item) => item.body.isRight != undefined).map(item => {
      return {
        body: {
          ...item.body,
          isRight: item.body.isRight === true ? 'Верно' : 'Неверно',
          answersFormatted: formatAnswers(item.body.answers)
        }
      };
    })

    calculateAccuracy()
  } catch (error) {
    console.log(error);
  }
}


const getStatus = async () => {
  try {
    const status = {
      "test_ids": [props.scenarioId]
    };
    const response = await scenarious.getStatuses(status);
    scenarioStatus.value = response.data.data.test_status
  } catch (error) {
    console.log(error);
  }
}

const calculateAccuracy = () => {
  if (singleResult.value.length > 0) {
    const correctAnswers = singleResult.value.filter(result => result.body.isRight === "Верно").length;
    const totalQuestions = singleResult.value.length;

    summary.value = (correctAnswers / totalQuestions).toFixed(4) * 100 + "%"

    singleResult.value.push({
      body: {
        answersFormatted: "Итог:",
        isRight: summary.value
      }
    })
  }
};

const formatAnswers = (answers) => {
  if (answers && answers.length > 0) {
    return answers.map(answer => `- ${answer}`).join(`\n`);
  } else {
    return '-';
  }
};

onMounted(() => {
  getResults()
  // getCourse()
})
</script>

<style scoped lang="scss">
.table-header{
  margin-top: 3vh;
  background: #fdfdfd;
  border: 2px solid #ebeef5;
}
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