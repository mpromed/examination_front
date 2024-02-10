<template lang="pug">
main 
    .section-title  Результаты
    .subtitle Тесты
    div(v-for="item in testLink")
        div(class="table-header" @click="toggleTestTable(item.id)")
            .table-title {{ item.title }} Верных ответов: {{ item.accuracy }}
            el-button(type="primary" :icon="Minus" plain v-if="showTestTable[item.id] == true")
            el-button(type="primary" :icon="Plus" plain v-if="showTestTable[item.id] == false")
        div(v-show="showTestTable[item.id] === true" class="content-block-transition")
            el-table(
              :data="medicalTestData"
              :default-sort="{ prop: 'index', order: 'ascending'}"
              style="width: 100%; height: 100%"
              border
              class="table"
            )

              el-table-column(prop="id" label="№" sortable width="65")
              el-table-column(prop="question" label="Вопрос" sortable min-width="80")
              el-table-column(label="Ответ" sortable min-width="80")
                template(#default="scope")
                    div(:style="{ whiteSpace: 'pre-line' }") {{ formatAnswers(scope.row.answers) }}
              el-table-column(prop="correctness" label="Верно/Неверно" sortable min-width="80")
</template>
<script setup>
import { Plus, Minus, Delete, Top, Bottom, ArrowUpBold, ArrowDownBold } from '@element-plus/icons-vue'
import { defineAsyncComponent, ref, watch, onMounted } from 'vue'
import { RouterLink, useRouter, useRoute } from 'vue-router'
import {useGlobalStore} from '@/stores/globalStore'
import statistics from '@/Services/statistics'

const route = useRoute();
const router = useRouter()
const testsIds = ref([0, 1, 2, 3])
const globalStore = useGlobalStore()
const userTests = ref()

const showTestTable = ref(testsIds.value.reduce((accumulator, testId) => {
    accumulator[testId] = false;
  return accumulator;
}, {})) 
const toggleTestTable = (index) => {
    showTestTable.value[index] = !showTestTable.value[index]
}

const getUserTests = async () => {
    try {
      const response = await statistics.getUserTests(route.query.login);
      usersData.value = response.data.data.map((item) => ({
        test_id: item.test_id,
        accuracy: `${((item.right_answers / (item.right_answers + item.wrong_answers))*100).toFixed(1)}%`
      }));
    } catch(error){
      console.log(error);
    }
  }


const medicalTestData = [
  {
    id: 1,
    question: "Что такое артериальное давление?",
    answers: ["Давление крови на стенки артерий", "Давление на стенки вен"],
    correctness: "верно",
  },
  {
    id: 2,
    question: "Что такое Инфаркт миокарда?",
    answers: ["Отмирание части сердечной мышцы из-за недостаточного кровоснабжения"],
    correctness: "верно",
  },
  {
    id: 3,
    question: "Какова роль эритроцитов в организме?",
    answers: ["Перенос кислорода из легких в ткани", "Удаление углекислого газа из тканей"],
    correctness: "верно",
  },
  {
    id: 4,
    question: "Что такое аспирант?",
    answers: ["Первый ответ", "Второй ответ"],
    correctness: "неверно",
  },
  // Добавьте дополнительные вопросы при необходимости
];

const testLink = [
    { id: 0, title: 'Тест 1', accuracy: '65%' },
    { id: 1, title: 'Тест 2', accuracy: '26%' },
    { id: 2, title: 'Тест 3', accuracy: '73%' },
    { id: 3, title: 'Тест 4', accuracy: '39%' }
]

const formatAnswers = (answers) => {
  if (answers.length > 0) {
    return answers.map(answer => `- ${answer}`).join(`\n`);
  } else {
    return '-';
  }
};
</script>