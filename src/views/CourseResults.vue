<template lang="pug">
.results-wrapper
    .desktop-results(v-if="!globalStore.isMobile")
        .section-title Результаты курса "{{ globalStore.currentCourse.course.name }}"
        el-breadcrumb(:separator-icon="ArrowRight")
            el-breadcrumb-item(:to="{ path: '/Results' }") Результаты
            el-breadcrumb-item {{ globalStore.currentCourse.course.name }}
    .mobile-results(v-if="globalStore.isMobile")
        .results-info
            .my-results Мои результаты
            .course Курс
            .course-title {{ globalStore.currentCourse.course.name }}
        RouterLink(:to="'/UserResultsPage'" class="back-btn")
            el-button(type="plain" :icon="Back" plain)
    div(v-for="item in globalStore.currentCourse.course.modules" :key="item.id")
        div(class="module-links" v-if="item.name" @click="toggleModule(item.id)")
            .module-results-header
                .module-title {{ item.name }} Верных ответов: {{ item.summary !== null ? item.summary : ''}}
                    el-button(type="success" :icon="ArrowUpBold" plain v-if="item.showResults == true" class="module-button")
                    el-button(type="success" :icon="ArrowDownBold" plain v-else class="module-button")
            ModuleResults(:module_id="item.id" :course="globalStore.currentCourse.course" :isReporter="false" :group_id="groups.id" v-if="item.showResults && groups" @click.stop)

</template>

<script setup>
import ModuleResults from '@/components/ModuleResults.vue'
import { ArrowRight } from '@element-plus/icons-vue'
import { useRoute } from 'vue-router'
import { defineAsyncComponent, ref, watch, onMounted } from 'vue'
import scenarious from '@/Services/scenarious'
import statistics from '@/Services/statistics'
import {useGlobalStore} from '@/stores/globalStore'
import { Plus, Minus, Delete, Top, Bottom, ArrowUpBold, ArrowDownBold, Back } from '@element-plus/icons-vue'

const route = useRoute()
const globalStore = useGlobalStore()
const groups = ref()
console.log(globalStore.currentCourse.course.modules)
const toggleModule = (moduleId) => {
    console.log( groups)
    if(globalStore.currentCourse.course.modules.find(m => m.id === moduleId).showResults === null) {
        globalStore.currentCourse.course.modules.find(m => m.id === moduleId).showResults = true
    } else {
        globalStore.currentCourse.course.modules.find(m => m.id === moduleId).showResults = !globalStore.currentCourse.course.modules.find(m => m.id === moduleId).showResults
    }
    

    // let module = globalStore.currentCourse.course.modules.find(m => m.id === moduleId);
    // if (module) {
    //   module.showResults = !module.showResults;
    // }
  }

  const getGroup = async () => {
    try {
        const response = await statistics.getGroup();

        groups.value = response.data.data.groups[0]
        
    } catch(error){
        console.log(error);
    }
}

watch(
  () => globalStore.currentCourse.course?.modules?.flatMap(module => module.module_tests.map(test => test.summary)),
  (newVal, oldVal) => {

    globalStore.currentCourse.course.modules.forEach(module => {
      const nonNullModuleTests = module.module_tests.filter(moduleTest => moduleTest.summary !== null)
      const sum = nonNullModuleTests.reduce((acc, moduleTest) => {
        const numericValue = parseFloat(moduleTest.summary.replace('%', '')) 
        return acc + numericValue
      }, 0)
      module.summary = nonNullModuleTests.length > 0 ? `${(sum / nonNullModuleTests.length).toFixed(1)}%` : null
    })

  }
)

getGroup()

</script>
<style >
.el-breadcrumb{
    margin-top: 6vh !important;
}
.results-wrapper{
        width: 79vw;
        margin-right: auto;
        margin-left: auto;
    }
.module-links{
    font-family: 'Open Sans', sans-serif;
    font-weight: 400;
    display: flex;
    flex-direction: column;
    /* justify-content: space-between; */
    margin-top: 4vh;
    padding: 2vh;
    border: 1px solid #ebeef5;
    background: rgb(248, 248, 248);
}

.module-title{
    text-decoration: none !important;
    font-family: 'Inter', sans-serif;
    font-weight: 700;
    color: #274470;
    font-size: 20px;
    margin-left: 0.5vw;
    margin-top: 0.5vh; 
    display: flex;
    justify-content: space-between;
}
.module-button{
    margin-right: 2vw;
}
.el-breadcrumb__item {
    font-family: 'Inter', sans-serif !important;
}
</style>