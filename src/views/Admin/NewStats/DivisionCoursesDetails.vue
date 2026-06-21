<template lang="pug">
.admin-page(v-if="course")
  AdminPageHeader(
    :title="pageTitle"
    subtitle="В этом отчете показан процент завершения кейсов пользователями подразделения (группы).<br>Чтобы посмотреть подробности по каждому кейсу, кликните по его названию"
    :items="breadcrumbItems"
  )

  RouterLink.admin-page__back(:to="{ name: 'DivisionDetails', params: { division_id: route.params.division_id, division_name: route.params.division_name } }")
    i.pi.pi-arrow-left
    | Назад к списку курсов

  .admin-page__section(v-for="item in course.modules" :key="item.id")
    button.admin-page__section-header(v-if="item.name" type="button" @click="toggleModule(item.id)")
      span.admin-page__section-title {{ item.name }}
      i.pi(:class="item.showResults ? 'pi-chevron-up' : 'pi-chevron-down'")
    ModuleResults(:module_id="item.id" :course="course" :division_id="route.params.division_id" :isReporter="true" :group_id="globalStore.group_id" v-if="!item.showResults" @click.stop)
</template>

<script setup>
import { computed, ref } from 'vue'
import ModuleResults from '@/components/ModuleResults.vue'
import AdminPageHeader from '@/components/Admin/AdminPageHeader.vue'
import statistics from '@/Services/statistics'
import { useRoute } from 'vue-router'
import { useGlobalStore } from '@/stores/globalStore'
import { useLoginInfo } from '@/stores/logInfo'

const route = useRoute()
const globalStore = useGlobalStore()
const loginInfo = useLoginInfo()
const course = ref(false)
const divisionStats = ref()

globalStore.currentDivisionId = route.params.division_id

const pageTitle = computed(() => `Результаты курса "${course.value?.title}"`)

const breadcrumbItems = computed(() => [
  { label: 'Общие результаты', route: { path: '/ReporterResults' } },
  { label: route.params.division_name, route: { name: 'DivisionDetails', params: { division_id: route.params.division_id, division_name: route.params.division_name } } },
  { label: course.value?.title },
])

const getDivisionsStats = async () => {
    try {
        let response = {}
        if(loginInfo.isReporter === "group-reporter"){
          response = await statistics.getGroupsStats(route.params.division_id, route.params.course_id);
          await globalStore.getCourse(route.params.course_id, route.params.division_id)
          globalStore.currentCourse.tests = response.data.data.Tests
          divisionStats.value = addTestNamesToModuleTests(globalStore.currentCourse)
        } else {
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
  if (courseData.course.modules && Array.isArray(courseData.course.modules)) {
    courseData.course.modules.forEach(module => {
      if (module.module_tests && Array.isArray(module.module_tests)) {
        module.module_tests.forEach(test => {
          let correspondingTest = {}

          if(loginInfo.isReporter === "group-reporter"){
            correspondingTest = courseData.tests.find((corresponding) => test.test_id === corresponding.id);
          } else {
              correspondingTest = courseData.tests[test.test_id];
          }
          if (correspondingTest) {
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
</script>

<style scoped lang="scss">
.admin-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 28px 24px 40px;
}

.admin-page__back {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  padding: 8px 14px;
  font-size: var(--fs-md);
  font-weight: 500;
  color: var(--primary);
  background: var(--color-primary-50);
  border-radius: var(--radius-md);
  text-decoration: none;
  transition: background var(--motion-fast);

  &:hover { background: var(--color-primary-100); }
}

.admin-page__section {
  margin-top: 12px;
}

.admin-page__section-header {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: border-color var(--motion-fast);

  i { color: var(--mute); font-size: 13px; }

  &:hover { border-color: var(--primary-light); }
}

.admin-page__section-title {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: var(--fs-md);
  color: var(--text);
}

@media (max-width: 768px) {
  .admin-page { padding: 16px; }
}
</style>
