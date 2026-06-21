<template lang="pug">
.admin-user-results(v-loading="summaryStats === false")
  .admin-user-results__row(v-if="!summaryStats")
    span.admin-user-results__title {{ props.testInfo.title }} Нет данных

  template(v-if="summaryStats")
    button.admin-user-results__row(
      type="button"
      :class="{ 'admin-user-results__row--static': !props.detailedStats || testStatus !== 2 }"
      @click="toggleShowTable"
    )
      span.admin-user-results__title(v-if="testStatus == 2 && props.detailedStats") {{ props.testInfo.title }} Верных ответов: {{ summary }}
      span.admin-user-results__title(v-if="testStatus == 2 && !props.detailedStats && hasAggregateStats") {{ props.testInfo.title }} Пройден. Верно: {{ rightAnswersCount }} ({{ summary }}) · Неверно: {{ wrongAnswersCount }}
      span.admin-user-results__title(v-if="testStatus == 2 && !props.detailedStats && !hasAggregateStats") {{ props.testInfo.title }} Пройден
      span.admin-user-results__title(v-if="testStatus == 1") {{ props.testInfo.title }} Не завершен
      span.admin-user-results__title(v-if="testStatus == 0") {{ props.testInfo.title }} Не начат
      i.pi.admin-user-results__chevron(v-if="props.detailedStats && testStatus == 2" :class="showTestTable ? 'pi-chevron-up' : 'pi-chevron-down'")

    .admin-user-results__table(v-show="showTestTable && props.detailedStats && testStatus == 2")
      DataTable(:value="userResult.table" sortField="body.index" :sortOrder="1" responsiveLayout="scroll")
        Column(field="body.index" header="№" sortable style="width: 65px")
        Column(field="body.questionText" header="Содержание вопроса" sortable)
        Column(header="Ответ" sortable)
          template(#body="{ data }")
            .admin-user-results__answer {{ data.body.answersFormatted }}
        Column(field="body.isRight" header="Результат" sortable)
          template(#body="{ data }")
            Tag(:value="data.body.isRight" :severity="resultSeverity(data.body.isRight)")
</template>
<script setup>
import { ref } from 'vue'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import { useGlobalStore } from '@/stores/globalStore'
import statistics from '@/Services/statistics'
import scenarious from '@/Services/scenarious'

const props = defineProps({
  testInfo: {
    type: Object,
    required: true
  },
  course_id: {
    type: Number,
    required: true
  },
  group_id: {
    type: Number,
    required: true
  },
  login: {
    type: String,
    required: true
  },
  showStats: {
    type: Boolean,
    required: true
  },
  detailedStats: {
    type: Boolean,
    required: true
  },
  summary: {
    required: true
  },
})

const emit = defineEmits(['update-summary'])

const singleCourse = ref(false)
const globalStore = useGlobalStore()
const userResult = ref(false)
const showTestTable = ref(false)
const summary = ref(false)
const testTitles = ref(false)
const summaryStats = ref(false)
const testStatus = ref(false)
const rightAnswersCount = ref(null)
const wrongAnswersCount = ref(null)
const hasAggregateStats = ref(false)

const resultSeverity = (value) => {
  if (value === 'Верно') return 'success'
  if (value === 'Неверно') return 'danger'
  if (value === 'Подсказка') return 'warning'
  return 'info'
}

const toggleShowTable = () => {
  if (!props.detailedStats || testStatus.value !== 2) {
    return
  }
  if(!showTestTable.value && !userResult.value){
    getUserTest()
  }
  showTestTable.value = !showTestTable.value
}


const getCourse = async (id) => {
    try {
        const response = await scenarious.getCourse(id)
        singleCourse.value = response.data.data
        globalStore.getTestTitles()
        testTitles.value = globalStore.testTitles.find(item => item.id == props.testInfo.id)
    } catch (error) {
        console.error(error);
    }
}
getCourse(props.course_id)

const getUserTest = async () => {
  try {
      if(summaryStats.value){
          let userQuestions = await statistics.getUserTestAnswers(props.group_id, props.course_id, props.testInfo.id, props.login);
          summaryStats.value.table = sortTableData(userQuestions.data.data)


          userResult.value = {
            test_id: summaryStats.value.test_id,
            accuracy: `${((summaryStats.value.right_answers / (summaryStats.value.right_answers + summaryStats.value.wrong_answers)).toFixed(4)*100).toFixed(1)}%`,
            table: summaryStats.value.table
          }

          calculateAccuracy()


      } else {
        userResult.value = {status: 0}
      }

  } catch(error){

  }
}




const getSummary = async () => {
  try {
    const response = await statistics.getUserTest(props.group_id, props.course_id, props.testInfo.id, props.login);
    summaryStats.value = true
    if(Array.isArray(response.data.data)){
      summaryStats.value = response.data.data[response.data.data.length - 1]

      if (summaryStats.value.is_complete) {
        testStatus.value = 2;
        } else if (!summaryStats.value.is_complete && (summaryStats.value.wrong_answers > 0 || summaryStats.value.right_answers > 0)) {
          testStatus.value = 1;
        } else {
          testStatus.value = 0;
      }
      const totalAnswers = summaryStats.value.right_answers + summaryStats.value.wrong_answers
      if (totalAnswers > 0) {
        summary.value = ((summaryStats.value.right_answers / totalAnswers).toFixed(4) * 100).toFixed(1) + "%";
        rightAnswersCount.value = summaryStats.value.right_answers
        wrongAnswersCount.value = summaryStats.value.wrong_answers
        hasAggregateStats.value = true
      } else {
        summary.value = null
        hasAggregateStats.value = false
      }
      emit('update:summary', summary.value !== 'NaN%' ? summary.value : null, props.testInfo.id);
    } else {
      testStatus.value = 0;
      hasAggregateStats.value = false
    }
  } catch (error) {

  }
}


getSummary()

const sortTableData = (data) => {
  if(Array.isArray(data)){
    const hintAnswersSet = new Set(
      data.filter(item => item.body && item.body.isHint)
          .map(item => item.body.answers.toString())
    );
      data = data.filter(item => item.body && item.body.answers &&
        (!hintAnswersSet.has(item.body.answers.toString()) || item.body.isHint))
        .map((item, index) => ({
          body: {
            index: index + 1,
            answers: item.body.answers,
            answersFormatted: formatAnswers(item.body.answers),
            isRight: item.body.isHint ? 'Подсказка' : (item.body.isRight ? 'Верно' : 'Неверно'),
            question_text: item.question_text ? item.question_text : item.body.questionText,
          }
        }));

    return data;
  }
};
const calculateAccuracy = () => {
  if(Array.isArray(userResult.value.table)){

    const seenQuestions = new Set();

    const countedQuestions = userResult.value.table.filter(result => {
      const question = result.body.questionText;
      const isHint = result.body.isRight === "Подсказка";
      if (!isHint && !seenQuestions.has(question)) {
        seenQuestions.add(question);
        return true;
      }
      return false;
    });

    if (countedQuestions.length > 0) {
      const correctAnswers = countedQuestions.filter(result => result.body.isRight === "Верно").length;
      const totalQuestions = countedQuestions.length;

      summary.value = ((correctAnswers / totalQuestions).toFixed(4) * 100).toFixed(1) + "%";

      userResult.value.table.push({
        body: {
          answersFormatted: "Итог:",
          isRight: summary.value
        }
      });
    }

  }
};
const formatAnswers = (answers) => {
    if (answers.length > 0) {
    return answers.map(answer => `- ${answer}`).join(`\n`);
    } else {
    return '-';
    }
};
</script>
<style scoped lang="scss">
.admin-user-results {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
}

.admin-user-results__row {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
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

.admin-user-results__title {
  font-size: var(--fs-md);
  color: var(--text);
  font-weight: 500;
}

.admin-user-results__chevron {
  margin-left: auto;
  color: var(--mute);
  font-size: 13px;
}

.admin-user-results__table {
  margin-top: 4px;
}

.admin-user-results__answer {
  white-space: pre-line;
}
</style>
