<template lang="pug">
.module-results-wrapper
  //- Skeleton — shown while tests load in background
  .skeleton-container(v-if="!showContent")
    .test-skeleton(v-for="n in skeletonCount" :key="n")
      .test-skeleton__line.test-skeleton__line--title
      .test-skeleton__line.test-skeleton__line--sub

  //- Tests — mounted immediately but invisible; revealed after all resolved
  .tests-list(v-show="showContent")
    .module-results-empty(v-if="showContent && visibleModuleTests.length === 0")
      i.pi.pi-check-circle.module-results-empty__icon
      span.module-results-empty__text Нет пройденных тестов

    template(v-for="(item, testIndex) in moduleTestsForResults" :key="item.id ?? item.test_id ?? testIndex")
      UserResults(
        v-if="!props.isReporter && !hiddenTestIds.has(item.id ?? item.test_id)"
        :testInfo="item.test"
        :showStats="item.show_in_statistics"
        :detailedStats="item.need_track_stats"
        :group_id="props.group_id"
        :preloadPriority="testIndex"
        :summary="item.summary"
        @update:summary="updateSummary([$event, item.id])"
        @not-started="hideTest(item.id ?? item.test_id)"
        @resolved="onTestResolved"
      )

      TestResults(
        v-if="props.isReporter && !props.login"
        :name="item.name"
        :test_id="item.test_id"
        :showStats="item.show_in_statistics"
        :detailedStats="item.need_track_stats"
        :course_id="props.course.id"
        :division_id="props.division_id"
        :group_id="props.group_id"
      )

      AdminUserResults(
        v-if="props.isReporter && props.login"
        :testInfo="item.test"
        :showStats="item.show_in_statistics"
        :detailedStats="item.need_track_stats"
        :course_id="props.course.id"
        :group_id="props.group_id"
        :login="props.login"
        :summary="item.summary"
        @update:summary="updateSummary([$event, item.id])"
      )
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import UserResults from "@/components/UserResults.vue";
import TestResults from "@/components/Admin/TestResults.vue";
import AdminUserResults from "@/components/Admin/AdminUserResults.vue";
import { useGlobalStore } from '@/stores/globalStore'
import { useLoginInfo } from '@/stores/logInfo'
import { resolveRandomizedTests, filterModuleTestsByPickedIds } from '@/utils/courseRandomization'

const globalStore = useGlobalStore()
const loginInfo = useLoginInfo()
const props = defineProps(['module_id', 'division_id', 'course', 'group_id', 'login', 'isReporter'])

const moduleInfo = ref(props.course.modules.find((item) => item.id == props.module_id))

// --- Test list (with randomization filter) ---
const moduleTestsForResults = computed(() => {
  const course = props.course
  const moduleId = props.module_id
  const list = moduleInfo.value?.module_tests
  if (!course || !moduleId || !Array.isArray(list)) return Array.isArray(list) ? list : []

  const userKey = loginInfo.userLogin || 'guest'
  const resolved = resolveRandomizedTests({ course, moduleId, userKey, moduleTestsSorted: list })
  if (resolved.active && resolved.pickedIds) {
    return filterModuleTestsByPickedIds(list, resolved.pickedIds)
  }
  return list
})

// --- Hide not-started tests ---
const hiddenTestIds = ref(new Set())
function hideTest(id) {
  const s = new Set(hiddenTestIds.value)
  s.add(id)
  hiddenTestIds.value = s
}

const visibleModuleTests = computed(() =>
  moduleTestsForResults.value.filter(item => !hiddenTestIds.value.has(item.id ?? item.test_id))
)

// --- Loading state ---
// UserResults components are mounted immediately (inside v-show wrapper) so they
// load data in the background while the skeleton is visible. Only after ALL tests
// emit 'resolved' (success, not-started, or error) do we flip showContent and
// reveal the already-filtered list — with no visible pop-in.
const showContent = ref(false)
const resolvedCount = ref(0)
const skeletonCount = ref(3)
let fallbackTimer = null

function onTestResolved() {
  resolvedCount.value++
  if (resolvedCount.value >= moduleTestsForResults.value.length) {
    if (fallbackTimer) { clearTimeout(fallbackTimer); fallbackTimer = null }
    showContent.value = true
  }
}

onMounted(() => {
  if (props.isReporter || moduleTestsForResults.value.length === 0) {
    showContent.value = true
    return
  }
  skeletonCount.value = Math.min(moduleTestsForResults.value.length, 5)
  // Fallback: reveal after 3 s in case any test never resolves
  fallbackTimer = setTimeout(() => { showContent.value = true }, 3000)
})

// --- Summary propagation to CourseResults ---
const updateSummary = ([newSummary, id]) => {
  moduleInfo.value.module_tests.find((item) => item.id == id).summary = newSummary
  globalStore.currentCourse.course.modules
    .find((item) => item.id == props.module_id).module_tests
    .find((item) => item.id == id).summary = newSummary
}
</script>

<style scoped lang="scss">
.module-results-wrapper {
  width: 100%;
}

/* ─── Skeleton ─── */
.skeleton-container { width: 100%; }

.test-skeleton {
  padding: 14px 20px;
  border-bottom: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 8px;

  &:last-child { border-bottom: none; }
}

.test-skeleton__line {
  border-radius: 6px;
  background: linear-gradient(90deg, var(--surface) 25%, var(--border) 50%, var(--surface) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;

  &--title { height: 14px; width: 60%; }
  &--sub   { height: 11px; width: 35%; }
}

@keyframes shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

/* ─── Empty state ─── */
.module-results-empty {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 20px;
  color: var(--mute);
  font-size: var(--fs-sm);

  &__icon { font-size: 18px; color: var(--success); }
}
</style>
