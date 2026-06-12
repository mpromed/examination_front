<template lang="pug">
    el-table(class="divisions-table" v-if="resultsData" :data="resultsData.divisions_report" style="width: 100%" @row-click="goToDivisionResults")
      el-table-column(label="Подразделение" prop="division_id" :label-class-name="'center-label'")
        template(#default="{ row }")
          .table-value
            | {{ getDivisionName(row) }}
  
      el-table-column(v-for="course in courseList" :label="course.name" :key="course.id" :label-class-name="'center-label'")
        el-table-column(label="Процент завершения" :label-class-name="'center-label'")
          template(#default="{ row }")
            .table-value
              | {{ getCompletionPercentage(row, course.id) }}%
  
        el-table-column(label="Процент успешных ответов" :label-class-name="'center-label'")
          template(#default="{ row }")
            .table-value
              | {{ getSuccessRate(row, course.id) }}%
  .chart-wrapper
    //- Chart(type="bar" :data="chartData1" :options="chartOptions" width="100" height="28" class="bar-chart")
    Chart(type="bar" :data="chartData" :options="chartOptions" width="80" height="40" class="bar-chart")

</template>

<script setup>
import { defineProps, computed } from 'vue';
import Chart from 'primevue/chart';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { Chart as ChartJS, registerables } from 'chart.js';

// Регистрируем все модули Chart.js и сам плагин
ChartJS.register(...registerables, ChartDataLabels);


import { useRouter } from 'vue-router'
import {useGlobalStore} from '@/stores/globalStore'

const globalStore = useGlobalStore()

const props = defineProps({
  resultsData: Object,
});
const router = useRouter()


const chartData = computed(() => {
  const labels = [];
  const completionData = [];
  const successRateData = [];

  // Проверяем, есть ли данные для графика
  if (props.resultsData && props.resultsData.courses && props.resultsData.divisions_report) {
    globalStore.divisionsReport = props.resultsData.divisions_report
    // console.log(props.resultsData.divisions_report)
    // Получаем список курсов
    const courses = Object.values(props.resultsData.courses);
    
    // Заполняем метки для графика
    courses.forEach(course => {
      labels.push(course.name);
      completionData.push(0); // Инициализируем данные для процента завершения
      successRateData.push(0); // Инициализируем данные для процента успешных ответов
    });

    // Обрабатываем каждое подразделение
    const divisionCount = props.resultsData.divisions_report.length; // Количество подразделений
    props.resultsData.divisions_report.forEach(division => {
      courses.forEach((course, index) => {
        const completionPercentage = getCompletionPercentage(division, course.id);
        const successRate = getSuccessRate(division, course.id);
        
        // Суммируем данные по всем подразделениям для каждого курса
        completionData[index] += parseFloat(completionPercentage);
        successRateData[index] += parseFloat(successRate);
      });
    });

    // Делим на количество подразделений для получения среднего значения
    completionData.forEach((value, index) => {
      completionData[index] = (value / divisionCount).toFixed(1); // Средний процент завершения
    });

    successRateData.forEach((value, index) => {
      successRateData[index] = (value / divisionCount).toFixed(1); // Средний процент успешных ответов
    });
  }

  return {
    labels: labels,
    datasets: [
      {
        label: 'Средний процент завершения',
        backgroundColor: '#D8838E',
        borderColor: '#1988E5',
        data: completionData
      },
      {
        label: 'Средний процент успешных ответов',
        backgroundColor: '#7FA6D6',
        borderColor: '#799342',
        data: successRateData
      }
    ]
  };
});

const chartOptions = {
  plugins: {
    datalabels: {
      display: true,  // Обязательно включаем отображение
      color: 'white',  // Цвет текста
      anchor: 'center',   // Привязываем текст к верхнему краю (можно "center")
      align: 'center', // Центрируем текст по вертикали внутри бара
      font: {
        weight: 'bold',
        size: 16,  // Размер шрифта
      },

      formatter: (value) => `${value}%` // Форматируем текст с %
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
};




// Получаем список курсов
const courseList = computed(() => Object.values(props.resultsData.courses));
const divisionsList = computed(() => Object.values(props.resultsData.divisions));

const goToDivisionResults = (division) => {
  globalStore.currentDivisionCourses = courseList.value
  let name = divisionsList.value.find(m => m.id == division.division_id)?.name
  globalStore.currentDivisionName = name
  globalStore.currentDivisionId = division.division_id
    router.push({ name: 'DivisionDetails', params: { division_id: division.division_id, division_name: name } })
}

// const goToDivisionResults = (row) => {
//   console.log(row)
// }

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
    margin-top: 4%;
    margin-bottom: 4.5%;
}
.table-value{
  justify-content: center !important;
  text-align: center !important;
}
.bar-chart{
  margin-right: auto;
  margin-left: auto;
  width: 80%;
}
.center-label {
  text-align: center !important; 
}
.chart-wrapper {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  height: 30vh;
  margin-left: auto;
  margin-right: auto;
}
.nav-buttons{
  margin-left: auto;
  margin-right: auto;
  padding-left: 30px;
  margin-top: 4vh;
  margin-bottom: 6vh;
  width: 580px;
  display: flex;
  justify-content: space-between;
}
.nav-btn{
  width: 260px;
}
.el-table__row{
  cursor: pointer;
}
/* .clickable-division{
  padding: 0;
  margin: 0;
  height: 1.8rem;
  cursor: pointer;
}
.clickable-division :hover{
  color: aqua !important;
  background-color: black;
} */
</style>