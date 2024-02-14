<template lang="pug">
main 
    .section-title  Результаты
    .subtitle Тесты
    div(v-for="item in userTests")
        div(class="table-header" @click="toggleTestTable(item.index)")
            .table-title {{ item.title }} Верных ответов: {{ item.accuracy }}
            el-button(type="primary" :icon="Minus" plain v-if="showTestTable[item.index] == true")
            el-button(type="primary" :icon="Plus" plain v-if="showTestTable[item.index] == false")
        div(v-show="showTestTable[item.index] === true" class="content-block-transition")
          div(class="subtitle") {{ item.table }}
            //- el-table(
            //-   :data="medicalTestData"
            //-   :default-sort="{ prop: 'index', order: 'ascending'}"
            //-   style="width: 100%; height: 100%"
            //-   border
            //-   class="table"
            //- )

            //-   el-table-column(prop="id" label="№" sortable width="65")
            //-   el-table-column(prop="question" label="Вопрос" sortable min-width="80")
            //-   el-table-column(label="Ответ" sortable min-width="80")
            //-     template(#default="scope")
            //-         div(:style="{ whiteSpace: 'pre-line' }") {{ formatAnswers(scope.row.answers) }}
            //-   el-table-column(prop="correctness" label="Верно/Неверно" sortable min-width="80")
</template>
<script setup>
import { Plus, Minus, Delete, Top, Bottom, ArrowUpBold, ArrowDownBold } from '@element-plus/icons-vue'
import { defineAsyncComponent, ref, watch, onMounted } from 'vue'
import { RouterLink, useRouter, useRoute } from 'vue-router'
import {useGlobalStore} from '@/stores/globalStore'
import statistics from '@/Services/statistics'

const route = useRoute();
const router = useRouter()
const testsIds = ref([168, 197, 198, 199])
const globalStore = useGlobalStore()
const userTests = ref()
const showTestTable =ref([false, false, false, false])

// const showTestTable = ref()
const toggleTestTable = (index) => {
  console.log(index)
    showTestTable.value[index] = !showTestTable.value[index]
}

const getUserTests = async () => {
    try {
      const response = await statistics.getUserTests(route.query.login);
      for (const item of response.data.data) {
        let userQuestions = await statistics.getUserTestQuestions(route.query.login, item.test_id);
        console.log("item.test_id: " + item.test_id)
        console.log("route.query.login: " + route.query.login)
        item.table = userQuestions.data.data
        console.log(userQuestions)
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
      console.log(userTests.value)
    } catch(error){
      console.log(error);
    }
  }
  globalStore.getScenarious()
  getUserTests()

const formatAnswers = (answers) => {
  if (answers.length > 0) {
    return answers.map(answer => `- ${answer}`).join(`\n`);
  } else {
    return '-';
  }
};
</script>