<template lang="pug">
.admin-page
  AdminPageHeader(title="Результаты пользователя" :items="breadcrumbItems")

  .admin-page__course(v-for="course in globalStore.allCourses" :key="course.id")
    h3.admin-page__course-title {{ course.name }}
    UserCourseResults(:group_id="route.params.group_id" :course_id="course.id" :login="route.query.login")
</template>
<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import UserCourseResults from '@/components/Admin/UserCourseResults.vue'
import AdminPageHeader from '@/components/Admin/AdminPageHeader.vue'
import { useGlobalStore } from '@/stores/globalStore'

const route = useRoute()
const globalStore = useGlobalStore()

const divisionLabel = computed(() => {
  if (route.params.group_id == 16) return 'СМП Дзержинск'
  if (route.params.group_id == 15) return 'СМП НН. Подстанция 1'
  if (route.params.group_id == 14) return 'СМП НН. Подстанция 1'
  return globalStore.currentDivisionName
})

const breadcrumbItems = computed(() => {
  const items = [{ label: 'Общие результаты', route: { path: '/ReporterResults' } }]
  if (divisionLabel.value && globalStore.companyName !== 'СКОРАЯ МЕДИЦИНСКАЯ ПОМОЩЬ. Н.Новгород и область') {
    items.push({
      label: divisionLabel.value,
      route: { name: 'DivisionResults', params: { group_id: route.params.group_id }, query: { group_name: route.query.group_name } },
    })
  }
  items.push({ label: route.query.login })
  return items
})
</script>
<style scoped lang="scss">
.admin-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 28px 24px 40px;
}

.admin-page__course {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 18px 20px;
  margin-top: 18px;
}

.admin-page__course-title {
  margin: 0 0 12px;
  font-family: var(--font-display);
  font-weight: 600;
  font-size: var(--fs-lg);
  color: var(--text);
}

@media (max-width: 768px) {
  .admin-page { padding: 16px; }
}
</style>