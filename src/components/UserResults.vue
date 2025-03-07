<template lang="pug">
  //- div {{props.testInfo}}
main()
  div(class="test-table-header" @click="toggleShowTable" v-if="props.detailedStats" v-loading="testStatus === false")
      .table-title(v-show="!globalStore.isMobile && summary && testStatus != 0") {{ props.testInfo.name }} Пройден. Процент верных ответов = {{ summary }}
      .table-title(v-if="testStatus === 0") {{ props.testInfo.name }} Не начат
      .table-info(v-show="globalStore.isMobile && summary && testStatus != 0")
        .test-title {{ props.testInfo.name }}
        .test-answers Верных ответов: {{ summary }}
      el-button(type="primary" :icon="Minus" plain v-if="showTestTable == true")
      el-button(type="primary" :icon="Plus" plain v-if="showTestTable == false")
  div(class="test-table-header" @click="toggleShowTable" v-if="!props.detailedStats")
    .table-title(v-if="testStatus === 0") {{ props.testInfo.name }} Не начат
    .table-title(v-if="testStatus === 1") {{ props.testInfo.name }} Не завершен
    .table-title(v-if="testStatus === 2") {{ props.testInfo.name }} Пройден
  div( class="content-block-transition")

  //- div(class="warning_text" v-if="globalStore.testStatuses[props.scenarioId] == 0") Тест не начат
  //- div(class="warning_text" v-if="globalStore.testStatuses[props.scenarioId] == 1") Тест не пройден
  el-table(
    v-loading="singleResult === false"
    :data="singleResult"
    :default-sort="{ prop: 'id', order: 'ascending'}"
    style="width: 100%; height: 100%"
    border
    class="table"
    empty-text="Нет данных"
    v-if="showTestTable && props.detailedStats"
  )
    //- el-table-column(prop="id" label="№" sortable width="65")
    el-table-column(prop="body.question_text" label="Содержание вопроса" sortable min-width="70")
    el-table-column(label="Ответ" sortable min-width="80")
        template(#default="scope")
          div(:style="{ whiteSpace: 'pre-line' }") {{ scope.row.body.answersFormatted }}
    el-table-column(prop="body.isRight" label="Результат" sortable min-width="55")
</template>

<script setup>
import { ref, onMounted } from 'vue'
import scenarious from '@/Services/scenarious'
import { useGlobalStore } from '@/stores/globalStore'
import { Plus, Minus, Delete, Top, Bottom, ArrowUpBold, ArrowDownBold } from '@element-plus/icons-vue'
import statistics from '../Services/statistics'
import { ElLoading } from 'element-plus'


const props = defineProps({
  testInfo: {
    type: Object,
    required: true
  },
  group_id: {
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

const emit = defineEmits(['update-summary'])

const globalStore = useGlobalStore()
const summary = ref(false)
const singleResult = ref(false)
const showTestTable = ref(false)
const group_id = ref(props.group_id)
const testStatus = ref(false)
// const testStatus = globalStore.currentCourse.statuses.test_status[props.testInfo.id]

const getResults = async () => {
  try {
    const response = await statistics.getUserStatistics(group_id.value, globalStore.currentCourse.course.id, props.testInfo.id);
    // console.log(response)
    // summary.value = true
    if(Array.isArray(response.data.data)){
      testStatus.value = 2
      const hintAnswersSet = new Set(
        response.data.data.filter(item => item.body && item.body.isHint)
            .map(item => item.body.answers.toString())
      );

      singleResult.value = Array.isArray(response.data.data) 
        ? response.data.data
            .filter(item => 
              item.body?.isRight !== undefined && 
              (!hintAnswersSet.has(item.body.answers?.toString()) || item.body.isHint)
            )
            .map(item => ({
              body: {
                ...item.body,
                question_text: item.question_text,
                answers: item.body.answers,
                isRight: item.body.isHint 
                  ? 'Подсказка' 
                  : (item.body.isRight ? 'Верно' : 'Неверно'),
                answersFormatted: formatAnswers(item.body.answers)
              }
            }))
        : [];

    }
    if(response.data.data == null){
      singleResult.value = []
      summary.value = 0
      testStatus.value = 0
    }
    calculateAccuracy()
    // console.log(props.detailedStats)
    // console.log(testStatus)
    // console.log(showTestTable)
  } catch (error) {
    console.log(error);
  }
}

const getSummary = async () => {
  try {

    const response = await statistics.getTestSummary(group_id.value, globalStore.currentCourse.course.id, props.testInfo.id)

    if(Array.isArray(response.data.data)){
      const summaryStats = response.data.data[response.data.data.length - 1]

      if (summaryStats.is_complete) {
        testStatus.value = 2;
        } else if (!summaryStats.is_complete && (summaryStats.wrong_answers > 0 || summaryStats.right_answers > 0)) {
          testStatus.value = 1;
        } else {
          testStatus.value = 0;
          summary.value = 0
      }
      summary.value = ((summaryStats.right_answers / (summaryStats.right_answers + summaryStats.wrong_answers)).toFixed(4) * 100) + "%";
      emit('update:summary', summary.value !== 'NaN%' ? summary.value : null, props.testInfo.id);
      // singleResult.value = {
      //   status: testStatus.value,
      // }
    } else {
      testStatus.value = 0;
    }
  } catch (error) {
    
  }
}

const toggleShowTable = () => {

  if(!showTestTable.value && !singleResult.value){
    getResults()
  }
  showTestTable.value = !showTestTable.value
}

const calculateAccuracy = () => {
  if(Array.isArray(singleResult.value)){
    const countedQuestions = singleResult.value.filter(result => result.body.isRight !== "Подсказка")
  
    if (countedQuestions.length > 0) {
      const correctAnswers = countedQuestions.filter(result => result.body.isRight === "Верно").length;
      const totalQuestions = countedQuestions.length;

      summary.value = ((correctAnswers / totalQuestions).toFixed(3) * 100) + "%";

      singleResult.value.push({
        body: {
          answersFormatted: "Итог:",
          isRight: summary.value
        }
      });
    }
  }
};

const formatAnswers = (answers) => {
  if (answers && answers.length > 0) {
    return answers.map(answer => `- ${answer}`).join(`\n`);
  } else {
    return '-';
  }
};

// getSummary()
getResults()

// onMounted(() => {
//   // getResults()
//   getSummary()
// })
</script>

<style lang="scss">
.table-header{
  margin-top: 3vh;
  background: #fdfdfd;
  border: 2px solid #ebeef5;
}
.test-table-header{
  display: flex;
  justify-content: space-between;
  padding: 2vh;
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