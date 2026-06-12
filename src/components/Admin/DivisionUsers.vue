<template lang="pug">
.content-wrapper
    div(class="content-block-transition" v-if="totalUsersData")
            div(v-for="(user, userIndex) in totalUsersData[0].users")
                RouterLink(class="user-header" :to="{ name: 'AdminUsersResults', params: {group_id: route.params.group_id, division_id: props.division_id}, query: { login: user.name, division_name: props.division_name }}")
                    el-text(class="user-title") {{ userIndex + 1 }}.&nbsp;&nbsp;{{ user.name }}
                    el-text(class="table-answers" v-if="user.accuracy") Средний % верных ответов: {{ user.accuracy }}
                    el-text(class="table-answers" v-if="!user.accuracy") Нет данных
</template>

<script setup>
import { defineAsyncComponent, ref, watch, onBeforeMount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import scenarious from '@/Services/scenarious'
import statistics from '@/Services/statistics'
import {useGlobalStore} from '@/stores/globalStore'
import { Plus, Minus, Delete, Top, Bottom, ArrowUpBold, ArrowDownBold } from '@element-plus/icons-vue'

const globalStore = useGlobalStore()
const route = useRoute()
const router = useRouter()
const groups = ref()
const groupCourses = ref(false)
const totalUsersData = ref(false)
const showUsers = ref(false)
// globalStore.currentCourse = null

const props = defineProps(['division_id', 'division_name'])

const toggleUsers = () => {
    showUsers.value = !showUsers.value
}

const getGroupUsersStats = async () => {
    try {
    const allCoursesStatsPromises = groupCourses.value.courses.map(course =>
        statistics.getGroupUsersStats(route.params.group_id, course.id, props.division_id)
    );


    const allCoursesStatsResponses = await Promise.all(allCoursesStatsPromises);
    const allUsersStats = {};
    allCoursesStatsResponses.forEach(response => {
        if (Array.isArray(response.data.data)) {
            response.data.data.forEach(userStats => {
            if (!allUsersStats[userStats.login]) {
                // console.log(globalStore.companyDivisions.find((item) => item.id == userStats.company_division_id).name)
                allUsersStats[userStats.login] = {
                    right_answers: 0,
                    wrong_answers: 0,
                    company_division_id: userStats.company_division_id
                };
            }
            allUsersStats[userStats.login].right_answers += userStats.right_answers;
            allUsersStats[userStats.login].wrong_answers += userStats.wrong_answers;
        });
        }
    });
    
    totalUsersData.value = Object.keys(allUsersStats).map((login, index) => {
        const stats = allUsersStats[login];
        // console.log(stats)
        const totalAnswers = stats.right_answers + stats.wrong_answers;
        const accuracy = totalAnswers > 0 ? ((stats.right_answers / totalAnswers) * 100).toFixed(1) : false;
        return {
        index: index + 1,
        name: login,
        accuracy: accuracy ? `${accuracy}%` : accuracy,
        company_division_id: stats.company_division_id
        };
    });
    
    const divisionStats = {}
    totalUsersData.value.forEach(user => {
        const divisionName = globalStore.companyDivisions.find(item => item.id == user.company_division_id).name;
        if (!divisionStats[divisionName]) {
        divisionStats[divisionName] = {
            name: divisionName, // Имя отдела
            users: [] // Список пользователей в отделе
        };
        }
        divisionStats[divisionName].users.push(user);
    });

    totalUsersData.value = Object.values(divisionStats); // Массив с отделами и их пользователями
    } catch (error) {
    console.error(error);
    }
}

const getGroupCourses = async () => {
    try {
      const response = await scenarious.getGroupCourses(route.params.group_id);
      groupCourses.value = response.data.data
      getGroupUsersStats()
    } catch(error){
      console.log(error);
    }
}


onBeforeMount(() => {
    getGroupCourses()
})
</script>

<style lang="scss" >
.subtitle{
    font-family: 'Inter', sans-serif;
    font-weight: 700;
    color: #334155;
    font-size: 20px;
    margin-left: 0.5vw;
    margin-top: 5vh;
}
.table-answers{
    font-family: 'Inter', sans-serif;
    font-weight: 700;
    color: #334155;
    font-size: 20px;
    margin-left: 0.7vw !important;
    margin-top: 0.5vh;
    
}
.table-header{
    display: flex;
    justify-content: space-between;
    margin-top: 4vh;
    padding: 2vh;
    border: 1px solid #E2E8F0;
    background: rgb(248, 248, 248);
}

.course-header{
    display: flex;
    justify-content: space-between;
    padding: 2vh;
    border: 1px solid #E2E8F0;
    background: rgb(248, 248, 248);
}
.course-header:hover{
    background: rgb(214, 214, 214);
}
.user-header{
    cursor: pointer;
    display: flex;
    justify-content: start;
    padding: 2vh;
    border: 1px solid #E2E8F0;
    background: rgb(248, 248, 248);
}
.user-header:hover{
    background: rgb(214, 214, 214);
}
.user-title{
    min-width: 11vw;
    font-family: 'Inter', sans-serif;
    font-weight: 700;
    color: #334155;
    font-size: 20px;
    margin-left: 0.5vw;
    margin-top: 0.5vh;
    
}

.test_title{
    font-family: 'Inter', sans-serif;
    font-weight: 700;
    color: #334155 !important;
    font-size: 16px !important;
    margin-left: 0.5vw;
    margin-top: 0.5vh;
}
</style>