<template lang="pug">
  //- div {{props.testInfo}}
main
  div(class="test-table-header" :class="{ 'non-detailed': !props.detailedStats }" @click="toggleShowTable" v-loading="props.detailedStats ? testStatus === false : false")
      .table-title(v-show="props.detailedStats && !globalStore.isMobile && summary && testStatus != 0") {{ props.testInfo.name }} Пройден. Процент верных ответов = {{ summary }}
      .table-title(v-if="testStatus === 0") {{ props.testInfo.name }} Не начат
      .table-title(v-if="testStatus === 1") {{ props.testInfo.name }} Не завершен
      .table-title(v-if="!props.detailedStats && testStatus === 2 && hasAggregateStats") 
        | {{ props.testInfo.name }} Пройден. Верно: {{ correctAnswersCount }} ({{ summary }}) · Неверно: {{ wrongAnswersCount }}
      .table-title(v-if="!props.detailedStats && testStatus === 2 && !hasAggregateStats") {{ props.testInfo.name }} Пройден
      .table-info(v-show="props.detailedStats && globalStore.isMobile && summary && testStatus != 0")
        .test-title {{ props.testInfo.name }}
        .test-answers Верных ответов: {{ summary }}
      el-button(type="primary" :icon="Minus" plain v-if="props.detailedStats && showTestTable == true")
      el-button(type="primary" :icon="Plus" plain v-if="props.detailedStats && showTestTable == false")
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
  .literature-wrapper(v-if="showTestTable && props.detailedStats && literatureParameters")
    .content-title Ссылки на литературу:
    ol.content-list
      li.content-text(v-for="reference in literatureParameters.literatureReferences" :key="reference.id")
        a(:href="reference.url" target="_blank" rel="noopener noreferrer") {{ reference.text }}
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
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
  },
  preloadPriority: {
    type: Number,
    required: false,
    default: 9999
  },
  // Процент зачётной попытки и её счётчики считает страница результатов —
  // из сессий, тем же правилом, что и страница курса.
  summary: {
    required: false,
    default: null
  },
  summaryCounts: {
    type: Object,
    required: false,
    default: null
  }

})

const emit = defineEmits(['update-summary'])

const globalStore = useGlobalStore()
const summary = ref(false)
const singleResult = ref(false)
const showTestTable = ref(false)
const group_id = ref(props.group_id)
const testStatus = ref(false)
const correctAnswersCount = ref(null)
const wrongAnswersCount = ref(null)
const hasAggregateStats = ref(false)

const literatureParameters = ref(null)
const questionTitleFallbackMap = ref({})
const hasRequestedResults = ref(false)
const isLoadingResults = ref(false)
const deferredLoadTimer = ref(null)
// const testStatus = globalStore.currentCourse.statuses.test_status[props.testInfo.id]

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
    console.log('[UserResults] fallback-map:built', {
      testId: props.testInfo.id,
      questionsCount: questions.length,
      titlesCount: Object.keys(map).length,
      mapSample: Object.entries(map).slice(0, 10)
    })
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
    console.log('[UserResults] getResults:skip', {
      test_id: props.testInfo.id,
      hasRequested: hasRequestedResults.value,
      isLoading: isLoadingResults.value
    })
    return
  }

  isLoadingResults.value = true
  try {
    console.log('[UserResults] getResults:start', {
      group_id: group_id.value,
      course_id: globalStore?.currentCourse?.course?.id,
      test_id: props?.testInfo?.id,
      test_name: props?.testInfo?.name
    })
    const response = await statistics.getUserStatistics(group_id.value, globalStore.currentCourse.course.id, props.testInfo.id);
    console.log('[UserResults] getUserStatistics:response-meta', {
      status: response?.status,
      hasData: !!response?.data?.data
    })

    const data = response?.data?.data
    console.log('[UserResults] getUserStatistics:data-shape', {
      dataKeys: data ? Object.keys(data) : [],
      reportIsArray: Array.isArray(data?.report),
      reportLength: Array.isArray(data?.report) ? data.report.length : null,
      testKeys: data?.Test ? Object.keys(data.Test) : []
    })

    // Если данных нет, корректно завершаем без ошибок
    if (!data) {
      console.log('[UserResults] no-data:empty-state')
      singleResult.value = []
      summary.value = 0
      testStatus.value = 0
      return
    }

    // summary.value = true
    if(Array.isArray(data.report)){
      const reportItems = data.report.filter((item) => item && typeof item === 'object')
      console.log('[UserResults] report:sample-before-process', reportItems.slice(0, 5).map((item) => ({
        id: item?.id,
        internal_id: item?.internal_id,
        question_id: item?.question_id,
        question_internal_id: item?.question_internal_id,
        seq_no: item?.seq_no,
        question_seq_no: item?.question_seq_no,
        question_text: item?.question_text,
        body_questionText: item?.body?.questionText,
        body_keys: item?.body ? Object.keys(item.body) : []
      })))
      testStatus.value = 2
      const hintAnswersSet = new Set(
        reportItems
          .filter(item => item?.body?.isHint)
          .map(item => toAnswerKey(item?.body?.answers))
          .filter(Boolean)
      );
      console.log('[UserResults] hints:dedupe-set', {
        hintAnswersCount: hintAnswersSet.size,
        hintAnswersSample: Array.from(hintAnswersSet).slice(0, 10)
      })

      await buildQuestionTitleFallbackMap()

      const testBody = data?.Test?.body ?? null
      const nextLiteratureParameters = testBody?.literatureParameters ?? null
      if(nextLiteratureParameters){
        literatureParameters.value = nextLiteratureParameters
        console.log('[UserResults] literature:found', literatureParameters.value)
         // literatureParameters.value = {
        //           "literatureReferences": [
        //               {
        //                   "id": 1,
        //                   "url": "https://www.google.com/maps",
        //                   "text": "Пример литературы"
        //               },
        //               {
        //                   "id": 2,
        //                   "url": "https://www.google.com/maps",
        //                   "text": "Пример литературы text text text text text text text text text text"
        //               }
        //           ],
        //           "showLiteratureReferences": true
        //       }

        // console.log(response.data.data.Test.body)
      } else {
        literatureParameters.value = null
        console.log('[UserResults] literature:not-found', {
          hasTest: !!data?.Test,
          testBodyType: testBody === null ? 'null' : typeof testBody
        })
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

      console.log('[UserResults] singleResult:after-process', {
        rows: Array.isArray(singleResult.value) ? singleResult.value.length : null,
        sample: Array.isArray(singleResult.value)
          ? singleResult.value.slice(0, 10).map((item) => ({
              question_text: item?.body?.question_text,
              answers: item?.body?.answers,
              isRight: item?.body?.isRight
            }))
          : singleResult.value
      })

    } else {
      testStatus.value = 0
      console.log('[UserResults] report:not-array', data.report)
    }
    calculateAccuracy()
    hasRequestedResults.value = true
    // console.log(props.detailedStats)
    // console.log(testStatus)
    // console.log(showTestTable)
  } catch (error) {
    console.error('[UserResults] getResults:error', error)
    singleResult.value = []
    literatureParameters.value = null
    if (testStatus.value === false) {
      testStatus.value = 0
    }
  } finally {
    isLoadingResults.value = false
  }
}

