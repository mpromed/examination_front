<template lang="pug">
.results-page
  .results-page__header
    .results-page__header-inner
      .results-page__breadcrumb
        i.pi.pi-home.results-page__breadcrumb-icon
        span.results-page__breadcrumb-sep /
        span.results-page__breadcrumb-item Мои результаты
      .results-page__title-row
        h1.results-page__title Результаты обучения
        RouterLink.results-page__back(v-if="globalStore.isMobile" to="/MobileMenu")
          i.pi.pi-chevron-left
      p.results-page__sub Выберите курс для просмотра детальной статистики

  .results-page__body
    .results-page__courses
      p.results-page__empty(v-if="!globalStore.allCourses?.length") Курсы не найдены
      RouterLink.course-card(
        v-for="item in globalStore.allCourses"
        :key="item.id"
        :to="{ name: 'CourseResults', params: { group_id: item.group_id }}"
        @click="globalStore.getCourse(item.id, item.group_id, item.division_id)"
      )
        .course-card__icon
          i.pi.pi-graduation-cap
        .course-card__info
          p.course-card__title {{ item.title || 'Курс #' + item.id }}
          p.course-card__meta Нажмите для просмотра результатов
        i.pi.pi-chevron-right.course-card__arrow
</template>

<script setup>
import { ref, onMounted } from 'vue'
import statistics from '@/Services/statistics'
import { useGlobalStore } from '@/stores/globalStore'

const globalStore = useGlobalStore()
const groups = ref()

const getGroup = async () => {
  try {
    const response = await statistics.getGroup()
    groups.value = response.data.data[0]
  } catch (error) {}
}

onMounted(() => { getGroup() })
</script>

<style scoped lang="scss">
.results-page {
  width: 100%;
  min-height: 100vh;
  background: var(--canvas);
  font-family: var(--font-ui);
}

.results-page__header {
  background: var(--card);
  border-bottom: 1px solid var(--border);
  padding: clamp(18px, 2vw, 28px) 0;
}

.results-page__header-inner {
  width: 100%;
  max-width: var(--content-w);
  margin: 0 auto;
  padding: 0 var(--gutter);
}

.results-page__breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: var(--fluid-xs);
  color: var(--mute);
}

.results-page__breadcrumb-icon { font-size: 12px; }
.results-page__breadcrumb-sep { opacity: 0.5; }
.results-page__breadcrumb-item { font-weight: 500; color: var(--primary); }

.results-page__title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin: 14px 0 6px;
}

.results-page__title {
  margin: 0;
  font-family: var(--font-display);
  font-size: var(--fluid-2xl);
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
  width: 100%;
  max-width: var(--content-w);
  margin: 0 auto;
  padding: var(--section-y) var(--gutter) clamp(32px, 4vw, 56px);
}

.results-page__courses {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 14px;
}

.results-page__empty {
  grid-column: 1 / -1;
  text-align: center;
  color: var(--mute);
  padding: 48px 0;
  font-size: var(--fluid-md);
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
    box-shadow: 0 4px 16px rgba(14,116,144,0.1);
    transform: translateY(-1px);

    .course-card__arrow { color: var(--primary); transform: translateX(2px); }
    .course-card__icon { background: rgba(14,116,144,0.12); color: var(--primary); }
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
  font-size: 20px;
  transition: background var(--motion-fast), color var(--motion-fast);
}

.course-card__info { flex: 1; min-width: 0; }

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
  font-size: 18px;
  transition: color var(--motion-fast), transform var(--motion-fast);
}

@media (max-width: 768px) {
  .results-page__header { padding: 16px 0; }
  .results-page__title { font-size: 22px; }
  .results-page__body { padding: 20px 16px; }
  .course-card { padding: 16px 18px; gap: 12px; }
  .course-card__title { font-size: var(--fs-md); }
}
</style>
