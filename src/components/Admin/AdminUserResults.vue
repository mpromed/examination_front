<template lang="pug">
.content-wrapper(v-if="!userResult")
    div(class="table-header")
        .table-title {{ props.testInfo.title }} Нет данных
.content-wrapper(v-if="userResult")
    div(class="table-header" @click="showTestTable = !showTestTable")
        .table-title(v-if="summary != false") {{ props.testInfo.title }} Верных ответов: {{ summary }}
        .table-title(v-if="summary == false") {{ props.testInfo.title }} Тест без статистики
        el-button(type="primary" :icon="Minus" plain v-if="showTestTable == true")
        el-button(type="primary" :icon="Plus" plain v-if="showTestTable == false")
    div(v-show="showTestTable" class="content-block-transition")
        el-table(
            :data="userResult.table"
            :default-sort="{ prop: 'index', order: 'ascending'}"
            style="width: 100%; height: 100%"
            border
            class="table"
            
            )
            el-table-column(prop="body.index" label="№" sortable width="65")
            el-table-column(prop="body.questionText" label="Содержание вопроса" sortable min-width="80")
            el-table-column(label="Ответ" sortable min-width="80")
                template(#default="scope")
                    div(:style="{ whiteSpace: 'pre-line' }") {{ scope.row.body.answersFormatted }}
            el-table-column(prop="body.isRight" label="Результат" sortable min-width="30")
</template>
<script setup>
import { Plus, Minus, Delete, Top, Bottom, ArrowUpBold, ArrowDownBold } from '@element-plus/icons-vue'
import { defineAsyncComponent, ref, watch, onMounted } from 'vue'
import { RouterLink, useRouter, useRoute } from 'vue-router'
import {useGlobalStore} from '@/stores/globalStore'
import statistics from '@/Services/statistics'
import scenarious from '@/Services/scenarious'
import { ElLoading } from 'element-plus'

const loading = ElLoading.service({
    lock: true,
    text: 'Загрузка',
    background: 'rgba(0, 0, 0, 0.8)',
  })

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
    }
})

const singleCourse = ref(false)
const globalStore = useGlobalStore()
const userResult = ref(false)
const showTestTable = ref(false)
const summary = ref(false)
const testTitles = ref(false)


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
      const response = await statistics.getUserTest(props.group_id, props.course_id, props.testInfo.id, props.login);
      if(Array.isArray(response.data.data)){
          let userQuestions = await statistics.getUserTestAnswers(props.group_id, props.course_id, props.testInfo.id, props.login);
          response.data.data[0].table = sortTableData(userQuestions.data.data)
          
          userResult.value = response.data.data.map((item, index) => ({
              index: index,
              test_id: item.test_id,
              accuracy: `${((item.right_answers / (item.right_answers + item.wrong_answers))*100).toFixed(1)}%`,
              table: item.table 
          }));

          userResult.value = userResult.value[0]
          calculateAccuracy()

      }
      setTimeout(() => {
      loading.close()
    }, 500)
          
  } catch(error){
      console.log(error);
  }
}
    getUserTest()
const sortTableData = (data) => {
  // Сначала находим все ответы для подсказок
  const hintAnswersSet = new Set(
    data.filter(item => item.body && item.body.isHint)
        .map(item => item.body.answers.toString())
  );
  
  // Фильтруем данные, удаляя те, что имеют ответы совпадающие с подсказками, но не являются подсказками
  data = data.filter(item => item.body && item.body.answers && 
    (!hintAnswersSet.has(item.body.answers.toString()) || item.body.isHint))
    .map((item, index) => ({
      body: {
        index: index + 1,
        answers: item.body.answers,
        answersFormatted: formatAnswers(item.body.answers),
        isRight: item.body.isHint ? 'Подсказка' : (item.body.isRight ? 'Верно' : 'Неверно'),
        questionText: item.question_text
      }
    }));
  
  return data;
};
const calculateAccuracy = () => {
  const countedQuestions = userResult.value.table.filter(result => result.body.isRight !== "Подсказка")
 
 if (countedQuestions.length > 0) {
   const correctAnswers = countedQuestions.filter(result => result.body.isRight === "Верно").length;
   const totalQuestions = countedQuestions.length;

   summary.value = ((correctAnswers / totalQuestions).toFixed(4) * 100) + "%";

   userResult.value.table.push({
     body: {
       answersFormatted: "Итог:",
       isRight: summary.value
     }
   });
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
<style scoped>
.content-wrapper {
    width: 73vw;
}
</style>