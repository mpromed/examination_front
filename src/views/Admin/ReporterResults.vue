<template lang="pug">
.content-wrapper(v-if="!globalStore.isMobile")
    el-breadcrumb(:separator-icon="ArrowRight")
        el-breadcrumb-item Общие результаты
    .section-title  Выберите подразделение для просмотра статистики

    AdminDivisionsResults(:resultsData="divisionsStats")
    //- div(v-for="group in groups")
    //-     RouterLink(:to="{ name: 'AdminDivisions', params: { group_id: group.id }, query: { group_name: group.name }}" class="table-header")
    //-             el-text(class="table-title") {{ group.name }}
.total-wrapper(v-if="globalStore.isMobile")
    .total-info
        .total-results Общие результаты
        RouterLink(:to="'/MobileMenu'")
            el-button(type="plain" :icon="Back" plain)
    .total-warning Общие результаты доступны только на компьютере
</template>

<script setup>
import { defineAsyncComponent, ref, watch, onBeforeMount, onMounted } from 'vue'
import { RouterLink, useRouter, useRoute } from 'vue-router'
import AdminDivisionsResults from '@/Components/Admin/AdminDivisionsResults.vue'
import scenarious from '@/Services/scenarious'
import statistics from '@/Services/statistics'
import {useGlobalStore} from '@/stores/globalStore'
import {useLoginInfo} from '@/stores/logInfo'
import { Plus, Minus, Delete, Top, Bottom, ArrowUpBold, ArrowDownBold, Back } from '@element-plus/icons-vue'

const globalStore = useGlobalStore()
const loginInfo = useLoginInfo()
const router = useRouter()
const groups = ref()
const divisionsStats = ref()
const route = useRoute();

const getGroup = async () => {
    try {
        const response = await statistics.getGroup();
        groups.value = response.data.data
        if(groups.value.length == 1 && !globalStore.isMobile){
            const group = groups.value[0];
            // router.push({ name: 'AdminDivisions', params: { group_id: group.id }, query: { group_name: group.name } });
        }
    } catch(error){
        
    } finally {
        
    }
}

const getDivisionsStats = async () => {
    try {
        let response = {}
        if(loginInfo.isReporter === 'division-reporter'){
            response = await statistics.getDivisionsStats();
        }

        // const response = await statistics.getDivisionsStats();
        divisionsStats.value = response.data.data

        globalStore.currentReportData = transformReportObjects(divisionsStats.value)
        // console.log(globalStore.currentReportData)
        // if(groups.value.length == 1 && !globalStore.isMobile){
        //     const group = groups.value[0];
        //     router.push({ name: 'AdminDivisions', params: { group_id: group.id }, query: { group_name: group.name } });
        // }
    } catch(error){
        
    } finally {
        
    }
}

const transformReportObjects = (reportData) => {
  // Преобразуем courses в массив объектов
  const coursesArray = Object.values(reportData.courses);
  
  // Преобразуем divisions в массив объектов
  const divisionsArray = Object.values(reportData.divisions);
  
  // Преобразуем divisions_report в массив объектов
  const divisionsReportArray = reportData.divisions_report.map(division => ({
    division_id: division.division_id,
    division_users_quantity: division.division_users_quantity,
    courses: Object.values(division.courses) // Преобразуем курсы в массив объектов
  }));

  // Возвращаем новый объект с массивами
  return {
    ...reportData,
    courses: coursesArray,
    divisions: divisionsArray,
    divisions_report: divisionsReportArray
  };
};



onMounted(() => {
    getDivisionsStats()
    getGroup()
    // router.push({ name: 'DivisionTestDetails', params: { course_id: 15,  division_id: 6, test_id: 334 } })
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
.table-title{
    font-family: 'Inter', sans-serif;
    font-weight: 700;
    color: #334155;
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

.test_title{
    font-family: 'Inter', sans-serif;
    font-weight: 700;
    color: #334155 !important;
    font-size: 16px !important;
    margin-left: 0.5vw;
    margin-top: 0.5vh;
}
</style>