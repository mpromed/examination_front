<template lang="pug">
.admin-page(v-if="course")
  AdminPageHeader(:title="`Результаты курса «${course.title}»`" :items="breadcrumbItems")

  .admin-page__module(v-for="item in course.modules" :key="item.id")
    button.admin-page__module-header(v-if="item.name" type="button" @click="toggleModule(item.id)")
      span.admin-page__module-title {{ item.name }}
      i.pi(:class="item.showResults ? 'pi-chevron-up' : 'pi-chevron-down'")
    ModuleResults(:module_id="item.id" :course="course" :isReporter="true" :group_id="route.params.group_id" v-if="!item.showResults" @click.stop)
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import ModuleResults from '@/components/ModuleResults.vue'
import AdminPageHeader from '@/components/Admin/AdminPageHeader.vue'
import scenarious from '@/Services/scenarious'
import { useGlobalStore } from '@/stores/globalStore'

const route = useRoute()
const globalStore = useGlobalStore()
const course = ref(false)

globalStore.currentDivisionId = route.params.division_id

const breadcrumbItems = computed(() => {
  const items = [{ label: 'Общие результаты', route: { path: '/ReporterResults' } }]
  if (globalStore.companyName !== 'СКОРАЯ МЕДИЦИНСКАЯ ПОМОЩЬ. Н.Новгород и область') {
    items.push({
      label: globalStore.currentDivisionName,
      route: { name: 'DivisionResults', params: { group_id: route.params.group_id } },
    })
  }
  items.push({ label: course.value?.title })
  return items
})

const getCourse = async (id) => {
  try {
    const response = await scenarious.getCourse(id)
    course.value = response.data.data.course
  } catch (error) {
    console.error(error)
  }
}

const toggleModule = (moduleId) => {
  const module = course.value.modules.find((m) => m.id === moduleId)
  if (module) {
    module.showResults = !module.showResults
  }
}

getCourse(route.params.course_id)
</script>

<style scoped lang="scss">
.admin-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 28px 24px 40px;
}

.admin-page__module {
  margin-top: 12px;
}

.admin-page__module-header {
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

.admin-page__module-title {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: var(--fs-md);
  color: var(--text);
}

@media (max-width: 768px) {
  .admin-page { padding: 16px; }
}
</style>