// Эндпоинта user/report/answers не существует (404) — проценты приходят готовыми
// из CourseResults, где они считаются по сессиям (зачётная попытка — первая).
const applySummaryFromProps = () => {
  const percent = props.summary
  const counts = props.summaryCounts
  if (percent === null || percent === undefined || percent === '' || percent === 'Нет данных') return
  summary.value = String(percent).endsWith('%') ? String(percent) : `${percent}%`
  if (counts && (counts.right != null || counts.wrong != null)) {
    correctAnswersCount.value = counts.right ?? null
    wrongAnswersCount.value = counts.wrong ?? null
    hasAggregateStats.value = true
  }
}


const toggleShowTable = () => {
  if (!props.detailedStats) {
    return
  }
  if(!showTestTable.value && !hasRequestedResults.value){
    console.log('[UserResults] toggle:force-load-on-open', { test_id: props.testInfo.id })
    getResults()
  }
  showTestTable.value = !showTestTable.value
}

/**
 * Процент берём из зачётной сессии, а не из журнала ответов.
 *
 * В журнале строка на КАЖДУЮ попытку ответа: вопрос, отвеченный неверно дважды и
 * затем верно, давал две «Неверно» и одну «Верно», поэтому процент здесь
 * расходился с тем, что показывает страница курса. Счётчики сессии
 * (right_answers / wrong_answers) считают вопрос один раз — это и есть результат
 * прохождения. Зачётной считаем первую попытку: тем же правилом живёт курс.
 */
const applySummaryFromSession = (session) => {
  const right = Number(session?.right_answers) || 0
  const wrong = Number(session?.wrong_answers) || 0
  const total = right + wrong
  if (total === 0) {
    hasAggregateStats.value = false
    correctAnswersCount.value = null
    wrongAnswersCount.value = null
    return null
  }
  const percent = ((right / total) * 100).toFixed(1) + '%'
  summary.value = percent
  correctAnswersCount.value = right
  wrongAnswersCount.value = wrong
  hasAggregateStats.value = true
  return percent
}

const calculateAccuracy = () => {
  if (!Array.isArray(singleResult.value)) return
  // Журнал ответов оставляем как есть — это лог, а не статистика; в конец только
  // дописываем итог, посчитанный по сессии.
  if (summary.value) {
    singleResult.value.push({
      body: {
        answersFormatted: "Итог:",
        isRight: summary.value
      }
    });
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

watch(() => [props.summary, props.summaryCounts], applySummaryFromProps)

onMounted(() => {
  applySummaryFromProps()

  if (props.preloadPriority < 6) {
    console.log('[UserResults] preload:immediate', {
      test_id: props.testInfo.id,
      preloadPriority: props.preloadPriority
    })
    getResults()
    return
  }

  console.log('[UserResults] preload:deferred', {
    test_id: props.testInfo.id,
    preloadPriority: props.preloadPriority
  })
  deferredLoadTimer.value = setTimeout(() => {
    console.log('[UserResults] preload:deferred-run', { test_id: props.testInfo.id })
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
  color: #334155;
}

.literature-wrapper{
  background-color: #fff;
  padding-left: 15px;
  padding-bottom: 5px;
}

.content-title {
  font-family: 'Inter', sans-serif;
    font-size: 18px;
    font-weight: 400;
    margin-bottom: 4px;
    padding-top: 14px;
  }
  
  .content-list {
    padding-left: 20px;
  }
  
  .content-text {
    font-family: 'Inter', sans-serif;
    font-size: 18px;
    font-weight: 400;
    line-height: 22px;
    letter-spacing: 0em;
    text-align: left;
    padding-top: 2px;
    padding-bottom: 2px;
    word-wrap: break-word;
  }
  
  .content-text a {
    text-decoration: none;
    color: inherit;
  }
  
  .content-text a:hover {
    text-decoration: underline;
    cursor: pointer;
  }
</style>