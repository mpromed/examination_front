<template lang="pug">
main
    div(class="table-header" @click="showUsers = !showUsers")
        .table-title {{ props.testInfo.name }}
        el-button(type="primary" :icon="Minus" plain v-if="showUsers == true")
        el-button(type="primary" :icon="Plus" plain v-if="showUsers == false")
    div( class="content-block-transition")

            //- div(class="warning_text" v-if="globalStore.testStatuses[props.scenarioId] == 0") Тест не начат
            //- div(class="warning_text" v-if="globalStore.testStatuses[props.scenarioId] == 1") Тест не пройден
    div(v-show="showUsers == true" class="content-block-transition")
        div(v-for="user in usersData")
            .user-container(v-if="user != undefined" @click="toggleUserTable(user.index)")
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
                    el-table-column(prop="body.index" label="№" sortable width="65")
                    el-table-column(prop="body.questionText" label="Содержание вопроса" sortable min-width="80")
                    el-table-column(label="Ответ" sortable min-width="80")
                        template(#default="scope")
                            div(:style="{ whiteSpace: 'pre-line' }") {{ scope.row.body.answersFormatted }}
                    el-table-column(prop="body.isRight" label="Результат" sortable min-width="30")
</template>

<script setup>
import { ref, onMounted } from 'vue'
import scenarious from '@/Services/scenarious'
import statistics from '@/Services/statistics'
import { useGlobalStore } from '@/stores/globalStore'
import { defineProps } from 'vue'
import { Plus, Minus, Delete, Top, Bottom, ArrowUpBold, ArrowDownBold } from '@element-plus/icons-vue'

const props = defineProps({
    group_id: {
        type: Number,
        required: true
    },
    testInfo: {
    type: Object,
    required: true
    },
    course_id: {
        type: Number,
        required: true
    }
})

// console.log(props.testInfo)
// console.log(props.group_id)

const globalStore = useGlobalStore()
const summary = ref(0)
const singleResult = ref(false)
const scenarioStatus = ref()
const singleCourse = ref(false)

const showUsers = ref(false)
const showUserTable = ref(false)

const groups = ref()
const usersData = ref([])
const userNumber = 1

const toggleUserTable = (index) => {
    showUserTable.value[index] = !showUserTable.value[index]
}

const getGroup = async () => {
    try {
      const response = await statistics.getGroup();
      groups.value = response.data.data
      getTestUsers()
    } catch(error){
      console.log(error);
    }
}

const getTestUsers = async () => {
  try {
    const response = await statistics.getTestUsers(props.group_id, props.course_id, props.testInfo.id);
    console.log(response)
    if(Array.isArray(response.data.data)){
        for (const item of response.data.data) {
        const userQuestions = await statistics.getUserTestAnswers(props.group_id, props.course_id, props.testInfo.id, item.user_login);
        console.log(userQuestions)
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
        showUsers.value = true
        console.log(usersData.value)
    }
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
          isRight: table.isRight ? 'Верно' : 'Неверно',
          questionText: table.question_text
        }
      };
    });
  
  return data;
}

const formatAnswers = (answers) => {
    if (answers && answers.length > 0) {
    return answers.map(answer => `- ${answer}`).join(`\n`);
    } else {
    return '-';
    }
};

onMounted(() => {
    getGroup()
    // getTestUsers()
})
</script>

<style scoped lang="scss">
.table-header{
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
    color: #274470;
}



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