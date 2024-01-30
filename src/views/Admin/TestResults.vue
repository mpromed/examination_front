<template lang="pug">
main 
    .section-title  Результаты
    .subtitle Тесты
    div(v-for="item in testStats2")
        div(class="table-header" @click="toggleTestTable(item.id)")
            .table-title {{ item.title }}
            el-button(type="primary" :icon="Minus" plain v-if="showTestTable[item.id] == true")
            el-button(type="primary" :icon="Plus" plain v-if="showTestTable[item.id] == false")
        div(v-show="showTestTable[item.id] === true" class="content-block-transition" v-if="item.id === 0")
            el-table(
              :data="questionsTestData"
              :default-sort="{ prop: 'index', order: 'ascending'}"
              style="width: 100%; height: 100%"
              border
              class="table"
              @row-click="handleRowClick"
            )

              el-table-column(prop="id" label="№" sortable width="65")
              el-table-column(prop="question" label="Вопрос" sortable min-width="80")
              el-table-column(prop="totalAnswers" label="Общее кол-во ответов" sortable min-width="80")
              el-table-column(prop="correctAnswers" label="Кол-во верных ответов" sortable min-width="80")
              el-table-column(prop="percentageCorrect" label="% верных ответов" sortable min-width="80")

        div(v-show="showTestTable[item.id] === true" class="content-block-transition" v-if="item.id === 1")
          el-table(
              :data="users"
              :default-sort="{ prop: 'index', order: 'ascending'}"
              style="width: 30%; height: 100%"
              border
              class="table"
              @row-click="handleRowClick"
            )
            
                el-table-column(prop="index" label="№" sortable width="65")
                el-table-column(prop="name" label="Пользователь" sortable min-width="80")
                el-table-column(prop="accuracy" label="% верных ответов" sortable min-width="80")
              
</template>

<script setup>
import { useRoute } from 'vue-router';
import { onMounted, ref } from 'vue';
import { Plus, Minus, Delete, Top, Bottom, ArrowUpBold, ArrowDownBold } from '@element-plus/icons-vue'

const route = useRoute();
 
const testsIds = ref([0, 1])

const showTestTable = ref(testsIds.value.reduce((accumulator, testId) => {
    accumulator[testId] = false;
  return accumulator;
}, {})) 

const toggleTestTable = (index) => {
    showTestTable.value[index] = !showTestTable.value[index]
}

const users = [
    { index: 1, name: 'user 1', accuracy: '53%' },
    { index: 2, name: 'user 2', accuracy: '46%' },
    { index: 3, name: 'user 3', accuracy: '79%' },
    { index: 4, name: 'user 4', accuracy: '42%' }
]

const questionsTestData = [
  {
    id: 1,
    question: "Что такое артериальное давление?",
    totalAnswers: 2,
    correctAnswers: 1,
    percentageCorrect: 50,
  },
  {
    id: 2,
    question: "Что такое Инфаркт миокарда?",
    totalAnswers: 1,
    correctAnswers: 1,
    percentageCorrect: 100,
  },
  {
    id: 3,
    question: "Какова роль эритроцитов в организме?",
    totalAnswers: 2,
    correctAnswers: 1,
    percentageCorrect: 50,
  },
  {
    id: 4,
    question: "Что такое аспирант?",
    totalAnswers: 2,
    correctAnswers: 0,
    percentageCorrect: 0,
  },
  // Дополнительные объекты при необходимости
];

const testStats2 = [
  {
    'id': 0,
    'title': 'Сводка по вопросам'
  },
  {
    'id': 1,
    'title': 'Сводка по пользователям'
  }
]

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

const formatAnswers = (answers) => {
  if (answers.length > 0) {
    return answers.map(answer => `- ${answer}`).join(`\n`);
  } else {
    return '-';
  }
};

const handleRowClick = (row) => {
  // Перенаправление на другую страницу с использованием маршрутизатора
  router.push({ name: 'TableResults', query: { name: row.name, index: row.index } });
  console.log(row)
};


onMounted(() => {
  console.log(route.query);
});
</script>

<style scoped lang="scss">

</style>