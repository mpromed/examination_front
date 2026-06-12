<template lang="pug">
MobileCoursePage(v-if="globalStore.isMobile")
div(v-else-if="globalStore.currentCourse && !globalStore.scenarioIsOpen")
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

const globalStore = useGlobalStore()

const isAdaptive = computed(() => !!getAdaptiveConfig(globalStore.currentCourse?.course))

const getGroup = async () => {
  try {
    const response = await statistics.getGroup()
    globalStore.group_id = response.data.data.groups[0].id
  } catch {
    /* group unavailable */
  }
}

onMounted(() => {
  getGroup()
})
</script>

<style scoped lang="scss">
.course-wrapper {
  width: 100%;
  min-height: 100%;
}
</style>
