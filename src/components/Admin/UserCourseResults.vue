<template lang="pug">
.user-course-results(v-if="singleCourse")
  .user-course-results__module(v-for="item in singleCourse.course.modules" :key="item.id")
    button.user-course-results__module-header(v-if="item.name" type="button" @click="toggleModule(item.id)")
      span.user-course-results__module-title {{ item.name }}
      span.user-course-results__module-summary(v-if="item.summary !== null") Верных ответов: {{ item.summary }}
      i.pi(:class="item.showResults ? 'pi-chevron-up' : 'pi-chevron-down'")
    ModuleResults(:module_id="item.id" :course="singleCourse.course" :isReporter="true" :group_id="props.group_id" :login="props.login" v-if="!item.showResults" @click.stop)
</template>
<script setup>
import ModuleResults from '@/components/ModuleResults.vue'
import { ref, watch } from 'vue'
import { useGlobalStore } from '@/stores/globalStore'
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
<style scoped lang="scss">
.user-course-results__module {
  margin-top: 10px;
}

.user-course-results__module-header {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: border-color var(--motion-fast);

  i { margin-left: auto; color: var(--mute); font-size: 13px; }

  &:hover { border-color: var(--primary-light); }
}

.user-course-results__module-title {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: var(--fs-md);
  color: var(--text);
}

.user-course-results__module-summary {
  font-size: 13px;
  color: var(--success);
  font-weight: 600;
}
</style>