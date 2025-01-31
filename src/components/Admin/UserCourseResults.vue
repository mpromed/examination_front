<template lang="pug">
.content-wrapper
    //- el-breadcrumb(:separator-icon="ArrowRight")
    //-   el-breadcrumb-item(:to="{ path: '/ReporterResults' }") Общие результаты
      //- el-breadcrumb-item() {{ divisionName }}
    //- div(v-for="item in globalStore.allCourses")
    //-     RouterLink(:to="{ name: 'CourseResults'}" class="link")
    //-         div(class="table-header" v-if="item.name" @click="globalStore.getCourse(item.id)")
    //- .table-title ВСЕ ОК
    div(v-for="item in singleCourse.course.modules" :key="item.id" v-if="singleCourse")
            div(class="module-links" v-if="item.name" @click="toggleModule(item.id)")
                .module-title {{ item.name }} Верных ответов: {{ item.summary !== null ? item.summary : ''}}
                    el-button(type="success" :icon="ArrowUpBold" plain v-if="item.showResults == true" class="module-button")
                    el-button(type="success" :icon="ArrowDownBold" plain v-if="!item.showResults" class="module-button")
                ModuleResults(:module_id="item.id" :course="singleCourse.course" :isReporter="true" :group_id="props.group_id" :login="props.login" v-if="!item.showResults" @click.stop)

</template>
<script setup>
import ModuleResults from '@/components/ModuleResults.vue'
import { Plus, Minus, Delete, Top, Bottom, ArrowRight, ArrowDownBold } from '@element-plus/icons-vue'
import { defineAsyncComponent, ref, watch, onMounted } from 'vue'
import { RouterLink, useRouter, useRoute } from 'vue-router'
import {useGlobalStore} from '@/stores/globalStore'
import statistics from '@/Services/statistics'
import scenarious from '@/Services/scenarious'

const props = defineProps({
  course_id: {
    type: Number,
    required: true
  },
  group_id: {
    type: Number,
    required: true
  },
  login: {
    type: String,
    required: true
  }
})

const singleCourse = ref(false)
const globalStore = useGlobalStore()
const showTestTable =ref([false, false, false, false])

// const showTestTable = ref()
const toggleTestTable = (index) => {
    showTestTable.value[index] = !showTestTable.value[index]
}
const toggleModule = (moduleId) => {
  // console.log(singleCourse)
    let module = singleCourse.value.course.modules.find(m => m.id === moduleId);
    if (module) {
      module.showResults = !module.showResults;
    }
  }

const getCourse = async (id) => {
  try {
      const response = await scenarious.getCourse(id)
      singleCourse.value = response.data.data
      singleCourse.value.course.modules.forEach(module => {
        module.summary = null
        module.module_tests.forEach(moduleTest => {
          moduleTest.summary = null
        })
      })
    } catch (error) {
      console.error(error);
    }
}

watch(
  () => singleCourse.value.course?.modules?.flatMap(module => module.module_tests.map(test => test.summary)),
  (newVal, oldVal) => {
    singleCourse.value.course.modules.forEach(module => {
      const nonNullModuleTests = module.module_tests.filter(moduleTest => moduleTest.summary !== null)
      const sum = nonNullModuleTests.reduce((acc, moduleTest) => {
        const numericValue = parseFloat(moduleTest.summary.replace('%', '')) 
        return acc + numericValue
      }, 0)
      module.summary = nonNullModuleTests.length > 0 ? `${(sum / nonNullModuleTests.length).toFixed(1)}%` : null
    })
  }
)



getCourse(props.course_id)
const averageAccuracyValue = ref()
</script>
<style scoped>
.module-links{
    width: 74vw !important;
    background: rgb(243, 243, 243) !important;
}
</style>