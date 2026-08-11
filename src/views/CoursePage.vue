<template lang="pug">
MobileCoursePage(v-if="globalStore.isMobile")
.course-loading(v-else-if="!globalStore.currentCourse")
  i.pi.pi-spin.pi-spinner.course-loading__icon
  p.course-loading__text Загрузка курса...
div(v-else-if="!globalStore.scenarioIsOpen")
  .course-wrapper
    AdaptiveQueue(v-if="isAdaptive && globalStore.group_id" :group_id="globalStore.group_id")
    StandardCourseQueue(v-else-if="globalStore.group_id" :group_id="globalStore.group_id")
</template>

<script setup>
import { computed, onMounted } from 'vue'
import AdaptiveQueue from '@/components/AdaptiveQueue.vue'
import StandardCourseQueue from '@/components/StandardCourseQueue.vue'
import MobileCoursePage from '@/views/MobileCoursePage.vue'
import { useGlobalStore } from '@/stores/globalStore'
import statistics from '@/Services/statistics'
import { getAdaptiveConfig } from '@/utils/courseAdaptive'

const props = defineProps({ id: { type: [String, Number], default: null } })
const globalStore = useGlobalStore()

const isAdaptive = computed(() => !!getAdaptiveConfig(globalStore.currentCourse?.course))

/**
 * Группа для ссылки на тест — только та, через которую выдан этот курс:
 * её проверяет бэкенд (ExistsCoursGroupConn), и она же вместе с
 * подразделением попадает в сессию, по которой считается статистика.
 */
const resolveGroupFromCourse = () => {
  const linked = (globalStore.allCourses || []).find(
    (item) => item.id === Number(props.id ?? globalStore.currentCourseId),
  )
  if (!linked) return false
  globalStore.group_id = linked.group_id
  if (linked.division_id !== undefined) {
    globalStore.divisionId = linked.division_id
    globalStore.currentDivisionId = linked.division_id
  }
  return true
}

/**
 * Резерв: прямой заход по ссылке, когда список курсов ещё не загружен.
 * Первая группа пользователя — не обязательно группа курса, поэтому
 * берём её, только если связку найти не удалось.
 */
const getGroup = async () => {
  try {
    const response = await statistics.getGroup()
    globalStore.group_id = response.data.data.groups[0].id
  } catch {
    /* group unavailable */
  }
}

onMounted(async () => {
  // Если currentCourse ещё не загружен (прямая навигация по URL / авто-переход),
  // пробуем загрузить курс сами. getCourse сам найдёт group_id из allCourses.
  if (!globalStore.currentCourse && props.id && globalStore.currentCourseId !== Number(props.id)) {
    await globalStore.getCourse(Number(props.id))
  }
  if (resolveGroupFromCourse()) return
  if (!globalStore.group_id) await getGroup()
})
</script>

<style scoped lang="scss">
.course-wrapper {
  width: 100%;
  min-height: 100%;
}

.course-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  gap: 16px;
  color: var(--mute);

  &__icon { font-size: 32px; color: var(--primary); }
  &__text { font-size: var(--fs-md); margin: 0; }
}
</style>
