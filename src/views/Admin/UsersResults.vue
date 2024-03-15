<template lang="pug">
main 
    .section-title  Результаты
    .subtitle Тесты &nbsp; {{ userName }}
    div(v-for="item in userTests")
        div(class="table-header" @click="toggleTestTable(item.index)")
            .table-title {{ item.title }} Верных ответов: {{ item.accuracy }}
            el-button(type="primary" :icon="Minus" plain v-if="showTestTable[item.index] == true")
            el-button(type="primary" :icon="Plus" plain v-if="showTestTable[item.index] == false")
        div(v-show="showTestTable[item.index] === true" class="content-block-transition")
          el-table(
                :data="item.table"
                :default-sort="{ prop: 'index', order: 'ascending'}"
                style="width: 100%; height: 100%"
                border
                class="table"
                
              )
                template(v-slot:empty="")
                  div Нет данных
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

const route = useRoute();
const router = useRouter()

const userName = route.query.login
const testsIds = ref([168, 197, 198, 199])
const globalStore = useGlobalStore()
const userTests = ref()
const showTestTable =ref([false, false, false, false])

// const showTestTable = ref()
const toggleTestTable = (index) => {
    showTestTable.value[index] = !showTestTable.value[index]
}

const getUserTests = async () => {
    try {
      const response = await statistics.getUserTests(route.query.login);
      for (const item of response.data.data) {
        let userQuestions = await statistics.getUserTestAnswers(route.query.login, item.test_id);

        if(Array.isArray(userQuestions.data.data))
          item.table = sortTableData(userQuestions.data.data)
      }
      userTests.value = response.data.data.map((item, index) => ({
        index: index,
        test_id: item.test_id,
        accuracy: `${((item.right_answers / (item.right_answers + item.wrong_answers))*100).toFixed(1)}%`,
        table: item.table 
      }));
      userTests.value = userTests.value.filter(obj2 => {
        const correspondingObj = globalStore.testTitles.find(obj1 => obj1.id === obj2.test_id);
        if (correspondingObj) {
          obj2.title = correspondingObj.title;
          return true;
        }
        return false;
      });
    } catch(error){
      console.log(error);
    }
  }
  globalStore.getScenarious()
  getUserTests()
  const sortTableData = (data) => {
  data = data
    .filter(table => table.body && table.body.answers) // Фильтруем только объекты с ответами
    .map((table, index) => {
      return {
        body: {
          index: index+1,
          answers: table.body.answers,
          answersFormatted: formatAnswers(table.body.answers),
          // isRight: table.isRight !== null ? (table.isRight ? 'Верно' : 'Неверно') : 'Не указано',
          isRight: table.is_right ? 'Верно' : 'Неверно',
          questionText: table.question_text
        }
      };
    });
  return data;
}
const formatAnswers = (answers) => {
  if (answers.length > 0) {
    return answers.map(answer => `- ${answer}`).join(`\n`);
  } else {
    return '-';
  }
};
</script>