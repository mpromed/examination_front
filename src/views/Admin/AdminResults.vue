<template lang="pug">
.content-wrapper
    .section-title  Результаты
    .subtitle Тесты
    div(v-for="item in testStats1")
        div(class="table-header" @click="toggleTestTable(item.id)")
            .table-title {{ item.title }}
            el-button(type="primary" :icon="Minus" plain v-if="showTestTable[item.id] == true")
            el-button(type="primary" :icon="Plus" plain v-if="showTestTable[item.id] == false")
        div(v-show="showTestTable[item.id] === true" class="content-block-transition" v-if="item.id === 0")
            div(v-for="course in globalStore.allCourses")
                AdminCourseResults(:course_id='course.id')
        div(v-show="showTestTable[item.id] === true" class="content-block-transition" v-if="item.id === 1")
            //- .links-container(v-for="user in users")
            //-     RouterLink(:to="{ name: 'TestResults', params: { userName: user.name }}" class="menu-links")
            el-table(
              :data="totalUsersData"
              :default-sort="{ prop: 'index', order: 'ascending'}"
              style="width: 30%; height: 100%"
              border
              class="table"
              @row-click="handleRowClick"
            )
            
                el-table-column(prop="index" label="№" sortable width="65")
                el-table-column(prop="name" label="Пользователь" sortable min-width="80")
                el-table-column(prop="accuracy" label="Средний % верных ответов" sortable min-width="80")
</template>

<script setup>
import AdminCourseResults from "@/components/admin/AdminCourseResults.vue";
import { defineAsyncComponent, ref, watch, onBeforeMount } from 'vue'
import ResultTable from "@/components/ResultTable.vue";
import { RouterLink, useRouter, useRoute } from 'vue-router'
import scenarious from '@/Services/scenarious'
import statistics from '@/Services/statistics'
import {useGlobalStore} from '@/stores/globalStore'
import { Plus, Minus, Delete, Top, Bottom, ArrowUpBold, ArrowDownBold } from '@element-plus/icons-vue'

const globalStore = useGlobalStore()
const router = useRouter()
const groups = ref()
const totalUsersData = ref()

const testsIds = ref([0, 1])
console.log(globalStore.allCourses)

const showTestTable = ref(testsIds.value.reduce((accumulator, testId) => {
    accumulator[testId] = true;
  return accumulator;
}, {})) 

const toggleTestTable = (index) => {
    showTestTable.value[index] = !showTestTable.value[index]
}

const handleRowClick = (row) => {
  // Перенаправление на другую страницу с использованием маршрутизатора
  router.push({ name: 'UsersResults', query: { login: row.name } });
};

const getGroupUsersStats = async () => {
    try {
      const response = await statistics.getGroupUsersStats(groups.value[0].id, globalStore.allCourses[0].id);
      console.log(response)
      totalUsersData.value = response.data.data.map((item, index) => ({
        index: index + 1,
        name: item.user_login,
        accuracy: `${((item.right_answers / (item.right_answers + item.wrong_answers))*100).toFixed(1)}%`
      }));
    } catch(error){
      console.log(error);
    }
}

const getGroup = async () => {
    try {
      const response = await statistics.getGroup();
      groups.value = response.data.data
      getGroupUsersStats()
    } catch(error){
      console.log(error);
    }
}


// const getCourses = async () => {
//     try {
//       const response = await statistics.getGroupUsersStats();
//       totalUsersData.value = response.data.data.map((item, index) => ({
//         index: index + 1,
//         name: item.user_login,
//         accuracy: `${((item.right_answers / (item.right_answers + item.wrong_answers))*100).toFixed(1)}%`
//       }));
//     } catch(error){
//       console.log(error);
//     }
// }

const testStats1 = [
    {
        "id": 0,
        "title": 'Статистика по тестам'
    },
    {
        "id": 1,
        "title": 'Статистика по пользователям'
    }
]

onBeforeMount(() => {
//   globalStore.getScenarious()
//   getGroupUsersStats()
    getGroup()
})
</script>

<style lang="scss" >
.subtitle{
    font-family: 'Inter', sans-serif;
    font-weight: 700;
    color: #274470;
    font-size: 20px;
    margin-left: 0.5vw;
    margin-top: 5vh;
}
.table-title{
    font-family: 'Inter', sans-serif;
    font-weight: 700;
    color: #274470;
    font-size: 20px;
    margin-left: 0.5vw;
    margin-top: 0.5vh;
    
}
.table-header{
    display: flex;
    justify-content: space-between;
    margin-top: 4vh;
    padding: 2vh;
    border: 1px solid #ebeef5;
    background: rgb(248, 248, 248);
}

.test_title{
    font-family: 'Inter', sans-serif;
    font-weight: 700;
    color: #274470 !important;
    font-size: 16px !important;
    margin-left: 0.5vw;
    margin-top: 0.5vh;
}
</style>