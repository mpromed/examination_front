<template lang="pug">
MobileCoursePage(v-if="globalStore.isMobile")
div(v-else-if="globalStore.currentCourse && !globalStore.scenarioIsOpen")
  .course-wrapper
    //- Когорта «весь банк» — все кейсы всех тем списком, без очереди.
    ModulePage(
      v-if="fullBank && fullBankModuleId && globalStore.group_id"
      :moduleId="fullBankModuleId"
      :group_id="globalStore.group_id"
    )
    AdaptiveQueue(v-else-if="isAdaptive && globalStore.group_id" :group_id="globalStore.group_id")
    StandardCourseQueue(v-else-if="globalStore.group_id" :group_id="globalStore.group_id")
</template>

<script setup>
import { computed, onMounted } from 'vue'
import AdaptiveQueue from '@/components/AdaptiveQueue.vue'
import ModulePage from '@/components/ModulePage.vue'
import StandardCourseQueue from '@/components/StandardCourseQueue.vue'
import MobileCoursePage from '@/views/MobileCoursePage.vue'
import { useGlobalStore } from '@/stores/globalStore'
import statistics from '@/Services/statistics'
import { getAdaptiveConfig } from '@/utils/courseAdaptive'
import { isFullBankUser } from '@/utils/courseRandomization'
import { useLoginInfo } from '@/stores/logInfo'

const globalStore = useGlobalStore()
const loginInfo = useLoginInfo()

const isAdaptive = computed(() => !!getAdaptiveConfig(globalStore.currentCourse?.course))

// Список логинов когорты лежит в теле курса, чтобы пополнять его через админку.
const fullBank = computed(() =>
  isFullBankUser(globalStore.currentCourse?.course, loginInfo.userLogin)
)
const fullBankModuleId = computed(() => {
  const modules = globalStore.currentCourse?.course?.modules || []
  return modules.length ? modules[0].id : null
})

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
