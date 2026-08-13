<template lang="pug">
//- Название курса и навигация приходят из оболочки кабинета,
//- поэтому собственная шапка здесь не нужна.
.mobile-course(v-if="globalStore.currentCourse && !globalStore.scenarioIsOpen")
  .curator-preview-bar(v-if="isCuratorPreview")
    span Предпросмотр куратора
    button.btn(@click="exitPreview") ← Назад
  .mobile-course__content
    AdaptiveQueue(v-if="isAdaptive && globalStore.group_id" :group_id="globalStore.group_id")
    StandardCourseQueue(v-else-if="globalStore.group_id" :group_id="globalStore.group_id")
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AdaptiveQueue from '@/components/AdaptiveQueue.vue'
import StandardCourseQueue from '@/components/StandardCourseQueue.vue'
import { useGlobalStore } from '@/stores/globalStore'
import statistics from '@/Services/statistics'
import { getAdaptiveConfig } from '@/utils/courseAdaptive'

const globalStore = useGlobalStore()
const route = useRoute()
const router = useRouter()

const isAdaptive = computed(() => !!getAdaptiveConfig(globalStore.currentCourse?.course))
const isCuratorPreview = computed(() => route.query.curatorPreview === '1')
const exitPreview = () => {
  globalStore.currentCourse = null
  router.push('/cab/curator/content')
}

/** Та же логика, что на десктопной странице курса: группа берётся из связки,
 *  через которую курс выдан, иначе ссылка на тест уйдёт с чужой группой. */
const resolveGroupFromCourse = () => {
  const linked = (globalStore.allCourses || []).find(
    (item) => item.id === globalStore.currentCourseId,
  )
  if (!linked) return false
  globalStore.group_id = linked.group_id
  if (linked.division_id !== undefined) {
    globalStore.divisionId = linked.division_id
    globalStore.currentDivisionId = linked.division_id
  }
  return true
}

const getGroup = async () => {
  try {
    const response = await statistics.getGroup()
    globalStore.group_id = response.data.data.groups[0].id
  } catch {
    /* group unavailable */
  }
}

onMounted(async () => {
  if (resolveGroupFromCourse()) return
  if (!globalStore.group_id) await getGroup()
})
</script>

<style scoped lang="scss">
.mobile-course {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  background: var(--background);
}

.mobile-course__topbar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: var(--card);
  border-bottom: 1px solid var(--border);
  position: sticky;
  top: 0;
  z-index: 10;
}

.back-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: var(--radius-full);
  background: var(--surface);
  color: var(--text);
  font-size: 18px;
  text-decoration: none;
  flex-shrink: 0;
  transition: background var(--motion-fast);

  &:hover {
    background: var(--border);
  }
}

.topbar-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.topbar-label {
  font-family: var(--font-ui);
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--mute);
  font-weight: 500;
}

.topbar-title {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 0.95rem;
  color: var(--text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mobile-course__content {
  flex: 1;
}

.curator-preview-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 14px;
  background: var(--accent-soft, #E8F1FF);
  border-bottom: 1px solid var(--accent-line, #BBD6FF);
  font-size: 12px;
  color: var(--accent-ink, #1D4ED8);

  .btn {
    flex: 0 0 auto;
    padding: 4px 10px;
    font-size: 12px;
  }
}
</style>
