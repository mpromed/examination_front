<template lang="pug">
.content-wrapper
    .section-title  Результаты
      //- .subtitle Тесты
      el-breadcrumb(:separator-icon="ArrowRight")
        el-breadcrumb-item(:to="{ path: '/ReporterResults' }") Общие результаты
        el-breadcrumb-item {{ route.query.group_name }}
    div(v-for="item in testStats1")
        div(class="table-header" @click="toggleTestTable(item.id)")
            .table-title {{ item.title }}
            el-button(type="primary" :icon="Minus" plain v-if="showTestTable[item.id] == true")
            el-button(type="primary" :icon="Plus" plain v-if="showTestTable[item.id] == false")

        div(v-show="showTestTable[item.id] === true" class="content-block-transition" v-if="item.id === 0")
          div(v-for="course in groupCourses.courses" v-if="groupCourses")
              RouterLink(class="course-header" :to="{ name: 'AdminCourseResults', params: { group_id: route.params.group_id, course_id: course.id }, query: { group_name: route.query.group_name }}")
                el-text(class="table-title") {{ course.title }}

        div(v-show="showTestTable[item.id] === true" class="content-block-transition" v-if="item.id === 1")
          div(v-for="division in globalStore.companyDivisions")
            .division-header(@click="toggleDivisionTable(division.id)")
              .division-name() Подразделение {{ division.name }}:
              el-button(type="primary" :icon="Minus" plain v-if="showDivisionTable[division.id] == true")
              el-button(type="primary" :icon="Plus" plain v-if="showDivisionTable[division.id] == false")
            DivisionUsers(:division_name="division.name" :division_id="division.id" v-if="showDivisionTable[division.id] == true")

</template>

<script setup>
import { defineAsyncComponent, ref, watch, onBeforeMount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import scenarious from '@/Services/scenarious'
import DivisionUsers from '@/components/Admin/DivisionUsers.vue'
import statistics from '@/Services/statistics'
import {useGlobalStore} from '@/stores/globalStore'
import { Plus, Minus, Delete, Top, Bottom, ArrowUpBold, ArrowDownBold } from '@element-plus/icons-vue'

const globalStore = useGlobalStore()
const route = useRoute()
const router = useRouter()
const groups = ref()
const groupCourses = ref(false)
const totalUsersData = ref()

const testsIds = ref([0, 1])

const showDivisionTable = ref(globalStore.companyDivisions.map((item) => {return item.id})
.reduce((accumulator, id) => {
    accumulator[id] = false;
  return accumulator;
}, {})) 
const showTestTable = ref(testsIds.value.reduce((accumulator, testId) => {
    accumulator[testId] = true;
  return accumulator;
}, {})) 

const toggleTestTable = (index) => {
    showTestTable.value[index] = !showTestTable.value[index]
}
const toggleDivisionTable = (index) => {
  showDivisionTable.value[index] = !showDivisionTable.value[index]
}

// const getGroupUsersStats = async () => {
//   try {
//     const allCoursesStatsPromises = groupCourses.value.courses.map(course =>
//       statistics.getGroupUsersStats(route.params.group_id, course.id)
//     );
//     const allCoursesStatsResponses = await Promise.all(allCoursesStatsPromises);
//     const allUsersStats = {};
//     allCoursesStatsResponses.forEach(response => {

//       if (Array.isArray(response.data.data)) {
//         response.data.data.forEach(userStats => {
//           if (!allUsersStats[userStats.user_login]) {
//             // console.log(globalStore.companyDivisions.find((item) => item.id == userStats.company_division_id).name)
//             allUsersStats[userStats.user_login] = {
//               right_answers: 0,
//               wrong_answers: 0,
//               company_division_id: userStats.company_division_id
//             };
//           }
//           allUsersStats[userStats.user_login].right_answers += userStats.right_answers;
//           allUsersStats[userStats.user_login].wrong_answers += userStats.wrong_answers;
//         });
//       }
//     });

//     totalUsersData.value = Object.keys(allUsersStats).map((login, index) => {
//       const stats = allUsersStats[login];
//       // console.log(stats)
//       const totalAnswers = stats.right_answers + stats.wrong_answers;
//       const accuracy = totalAnswers > 0 ? ((stats.right_answers / totalAnswers) * 100).toFixed(1) : '0.0';
//       return {
//         index: index + 1,
//         name: login,
//         accuracy: `${accuracy}%`,
//         company_division_id: stats.company_division_id
//       };
//     });
  
//     const divisionStats = {}
//     totalUsersData.value.forEach(user => {
//       const divisionName = globalStore.companyDivisions.find(item => item.id == user.company_division_id).name;
//       if (!divisionStats[divisionName]) {
//         divisionStats[divisionName] = {
//           name: divisionName, // Имя отдела
//           users: [] // Список пользователей в отделе
//         };
//       }
//       divisionStats[divisionName].users.push(user);
//     });

//     totalUsersData.value = Object.values(divisionStats); // Массив с отделами и их пользователями
//     // console.log(totalUsersData.value)
//   } catch (error) {
//     console.error(error);
//   }
// }

// getGroupUsersStats();

const getGroupCourses = async () => {
    try {
      const response = await scenarious.getGroupCourses(route.params.group_id);
      groupCourses.value = response.data.data
    } catch(error){
      console.log(error);
    }
}

const testStats1 = [
    {
        "id": 0,
        "title": 'Статистика по курсам'
    },
    {
        "id": 1,
        "title": 'Статистика по пользователям'
    }
]

onBeforeMount(() => {
  getGroupCourses()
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

.course-header{
    display: flex;
    justify-content: space-between;
    padding: 2vh;
    border: 1px solid #ebeef5;
    background: rgb(248, 248, 248);
}
.course-header:hover{
    background: rgb(214, 214, 214);
}
.division-name{
  display: flex;
  justify-content: start;
  font-family: 'Inter', sans-serif;
  font-weight: 700;
  color: #4a7fce;
}
.division-header{
  padding: 2vh;
  border: 1px solid #ebeef5;
  background: rgb(248, 248, 248);
  display: flex;
  justify-content: space-between;
}
.user-header{
    cursor: pointer;
    display: flex;
    justify-content: start;
    padding: 2vh;
    border: 1px solid #ebeef5;
    background: rgb(248, 248, 248);
}
.user-header:hover{
    background: rgb(214, 214, 214);
}
.user-title{
    min-width: 11vw;
    font-family: 'Inter', sans-serif;
    font-weight: 700;
    color: #274470;
    font-size: 20px;
    margin-left: 0.5vw;
    margin-top: 0.5vh;
    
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