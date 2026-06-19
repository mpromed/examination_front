<template lang="pug">
.results-page
  .results-page__header
    .results-page__header-inner
      .results-page__breadcrumb
        svg(width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round")
          path(d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z")
          polyline(points="9 22 9 12 15 12 15 22")
        span.results-page__breadcrumb-sep /
        span.results-page__breadcrumb-item Мои результаты
      .results-page__title-row
        h1.results-page__title Результаты обучения
        RouterLink.results-page__back(v-if="globalStore.isMobile" to="/MobileMenu")
          svg(width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round")
            polyline(points="15 18 9 12 15 6")
      p.results-page__sub Выберите курс для просмотра детальной статистики

  .results-page__body
    .results-page__courses
      p.results-page__empty(v-if="!globalStore.allCourses?.length") Курсы не найдены
      RouterLink.course-card(
        v-for="item in globalStore.allCourses"
        :key="item.id"
        :to="{ name: 'CourseResults', params: { group_id: item.group_id }}"
        @click="globalStore.getCourse(item.id, item.group_id, item.division_id)"
        v-if="item.title"
      )
        .course-card__icon
          svg(width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round")
            path(d="M22 10v6M2 10l10-5 10 5-10 5z")
            path(d="M6 12v5c3 3 9 3 12 0v-5")
        .course-card__info
          p.course-card__title {{ item.title }}
          p.course-card__meta Нажмите для просмотра результатов
        .course-card__arrow
          svg(width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round")
            polyline(points="9 18 15 12 9 6")
</template>

<script setup>
import { ArrowRight } from '@element-plus/icons-vue'
import { defineAsyncComponent, ref, watch, onMounted } from 'vue'
import CourseResults from "@/views/CourseResults.vue";
import statistics from '@/Services/statistics'
import {useGlobalStore} from '@/stores/globalStore'
import { Back } from '@element-plus/icons-vue'

const globalStore = useGlobalStore()
const groups = ref()

const toggleTestTable = (index) => {
    showTestTable.value[index] = !showTestTable.value[index]
}

const getGroup = async () => {
    try {
        const response = await statistics.getGroup();
        groups.value = response.data.data[0]
    } catch(error){

    }
}

onMounted(() => {
    getGroup()
})
</script>

<style scoped lang="scss">
.results-page {
  width: 100%;
  min-height: 100vh;
  background: var(--surface);
  font-family: var(--font-ui);
}

.results-page__header {
  background: var(--card);
  border-bottom: 1px solid var(--border);
  padding: 28px 0 24px;
}

.results-page__header-inner {
  max-width: 900px;
  margin: 0 auto;
  padding: 0 24px;
}

.results-page__breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-family: var(--font-ui);
  font-size: 12px;
  color: var(--mute);
}

.results-page__breadcrumb-sep {
  color: var(--border);
}

.results-page__breadcrumb-item {
  font-weight: 500;
  color: var(--mute);
}

.results-page__title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 8px;
}

.results-page__title {
  margin: 0;
  font-family: var(--font-display);
  font-size: 28px;
  font-weight: 800;
  color: var(--text);
  letter-spacing: -0.02em;
}

.results-page__back {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border: 1.5px solid var(--border);
  border-radius: var(--radius-md);
  background: var(--card);
  color: var(--primary);
  text-decoration: none;
  transition: background var(--motion-fast), border-color var(--motion-fast);
  flex-shrink: 0;

  &:hover {
    background: var(--color-primary-50);
    border-color: var(--primary);
  }
}

.results-page__sub {
  margin: 0;
  font-size: var(--fs-sm);
  color: var(--mute);
}

.results-page__body {
  max-width: 900px;
  margin: 0 auto;
  padding: 32px 24px;
}

.results-page__courses {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.results-page__empty {
  text-align: center;
  color: var(--mute);
  padding: 48px 0;
  font-size: var(--fs-md);
}

.course-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px 22px;
  background: var(--card);
  border: 1.5px solid var(--border);
  border-radius: 16px;
  text-decoration: none;
  transition: border-color var(--motion-fast), box-shadow var(--motion-fast), transform 0.1s;
  cursor: pointer;
  box-shadow: var(--shadow-sm);

  &:hover {
    border-color: var(--primary);
    box-shadow: 0 4px 16px rgba(14, 116, 144, 0.1);
    transform: translateY(-1px);

    .course-card__arrow { color: var(--primary); transform: translateX(2px); }
    .course-card__icon { background: rgba(14, 116, 144, 0.12); color: var(--primary); }
  }
}

.course-card__icon {
  flex-shrink: 0;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--surface);
  border-radius: 12px;
  color: var(--mute);
  transition: background var(--motion-fast), color var(--motion-fast);
}

.course-card__info {
  flex: 1;
  min-width: 0;
}

.course-card__title {
  margin: 0 0 3px;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: var(--fs-lg);
  color: var(--text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.course-card__meta {
  margin: 0;
  font-size: var(--fs-sm);
  color: var(--mute);
}

.course-card__arrow {
  flex-shrink: 0;
  color: var(--mute);
  transition: color var(--motion-fast), transform var(--motion-fast);
}

@media (max-width: 768px) {
  .results-page__header { padding: 20px 0 16px; }
  .results-page__title { font-size: 22px; }
  .results-page__body { padding: 20px 16px; }
  .course-card { padding: 16px 18px; gap: 12px; }
  .course-card__title { font-size: var(--fs-md); }
}
</style>
