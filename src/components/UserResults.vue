<template lang="pug">
.user-results
  button.user-results__row(type="button" :class="{ 'user-results__row--non-detailed': !props.detailedStats }" @click="toggleShowTable")
    span.user-results__title(v-show="props.detailedStats && !globalStore.isMobile && summary && testStatus != 0") {{ props.testInfo.name }} Пройден. Процент верных ответов = {{ summary }}
    span.user-results__title(v-if="testStatus === 0") {{ props.testInfo.name }} Не начат
    span.user-results__title(v-if="testStatus === 1") {{ props.testInfo.name }} Не завершен
    span.user-results__title(v-if="!props.detailedStats && testStatus === 2 && hasAggregateStats")
      | {{ props.testInfo.name }} Пройден. Верно: {{ correctAnswersCount }} ({{ summary }}) · Неверно: {{ wrongAnswersCount }}
    span.user-results__title(v-if="!props.detailedStats && testStatus === 2 && !hasAggregateStats") {{ props.testInfo.name }} Пройден
    .user-results__info(v-show="props.detailedStats && globalStore.isMobile && summary && testStatus != 0")
      span.user-results__info-title {{ props.testInfo.name }}
      span.user-results__info-answers Верных ответов: {{ summary }}
    i.pi.user-results__chevron(v-if="props.detailedStats" :class="showTestTable ? 'pi-chevron-up' : 'pi-chevron-down'")

  .user-results__table(v-if="showTestTable && props.detailedStats")
    DataTable(:value="singleResult" :loading="singleResult === false" sortField="id" :sortOrder="1" responsiveLayout="scroll")
      template(#empty)
        | Нет данных
      Column(field="body.question_text" header="Содержание вопроса" sortable style="min-width: 70px")
      Column(header="Ответ" sortable style="min-width: 80px")
        template(#body="{ data }")
          .user-results__answer {{ data.body.answersFormatted }}
      Column(field="body.isRight" header="Результат" sortable style="min-width: 55px")
        template(#body="{ data }")
          Tag(:value="data.body.isRight" :severity="resultSeverity(data.body.isRight)")

  .literature-wrapper(v-if="showTestTable && props.detailedStats && literatureParameters")
    .content-title Ссылки на литературу:
    ol.content-list
      li.content-text(v-for="reference in literatureParameters.literatureReferences" :key="reference.id")
        a(:href="reference.url" target="_blank" rel="noopener noreferrer") {{ reference.text }}
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import scenarious from '@/Services/scenarious'
import { useGlobalStore } from '@/stores/globalStore'
import statistics from '../Services/statistics'


const props = defineProps({
  testInfo: {
    type: Object,
    required: true
  },
  group_id: {
    type: Number,
    required: false,
    default: undefined
  },
  showStats: {
    type: Boolean,
    required: true
  },
  detailedStats: {
    type: Boolean,
    required: true
  },
  preloadPriority: {
    type: Number,
    required: false,
    default: 9999
  }

})

const emit = defineEmits(['update:summary', 'not-started', 'resolved'])

const globalStore = useGlobalStore()
const summary = ref(false)
const singleResult = ref(false)
const showTestTable = ref(false)
const group_id = computed(() => props.group_id)
const testStatus = ref(false)
const correctAnswersCount = ref(null)
const wrongAnswersCount = ref(null)
const hasAggregateStats = ref(false)

const literatureParameters = ref(null)
const questionTitleFallbackMap = ref({})
const hasRequestedResults = ref(false)
const isLoadingResults = ref(false)
const deferredLoadTimer = ref(null)

const resultSeverity = (value) => {
  if (value === 'Верно') return 'success'
  if (value === 'Неверно') return 'danger'
  if (value === 'Подсказка') return 'warning'
  return 'info'
}

const normalizeValue = (value) => (value === null || value === undefined ? '' : String(value))

const extractTitleFromQuestion = (question) => {
  const content = question?.body?.content
  if (!Array.isArray(content)) return ''
  const titleItem = content.find((item) => item?.componentName === 'ContentTitle')
  return normalizeValue(titleItem?.componentData?.title).trim()
}

const buildQuestionTitleFallbackMap = async () => {
  try {
    const response = await statistics.getTest(props.testInfo.id)
    const testData = response?.data?.data
    const questions = Array.isArray(testData?.questions) ? testData.questions : []

    const map = {}
    questions.forEach((question) => {
      const title = extractTitleFromQuestion(question)
      if (!title) return

      const keys = [
        normalizeValue(question?.internal_id),
        normalizeValue(question?.seq_no),
        normalizeValue(question?.id)
      ].filter(Boolean)

      keys.forEach((key) => {
        if (!map[key]) {
          map[key] = title
        }
      })
    })

    questionTitleFallbackMap.value = map
  } catch (error) {
    console.error('[UserResults] fallback-map:error', error)
    questionTitleFallbackMap.value = {}
  }
}

const resolveQuestionText = (item) => {
  const itemQuestionText = normalizeValue(item?.question_text).trim()
  const bodyQuestionText = normalizeValue(item?.body?.questionText).trim()
  if (itemQuestionText) return itemQuestionText
  if (bodyQuestionText) return bodyQuestionText

  const candidateKeys = [
    normalizeValue(item?.internal_id),
    normalizeValue(item?.question_internal_id),
    normalizeValue(item?.question_id),
    normalizeValue(item?.seq_no),
    normalizeValue(item?.question_seq_no),
    normalizeValue(item?.id)
  ].filter(Boolean)

  for (const key of candidateKeys) {
    if (questionTitleFallbackMap.value[key]) {
      return questionTitleFallbackMap.value[key]
    }
  }

  return ''
}

const getResults = async () => {
  if (hasRequestedResults.value || isLoadingResults.value) {
    return
  }

  isLoadingResults.value = true
  console.log('[UserResults] getResults:start', {
    test_id: props.testInfo.id,
    test_name: props.testInfo.name,
    group_id: group_id.value,
    course_id: globalStore.currentCourse?.course?.id,
    has_group_id: !!group_id.value,
  })
  if (!group_id.value) {
    console.warn('[UserResults] getResults: group_id missing — request would return aggregate data!')
  }
  try {
    const response = await statistics.getUserStatistics(group_id.value, globalStore.currentCourse.course.id, props.testInfo.id);

    const data = response?.data?.data

    if (!data) {
      singleResult.value = []
      summary.value = 0
      testStatus.value = 0
      emit('not-started')
      return
    }

    if(Array.isArray(data.report)){
      const reportItems = data.report.filter((item) => item && typeof item === 'object')
      testStatus.value = 2
      const hintAnswersSet = new Set(
        reportItems
          .filter(item => item?.body?.isHint)
          .map(item => toAnswerKey(item?.body?.answers))
          .filter(Boolean)
      );

      await buildQuestionTitleFallbackMap()

      const testBody = data?.Test?.body ?? null
      const nextLiteratureParameters = testBody?.literatureParameters ?? null
      if(nextLiteratureParameters){
        literatureParameters.value = nextLiteratureParameters
      } else {
        literatureParameters.value = null
      }


      singleResult.value = Array.isArray(reportItems)
        ? reportItems
            .filter(item =>
              item?.body?.isRight !== undefined &&
              (!hintAnswersSet.has(toAnswerKey(item?.body?.answers)) || item?.body?.isHint)
            )
            .map(item => ({
              body: {
                ...(item.body || {}),
                question_text: resolveQuestionText(item),
                answers: item?.body?.answers,
                isRight: item?.body?.isHint
                  ? 'Подсказка'
                  : (item?.body?.isRight ? 'Верно' : 'Неверно'),
                answersFormatted: formatAnswers(item?.body?.answers)
              }
            }))
        : [];

    } else {
      testStatus.value = 0
      emit('not-started')
    }
    calculateAccuracy()
    hasRequestedResults.value = true
  } catch (error) {
    console.error('[UserResults] getResults:error', error)
    singleResult.value = []
    literatureParameters.value = null
    if (testStatus.value === false) {
      testStatus.value = 0
    }
  } finally {
    isLoadingResults.value = false
    emit('resolved')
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
    } else {
      testStatus.value = 0;
    }
  } catch (error) {

  }
}

const toggleShowTable = () => {
  if (!props.detailedStats) {
    return
  }
  if(!showTestTable.value && !hasRequestedResults.value){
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
      const incorrectAnswers = totalQuestions - correctAnswers;

      summary.value = ((correctAnswers / totalQuestions).toFixed(3) * 100).toFixed(1) + "%";
      correctAnswersCount.value = correctAnswers
      wrongAnswersCount.value = incorrectAnswers
      hasAggregateStats.value = true
      emit('update:summary', summary.value)

      singleResult.value.push({
        body: {
          answersFormatted: "Итог:",
          isRight: summary.value
        }
      });
    }
  } else {
    hasAggregateStats.value = false
    correctAnswersCount.value = null
    wrongAnswersCount.value = null
  }
};

const toAnswerKey = (answers) => {
  if (!Array.isArray(answers)) return ''
  return answers.map((answer) => normalizeValue(answer)).join('||')
}

const formatAnswers = (answers) => {
  if (Array.isArray(answers) && answers.length > 0) {
    return answers.map(answer => `- ${answer}`).join(`\n`);
  }
  return '-';
};

onMounted(() => {
  if (props.preloadPriority < 6) {
    getResults()
    return
  }

  deferredLoadTimer.value = setTimeout(() => {
    getResults()
  }, 1500)
})

onUnmounted(() => {
  if (deferredLoadTimer.value) {
    clearTimeout(deferredLoadTimer.value)
    deferredLoadTimer.value = null
  }
})
</script>

<style scoped lang="scss">
.user-results {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.user-results__row {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 18px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  cursor: pointer;
  text-align: left;
  transition: border-color var(--motion-fast);

  &:hover { border-color: var(--primary-light); }

  &--non-detailed {
    cursor: default;
    &:hover { border-color: var(--border); }
  }
}

.user-results__title {
  font-size: var(--fs-md);
  color: var(--text);
  font-weight: 500;
}

.user-results__info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.user-results__info-title {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: var(--fs-md);
  color: var(--text);
}

.user-results__info-answers {
  font-size: 13px;
  color: var(--mute);
}

.user-results__chevron {
  margin-left: auto;
  color: var(--mute);
  font-size: 13px;
}

.user-results__answer {
  white-space: pre-line;
}

.literature-wrapper {
  background-color: var(--surface);
  padding: 14px 18px;
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
}

.content-title {
  font-family: var(--font-display);
  font-size: var(--fs-md);
  font-weight: 600;
  color: var(--text);
  margin-bottom: 8px;
}

.content-list {
  padding-left: 20px;
  margin: 0;
}

.content-text {
  font-size: var(--fs-md);
  color: var(--text);
  line-height: 1.4;
  padding: 2px 0;
  word-wrap: break-word;
}

.content-text a {
  text-decoration: none;
  color: var(--primary);

  &:hover { text-decoration: underline; }
}
</style>
