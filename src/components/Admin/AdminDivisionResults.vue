<template lang="pug">
    el-table(class="divisions-table" v-if="resultsData" :data="resultsData.divisions_report" style="width: 100%")
      el-table-column(label="Подразделение" prop="division_id" :label-class-name="'center-label'")
        template(#default="{ row }")
          | {{ getDivisionName(row) }}
  
      el-table-column(v-for="course in courseList" :label="course.name" :key="course.id" :label-class-name="'center-label'")
        el-table-column(label="Процент завершения" :label-class-name="'center-label'")
          template(#default="{ row }")
            | {{ getCompletionPercentage(row, course.id) }}%
  
        el-table-column(label="Процент успешных ответов" :label-class-name="'center-label'")
          template(#default="{ row }")
            | {{ getSuccessRate(row, course.id) }}%
  .chart-wrapper
    //- Chart(type="bar" :data="chartData1" :options="chartOptions" width="100" height="28" class="bar-chart")
    Chart(type="bar" :data="chartData2" :options="chartOptions" width="100" height="28" class="bar-chart")
</template>

<script setup>
import { defineProps, computed } from 'vue';
import Chart from 'primevue/chart'

const props = defineProps({
  resultsData: Object,
});


const chartData1 = {
    labels: ['Скорая помощь', 'Инфекционные заболевания (СПИД-центр)'],
    datasets: [
      {
        label: 'Процент завершения',
        backgroundColor: '#F2A5F5',
        borderColor: '#1988E5',
        data: [65, 88, 80, 81, 56, 95, 60, 65, 88, 80, 81, 56, 95, 60,]
      },
      {
        label: 'Процент успешных ответов',
        backgroundColor: '#DCCC65',
        borderColor: '#799342',
        data: [77, 66, 50, 69, 86, 97, 90, 77, 66, 50, 69, 86, 97, 90,]
      }
    ]
  };

  const chartData2 = {
    labels: ['Подразделение1', 'Подразделение2'],
    datasets: [
      {
        label: 'Процент завершения',
        backgroundColor: '#F2A5F5',
        borderColor: '#1988E5',
        data: [65, 88, 80, 81, 56, 95, 60, 65, 88, 80, 81, 56, 95, 60,]
      },
      {
        label: 'Процент успешных ответов',
        backgroundColor: '#DCCC65',
        borderColor: '#799342',
        data: [77, 66, 50, 69, 86, 97, 90, 77, 66, 50, 69, 86, 97, 90,]
      }
    ]
  };


// Получаем список курсов
const courseList = computed(() => Object.values(props.resultsData.courses));
const divisionsList = computed(() => Object.values(props.resultsData.divisions));
console.log(courseList)
const getDivisionName = (row) => {
    return divisionsList.value.find(m => m.id == row.division_id)?.name
}

// Функция для получения процента завершения
const getCompletionPercentage = (division, courseId) => {
    const course = division.courses.find(c => c.course_id === courseId);

    if (!course) return 0;

    return ((course.completed_tests_users_quantity / (course.course_tests_quantity * division.division_users_quantity)) * 100).toFixed(1);
};

// Функция для получения процента успешных ответов
const getSuccessRate = (division, courseId) => {
    const course = division.courses.find(c => c.course_id === courseId);
    if (!course || course.completed_tests_users_quantity === 0) return 0;

    return ((course.right_answers / (course.right_answers + course.wrong_answers)) * 100).toFixed(1);
};

</script>

<style>
.el-table {
    width: 100%;
    font: 16px sans-serif;
}
.divisions-table{
    margin-top: 2vh;
}
.center-label {
  text-align: center !important; 
}
.chart-wrapper {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  height: 30vh;
}
</style>