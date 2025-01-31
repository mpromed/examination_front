<template lang="pug">
.section-title  Статистика подразделения {{ divisionName }}

.division-details
    el-breadcrumb(:separator-icon="ArrowRight")
        el-breadcrumb-item(:to="{ path: '/ReporterResults' }") Общие результаты
        el-breadcrumb-item() {{ divisionName }}
        
    el-table(class="divisions-table" v-if="divisionData" :data="divisionData.courses" style="width: 100%" @row-click="openReportModal")
        el-table-column(label="Курс" prop="course_id" :label-class-name="'center-label'") 
            template(#default="{ row }")
                | {{ getCourseName(row.course_id) }}

        el-table-column(label="Процент завершения" :label-class-name="'center-label'") 
            template(#default="{ row }")
                | {{ getCompletionPercentage(row.course_id) }}%

        el-table-column(label="Процент успешных ответов" :label-class-name="'center-label'") 
            template(#default="{ row }")
                | {{ getSuccessRate(row.course_id) }}

    Chart(type="bar" :data="chartData" :options="chartOptions" width="100" height="40" class="bar-chart")

    el-button(plain @click="dialogVisible = true") Click to open the Dialog

    el-dialog(v-model="dialogVisible" title="Выберите отчет" width="540" :before-close="handleClose")
        template(#footer)
            .dialog-footer
            el-button(type="primary" @click="goToCoursesResults") Детальный отчет по курсу
            el-button(type="primary" @click="goToUsersResults") Детальный отчет по пользователям

</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import statistics from '@/Services/statistics'
import Chart from 'primevue/chart'
import {useGlobalStore} from '@/stores/globalStore'
import { InfoFilled } from '@element-plus/icons-vue'
import { ElMessageBox } from 'element-plus'

const dialogVisible = ref(false)
const router = useRouter()

const isPopconfirmVisible = ref(false)
const selectedRow = ref(null)
const globalStore = useGlobalStore()
const chosenCourse = ref(null)

const route = useRoute()
const divisionData = ref(globalStore.currentReportData.divisions_report.find(div => div.division_id == route.params.division_id))

const divisionName = route.params.division_name

const getCourseName = (courseId) => {
    return globalStore.currentReportData.courses.find(c => c.id === courseId)?.name
}

const getCompletionPercentage = (courseId) => {
    let course = divisionData.value.courses.find(c => c.course_id === courseId)
    return ((course.completed_tests_users_quantity / (course.course_tests_quantity * divisionData.value.division_users_quantity)) * 100).toFixed(1)
}

const getSuccessRate = (courseId) => {
    let course = divisionData.value.courses.find(course => course.course_id === courseId)
    if (course.completed_tests_users_quantity === 0) return 0
    return ((course.right_answers / (course.right_answers + course.wrong_answers)) * 100).toFixed(1)
}

const chartData = computed(() => {
    const labels = []
    const completionData = []
    const successRateData = []

     // Заполняем метки для графика
     divisionData.value.courses.forEach(course => {
        let name = getCourseName(course.course_id)
        labels.push(name);
        completionData.push(0); // Инициализируем данные для процента завершения
        successRateData.push(0); // Инициализируем данные для процента успешных ответов
    });

        divisionData.value.courses.forEach((course, index) => {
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

const goToCoursesResults = () => { 
    dialogVisible.value = false
    router.push({ name: 'DivisionCoursesDetails', params: { course_id: chosenCourse.value.course_id,  division_id: divisionData.division_id, division_name: divisionName } })
}
const goToUsersResults = () => { 
    dialogVisible.value = false
    router.push({ name: 'DivisionUsersDetails', params: { course_id: chosenCourse.value.course_id,  division_id: divisionData.division_id, division_name: divisionName } })
}

const openReportModal = (row) => {
    chosenCourse.value = row
    dialogVisible.value = true
}

onMounted(() => {

})
</script>

<style>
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
</style>