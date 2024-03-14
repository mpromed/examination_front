<template lang="pug">
main 
    .section-title  Результаты
    .subtitle {{ testName }}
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
              template(v-slot:empty="")
                div Нет данных
              el-table-column(prop="index" label="№" sortable width="65")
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
              el-table(
                :data="user.table"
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
import { useRoute, useRouter } from 'vue-router';
import { onMounted, ref } from 'vue';
import { Plus, Minus, Delete, Top, Bottom, ArrowUpBold, ArrowDownBold } from '@element-plus/icons-vue'
import statistics from '@/Services/statistics'

const route = useRoute();
const router = useRouter();
 
const testName = route.query.testName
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

      questionsData.value = response.data.data.map((item, index) => ({
        index: index+1,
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
      const userQuestions = await statistics.getUserTestAnswers(item.user_login, route.query.testId);
      if(Array.isArray(userQuestions.data.data))
          item.table = sortTableData(userQuestions.data.data)
    }
    usersData.value = response.data.data.map((item, index) => ({
      index: index,
      name: item.user_login,
      accuracy: `${((item.right_answers / (item.right_answers + item.wrong_answers))*100).toFixed(1)}%`,
      table: item.table 
    }));
    showUserTable.value = usersData.value.map(() => {
      return false
    }, {})
  } catch(error){
    console.log(error);
  } 
}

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

  getTestUsers()
  getTestQuestions()

const testStats2 = [
  {
    'id': 0,
    'title': 'Сводка по вопросам теста'
  },
  {
    'id': 1,
    'title': 'Сводка по пользователям'
  }
]

const formatAnswers = (answers) => {
  if (answers.length > 0) {
    return answers.map(answer => `- ${answer}`).join(`\n`);
  } else {
    return '-';
  }
};

</script>

<style lang="scss">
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
.table{
  font-family: "Inter", sans-serif !important;
}
</style>