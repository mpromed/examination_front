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
              :data="questionsData"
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
          div(v-for="user in usersData")
            .user-container(@click="toggleUserTable(user.index)")
              el-text(class="user_info user_index") {{ user.index + 1 }}
              el-text(class="user_info") {{ user.name }}
              el-text(class="user_info user_accuracy") {{ user.accuracy }}
              el-button(type="primary" :icon="ArrowUpBold" plain v-if="showUserTable[user.index] == true")
              el-button(type="primary" :icon="ArrowDownBold" plain v-if="showUserTable[user.index] == false")
            div(v-show="showUserTable[user.index] === true" class="content-block-transition")
              .subtitle {{ user.table }}
              //- el-table(
              //-   :data="user.table"
              //-   :default-sort="{ prop: 'index', order: 'ascending'}"
              //-   style="width: 100%; height: 100%"
              //-   border
              //-   class="table"
                
              //- )
              //-   el-table-column(prop="index" label="№" sortable width="65")
                //- el-table-column(prop="body.questionText" label="Содержание вопроса" sortable min-width="80")
                //- el-table-column(label="Ответ" sortable min-width="80")
                //-     template(#default="scope")
                //-       div(:style="{ whiteSpace: 'pre-line' }") {{ scope.row.body.answersFormatted }}
                //- el-table-column(prop="body.isRight" label="Результат" sortable min-width="30")

          //- el-table(
          //-     :data="usersData"
          //-     :default-sort="{ prop: 'index', order: 'ascending'}"
          //-     style="width: 30%; height: 100%"
          //-     border
          //-     class="table"
          //-     @row-click="handleRowClick"
          //-   )
            
          //-       el-table-column(prop="index" label="№" sortable width="65")
          //-       el-table-column(prop="name" label="Пользователь" sortable min-width="80")
          //-       el-table-column(prop="accuracy" label="% верных ответов" sortable min-width="80")
              
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router';
import { onMounted, ref } from 'vue';
import { Plus, Minus, Delete, Top, Bottom, ArrowUpBold, ArrowDownBold } from '@element-plus/icons-vue'
import statistics from '@/Services/statistics'

const route = useRoute();
const router = useRouter();
 
const testsIds = ref([0, 1])
const questionsData =ref([])
const usersData = ref([])
const userNumber = 1

const showTestTable =ref([false, false, false, false])

const showUserTable = ref()

const toggleTestTable = (index) => {
    showTestTable.value[index] = !showTestTable.value[index]
}
const toggleUserTable = (index) => {
    showUserTable.value[index] = !showUserTable.value[index]
}

const getTestQuestions = async () => {
    try {
      const response = await statistics.getTestQuestions(route.query.testId);

      questionsData.value = response.data.data.map(item => ({
        totalAnswers: item.total_quantity,
        correctAnswers: item.right_quantity,      
        title: item.name,         
        question: item.question_text,
        percentageCorrect: `${((item.right_quantity / item.total_quantity)*100).toFixed(1)}%`
      }));
    } catch(error){
      console.log(error);
    }
  }
  const getTestUsers = async () => {
  try {
    const response = await statistics.getTestUsers(route.query.testId);
    for (const item of response.data.data) {
      const userQuestions = await statistics.getUserTestQuestions(item.user_login, route.query.testId);
      console.log("item.user_login: " + item.user_login)
      console.log("route.query.testId: " + route.query.testId)
      item.table = userQuestions.data.data
    }
    usersData.value = response.data.data.map((item, index) => ({
      index: index,
      name: item.user_login,
      accuracy: `${((item.right_answers / (item.right_answers + item.wrong_answers))*100).toFixed(1)}%`,
      table: item.table 
    }));
    console.log(usersData.value)
  } catch(error){
    console.log(error);
  } finally {
    showUserTable.value = usersData.value.reduce((accumulator, index) => {
      accumulator[index] = false;
      return accumulator;
    }, {})
  }
}
  getTestUsers()
  getTestQuestions()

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
  // console.log(route.query);
});
</script>

<style scoped lang="scss">
.user-container{
  padding: 2vh;
  border: 1px solid #ebeef5;
  background: rgb(248, 248, 248);
  display: flex;
}
.user_info{
  font-family: 'Inter', sans-serif;
  font-weight: 700;
  color: #274470 !important;
  font-size: 16px !important;
  margin-left: 0.5vw;
  margin-top: 0.5vh;
  min-width: 10vw;
}
.user_accuracy{
  justify-self: start;
}
.user_index{
  min-width: 3vw;
}
</style>