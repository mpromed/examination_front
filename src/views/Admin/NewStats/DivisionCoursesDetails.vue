<template lang="pug">
.content-wrapper(v-if="course")
    el-breadcrumb(:separator-icon="ArrowRight")
      el-breadcrumb-item(:to="{ path: '/ReporterResults' }") Общие результаты
      el-breadcrumb-item(:to="{ name: 'DivisionDetails', params: { division_id: route.params.division_id, division_name: route.params.division_name } }") {{route.params.division_name}}
      el-breadcrumb-item {{course.title}}
    .section-title Результаты курса "{{course.title}}"   
    .section-subtitle В этом отчете показан процент завершения кейсов пользователями подразделения (группы). <br> Чтобы посмотреть подробности по каждому кейсу, кликните по его названию
    RouterLink(:to="{ name: 'DivisionDetails', params: { division_id: route.params.division_id, division_name: route.params.division_name } }")
      el-button(class="back-btn" plain ) Назад к списку курсов
    div(v-for="item in course.modules" :key="item.id")
        div(class="module-links" v-if="item.name" @click="toggleModule(item.id)")
            .module-title {{ item.name }}
                el-button(type="success" :icon="ArrowUpBold" plain v-if="item.showResults == true" class="module-button")
                el-button(type="success" :icon="ArrowDownBold" plain v-if="!item.showResults" class="module-button")
            ModuleResults(:module_id="item.id" :course="course" :division_id="route.params.division_id" :isReporter="true" :group_id="globalStore.group_id" v-if="!item.showResults" @click.stop)

</template>

<script setup>
import ModuleResults from '@/components/ModuleResults.vue'
import { ArrowUpBold, ArrowDownBold } from '@element-plus/icons-vue'
import statistics from '@/Services/statistics'
import { useRoute, useRouter } from 'vue-router';
import {useGlobalStore} from '@/stores/globalStore'
import { ref } from 'vue'
import {useLoginInfo} from '@/stores/logInfo'

const route = useRoute();
const globalStore = useGlobalStore()
const loginInfo = useLoginInfo()
const course = ref(false)
const divisionStats = ref()

globalStore.currentDivisionId = route.params.division_id

const getDivisionsStats = async () => {
    try {
        let response = {}
        if(loginInfo.isReporter === "group-reporter"){
          response = await statistics.getGroupsStats(route.params.division_id, route.params.course_id);
          await globalStore.getCourse(route.params.course_id, route.params.division_id)
          globalStore.currentCourse.tests = response.data.data.Tests
          divisionStats.value = addTestNamesToModuleTests(globalStore.currentCourse)
        } else {
          // globalStore.getCourse(route.params.course_id, null, route.params.division_id)
          response = await statistics.getDivisionsStats(route.params.division_id, route.params.course_id);
          divisionStats.value = addTestNamesToModuleTests(response.data.data)
        }
        
        course.value = divisionStats.value.course
        globalStore.currentCourseName = course.value.title
        
    } catch(error){
        
    } finally {
        
    }
}
getDivisionsStats()

const addTestNamesToModuleTests = (courseData) => {
  // Проверяем, есть ли модули в courseData
  if (courseData.course.modules && Array.isArray(courseData.course.modules)) {
    courseData.course.modules.forEach(module => {
      // Проверяем, есть ли тесты в module.module_tests
      if (module.module_tests && Array.isArray(module.module_tests)) {
        module.module_tests.forEach(test => {
          // Находим соответствующий тест по test_id
          let correspondingTest = {}
          
          if(loginInfo.isReporter === "group-reporter"){
            correspondingTest = courseData.tests.find((corresponding) => test.test_id === corresponding.id);
          } else {
              correspondingTest = courseData.tests[test.test_id];
          }
          if (correspondingTest) {
            // Добавляем название теста к объекту test
            test.name = correspondingTest.name;
          }
        });
      }
    });
  }
  return courseData
};



const toggleModule = (moduleId) => {

    let module = course.value.modules.find(m => m.id === moduleId);
    if (module) {
        module.showResults = !module.showResults;
    }
}

// console.log(globalStore.currentReportData)
// getCourse(route.params.course_id, route.params.division_id)

</script>
<style scoped>
.titles-container{
    display: flex;
    justify-content: center;
    font-family: 'Inter', sans-serif;
    font-weight: 700;
    padding: 2vh;
    border: 1px solid #ebeef5;
    background: rgb(248, 248, 248);
}
.course-title :hover{
    background: rgb(230, 230, 230);
}
.back-btn{
    margin-top: 3%; 
    margin-bottom: 0;
}

.course-title {
    font-size: 24px !important;
    color: rgb(69, 69, 69);
    text-decoration: none;
}

</style>