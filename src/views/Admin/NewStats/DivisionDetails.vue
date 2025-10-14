<template lang="pug">

el-breadcrumb(:separator-icon="ArrowRight" class="breadcrumb")
        el-breadcrumb-item(:to="{ path: '/ReporterResults' }") Общие результаты
        el-breadcrumb-item() {{ divisionName }}

.section-title  Статистика подразделения {{ divisionName }}
.section-subtitle Чтобы посмотреть подробные отчеты по каждому курсу, кликните по названию курса в таблице или по кнопкам под диаграммами 
.division-details
        
    el-table(class="divisions-table" v-if="Data" :data="Data.courses" style="width: 100%" @row-click="openReportModal")
        el-table-column(label="Курс" prop="course_id" :label-class-name="'center-label'") 
            template(#default="{ row }")
                .table-value
                    | {{ getCourseName(row.course_id) }}

        el-table-column(label="Процент завершения" :label-class-name="'center-label'") 
            template(#default="{ row }")
                .table-value
                    | {{ getCompletionPercentage(row.course_id) }}%

        el-table-column(label="Процент успешных ответов" :label-class-name="'center-label'") 
            template(#default="{ row }")
                .table-value
                    | {{ getSuccessRate(row.course_id) }}

    Chart(type="bar" :data="chartData" :options="chartOptions" width="100" height="40" class="bar-chart")

    .under-chart-wrapper
        .report-group(v-for="course in Data.courses" :key="label")
            .report-title Посмотреть отчеты
            el-button(type="primary" class='report-btn' @click="goToCoursesResults(course)") По кейсам курса
            el-button(type="primary" class='report-btn' @click="goToUsersResults(course)") По пользователям

        

    el-dialog(v-model="dialogVisible" width="863"  :befor-close="handleClose")
        template(#header)
            .dialog-wrapper
                .section-title.dialog-title Выберите подробный отчет:
        template(#footer)
            
                .btns-wrapper
                    el-button(type="primary" class='dialog-btn course-btn' @click="goToCoursesResults") По кейсам курса
                    el-button(type="primary" class='dialog-btn user-btn' @click="goToUsersResults") По пользователям
                .discr-wrapper
                    .discr-text Можно понять, как каждый кейс проходят все пользователи
                    .discr-text Можно понять, как каждый пользователь проходит все кейсы

</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import statistics from '@/Services/statistics'
import Chart from 'primevue/chart'
import {useGlobalStore} from '@/stores/globalStore'
import {useLoginInfo} from '@/stores/logInfo'
import { InfoFilled } from '@element-plus/icons-vue'
import { ElMessageBox } from 'element-plus'

const dialogVisible = ref(false)
const router = useRouter()

const isPopconfirmVisible = ref(false)
const selectedRow = ref(null)
const globalStore = useGlobalStore()
const loginInfo = useLoginInfo()
const chosenCourse = ref(null)

const route = useRoute()

const Data = ref(
  loginInfo.isReporter === "group-reporter"
    ? globalStore.currentReportData.groups_report.find(div => div.group_id == route.params.division_id)
    : globalStore.currentReportData.divisions_report.find(div => div.division_id == route.params.division_id)
);

const divisionName = route.params.division_name
globalStore.currentDivisionName = route.params.division_name

const getCourseName = (courseId) => {
    return globalStore.currentReportData.courses.find(c => c.id === courseId)?.name
}

const getCompletionPercentage = (courseId) => {
    let course = Data.value.courses.find(c => c.course_id === courseId)
    if(loginInfo.isReporter === "group-reporter"){
        return ((course.completed_tests_users_quantity / (course.course_tests_quantity * Data.value.group_users_quantity)) * 100).toFixed(1)
    } else {
        return ((course.completed_tests_users_quantity / (course.course_tests_quantity * Data.value.division_users_quantity)) * 100).toFixed(1)
    }
    
}

const getSuccessRate = (courseId) => {
    let course = Data.value.courses.find(course => course.course_id === courseId)
    if (course.completed_tests_users_quantity === 0) return 0
    return ((course.right_answers / (course.right_answers + course.wrong_answers)) * 100).toFixed(1)
}

const chartData = computed(() => {
    const labels = []
    const completionData = []
    const successRateData = []

     // Заполняем метки для графика
     Data.value.courses.forEach(course => {
        let name = getCourseName(course.course_id)
        labels.push(name);
        completionData.push(0); // Инициализируем данные для процента завершения
        successRateData.push(0); // Инициализируем данные для процента успешных ответов
    });

        Data.value.courses.forEach((course, index) => {
            const completionPercentage = getCompletionPercentage(course.course_id);
            const successRate = getSuccessRate(course.course_id);
            
            // Суммируем данные по всем подразделениям для каждого курса
            completionData[index] += parseFloat(completionPercentage);
            successRateData[index] += parseFloat(successRate);
        });

    return {
        labels: labels,
        datasets: [
        {
            label: 'Процент завершения',
            backgroundColor: '#D8838E',
            borderColor: '#1988E5',
            data: completionData
        },
        {
            label: 'Процент успешных ответов',
            backgroundColor: '#7FA6D6',
            borderColor: '#799342',
            data: successRateData
        }
        ]
    }
})

const chartOptions = {
plugins: {
    datalabels: {
      display: true,
      color: 'white',  
      anchor: 'center', 
      align: 'center', 
      font: {
        weight: 'bold',
        size: 16,  
      },

      formatter: (value) => `${value}%` 
    }
  },
scales: {
    y: {
    beginAtZero: true,
    max: 100,
    ticks: {
        stepSize: 25
    }
    }
}
}

const goToCoursesResults = (course) => { 

    globalStore.getCourse(course.course_id, Data.division_id)

    if(course.course_id){
        chosenCourse.value = course
    }
        
    dialogVisible.value = false
    router.push({ name: 'DivisionCoursesDetails', params: { course_id: chosenCourse.value.course_id,  division_id: Data.division_id, division_name: divisionName } })
}
const goToUsersResults = (course) => { 
    if(course.course_id){
        chosenCourse.value = course
    }
    dialogVisible.value = false
    // globalStore.currentCourseName = chosenCourse.value.title
    router.push({ name: 'DivisionUsersDetails', params: { course_id: chosenCourse.value.course_id,  division_id: Data.division_id, division_name: divisionName } })
}

const openReportModal = (row) => {
    chosenCourse.value = row
    dialogVisible.value = true
}

onMounted(() => {

})
</script>

<style>
.breadcrumb{
    margin-left: 2%;
}
.section-subtitle{
    font-family: 'Inter', sans-serif;
    font-weight: 400;
    font-size: 16px;
    line-height: 19.36px;
    letter-spacing: 0%;
    color: #274470;
    justify-self: center;
    text-align: center;
    margin-top: 20px;
    width: auto;
    padding-bottom: 0;
}
.division-details {
    padding: 20px;
}
.division-statistics-table {
    margin-top: 20px;
}
.chart-wrapper {
    margin-top: 40px;
}
.bar-chart{
    margin-bottom: 5vh;
}
.dialog-wrapper {
    display: flex;
    justify-content: center;
    flex-direction: column;
}
.dialog-title{
    width: auto;
    margin-bottom: -30px;
}
.btns-wrapper{
    display: flex;
    justify-content: space-evenly;
}

.dialog-btn{
    margin-left: 0 !important;
    border: none !important;
    height: 62px !important;
    width: 367px !important;
    transition: background 0.3s ease;
    font-family: 'Inter', sans-serif;
    font-weight: 400;
    font-size: 20px !important;
    line-height: 24.2px !important;
    letter-spacing: 0%;
    text-align: center;
    color: white;

}

.course-btn {
    background: #409EFF !important;
}

.course-btn:hover {
    background: #3188D9 !important; /* Темнее при наведении */
}

.user-btn {
    background: #FF8940 !important;
}

.user-btn:hover {
    background: #E67830 !important; /* Темнее при наведении */
}

.discr-wrapper{
    margin-top: 15px;
    justify-content: space-evenly;
    display: flex;
}

.discr-text{
    text-align: center;
    width: 353px;
    font-family: 'Inter', sans-serif;
    font-weight: 300;
    font-size: 16px;
    line-height: 19.36px;
    letter-spacing: 0%;

}
.el-dialog {
  top:  calc(50% - 137px) !important;
  transform: translateY(-50%) !important;
}

.under-chart-wrapper{
    justify-self: center;
    display: flex;
    justify-content: space-around;
    width: 80%;
}

.report-title{
    color: #274470;
    font-family: 'Inter', sans-serif;
    font-weight: 600;
    font-size: 14px;
    line-height: 16.94px;
    letter-spacing: 0%;
    text-align: center;
    margin-bottom: 6%;
}

.report-btn {
    border-radius: 0 !important;
    border: 1px solid #274470 !important;
    color: #274470 !important;
    background-color: #fff !important;
    transition: all 0.3s ease-in-out;
}

.report-btn:hover {
    background-color: #274470 !important;
    color: #fff !important;
    box-shadow: 0 4px 8px rgba(39, 68, 112, 0.16);
    transform: translateY(-2px);
}

</style>