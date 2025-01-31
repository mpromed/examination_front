<template lang="pug">
.content-wrapper(v-if="course")
    .section-title Результаты курса "{{course.title}}"   
    el-breadcrumb(:separator-icon="ArrowRight")
        el-breadcrumb-item(:to="{ path: '/ReporterResults' }") Общие результаты
        el-breadcrumb-item(:to="{ name: 'DivisionDetails', params: { division_id: route.params.division_id, division_name: route.params.division_name } }") {{route.params.division_name}}
        el-breadcrumb-item {{course.title}}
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

const route = useRoute();
const globalStore = useGlobalStore()
const course = ref(false)
const divisionStats = ref()

globalStore.currentDivisionId = route.params.division_id

const getDivisionsStats = async () => {
    try {
        const response = await statistics.getDivisionsStats(route.params.division_id, route.params.course_id);
        divisionStats.value = response.data.data
        course.value = divisionStats.value.course
        // divisionStats.value = transformTestsData(divisionStats.value)
        divisionStats.value = addTestNamesToModuleTests(divisionStats.value)
        globalStore.currentCourseName = course.value.title
        

        // globalStore.currentReportData = transformReportObjects(divisionsStats.value)
        // console.log(globalStore.currentReportData)
        // if(groups.value.length == 1 && !globalStore.isMobile){
        //     const group = groups.value[0];
        //     router.push({ name: 'AdminDivisions', params: { group_id: group.id }, query: { group_name: group.name } });
        // }
    } catch(error){
        console.log(error);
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
          const correspondingTest = courseData.tests[test.test_id];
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

const transformTestsData = (data) => {
  return data.report.tests.map(test => {
    const testDetails = data.tests[test.test_id];
    return {
      title: testDetails.name,
      test_id: test.test_id,
      completed_tests_users_quantity: test.completed_tests_users_quantity,
      sessions_quantity: test.sessions_quantity,
      right_answers: test.right_answers,
      wrong_answers: test.wrong_answers
    };
  });
}

const toggleModule = (moduleId) => {
  console.log("route.params: ")
console.log(route.params)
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

.course-title {
    font-size: 24px !important;
    color: rgb(69, 69, 69);
    text-decoration: none;
}

</style>