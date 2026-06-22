<template lang="pug">
.course-results-page
  .course-results-page__header
    .crp-header-inner
      .crp-breadcrumb
        RouterLink.crp-breadcrumb__home(to="/UserResultsPage")
          i.pi.pi-arrow-left
        span.crp-breadcrumb__sep /
        span.crp-breadcrumb__item Результаты курса
      .crp-title-row
        h1.crp-title {{ globalStore.currentCourse?.course?.name || '...' }}
        RouterLink.crp-back(v-if="globalStore.isMobile" to="/UserResultsPage")
          i.pi.pi-chevron-left
      p.crp-sub Результаты по модулям курса

  .course-results-page__body
    .crp-loading(v-if="!groups")
      i.pi.pi-spin.pi-spinner.crp-loading__icon
      p.crp-loading__text Загрузка данных...

    template(v-else)
      .crp-empty(v-if="!visibleModules.length")
        i.pi.pi-chart-bar.crp-empty__icon
        p.crp-empty__text Нет данных для отображения

      template(v-for="module in visibleModules" :key="module.id")
        .module-card
          .module-card__header(@click="toggleModule(module.id)")
            .module-card__info
              span.module-card__name {{ module.name }}
              .module-card__score(v-if="module.summary")
                span.score-label Средний балл:&nbsp;
                span.score-value(:class="scoreValueClass(module.summary)") {{ module.summary }}
            i.pi.module-card__toggle(:class="openModules.has(module.id) ? 'pi-chevron-up' : 'pi-chevron-down'")
          .module-card__body(v-if="openModules.has(module.id)")
            ModuleResults(
              :module_id="module.id"
              :course="resultsCourse"
              :isReporter="false"
              :group_id="groups.id"
            )
</template>

<script setup>
import ModuleResults from '@/components/ModuleResults.vue'
import { useRoute } from 'vue-router'
import { ref, watch, onMounted, computed } from 'vue'
import statistics from '@/Services/statistics'
import { useGlobalStore } from '@/stores/globalStore'
import scenarious from '@/Services/scenarious'
import { useLoginInfo } from '@/stores/logInfo'
import { resolveRandomizedTests, filterModuleTestsByPickedIds } from '@/utils/courseRandomization'

const route = useRoute()
const globalStore = useGlobalStore()
const loginInfo = useLoginInfo()
const groups = ref(null)
const modulesWithSummary = ref([])
const baseResultsCourse = ref(globalStore.currentCourse?.course ?? null)
const resultsCourse = ref(globalStore.currentCourse?.course ?? null)

const visibleModules = computed(() =>
  modulesWithSummary.value.filter((m) => m && m.show_in_statistics)
)

// Accordion state — all modules start expanded
const openModules = ref(new Set())
watch(visibleModules, (mods) => {
  const s = new Set(openModules.value)
  mods.forEach(m => s.add(m.id))
  openModules.value = s
}, { immediate: true })

function toggleModule(id) {
  const s = new Set(openModules.value)
  s.has(id) ? s.delete(id) : s.add(id)
  openModules.value = s
}

console.log('[CourseResults] setup', {
  routePath: route.path,
  routeParams: route.params,
  currentCourseAtMount: !!globalStore.currentCourse,
  currentCourseId: globalStore.currentCourseId,
  isReporter: loginInfo.isReporter,
  userLogin: loginInfo.userLogin,
})

function scoreValueClass(summary) {
  const num = parseFloat(summary)
  if (isNaN(num)) return ''
  if (num >= 80) return 'score-value--success'
  if (num >= 60) return 'score-value--warning'
  return 'score-value--danger'
}

function buildResultsCourseFilteredByLocalStorage(course) {
  if (!course || !Array.isArray(course.modules)) return course
  const userKey = loginInfo.userLogin || 'guest'
  const modules = course.modules.map((m) => {
    const raw = Array.isArray(m.module_tests) ? [...m.module_tests] : []
    const rawSorted = raw.sort((a, b) => (a?.test?.test_seq_no ?? 0) - (b?.test?.test_seq_no ?? 0))
    const resolved = resolveRandomizedTests({ course, moduleId: m.id, userKey, moduleTestsSorted: rawSorted })
    if (resolved.active && resolved.pickedIds) {
      return { ...m, module_tests: filterModuleTestsByPickedIds(rawSorted, resolved.pickedIds) }
    }
    return { ...m, module_tests: rawSorted }
  })
  return { ...course, modules }
}

function syncFilteredResultsCourse() {
  const base = baseResultsCourse.value || globalStore.currentCourse?.course
  resultsCourse.value = buildResultsCourseFilteredByLocalStorage(base)
}

const updateModulesWithSummary = () => {
  const course = resultsCourse.value || globalStore.currentCourse?.course
  if (!course) return
  modulesWithSummary.value = (course.modules || [])
    .filter(module => module.show_in_statistics)
    .map(module => {
      // Only average tests that actually have a numeric score
      const scoredTests = (module.module_tests || []).filter(t => {
        const n = parseFloat(t.summary)
        return !isNaN(n)
      })
      const totalCorrect = scoredTests.reduce((acc, t) => acc + parseFloat(t.summary), 0)
      return {
        ...module,
        summary: scoredTests.length > 0 ? `${(totalCorrect / scoredTests.length).toFixed(1)}%` : null
      }
    })
}

const tryLoadFullCourseForResults = async () => {
  const courseId = globalStore?.currentCourse?.course?.id
  const groupId = globalStore?.group_id
  const divisionId = globalStore?.divisionId
  if (!courseId) return
  if (!groupId) {
    console.log('[CourseResults] tryLoadFullCourseForResults: skipping — no group_id (would 403)')
    return
  }
  try {
    const res = await scenarious.getCourse(courseId, groupId, divisionId)
    const fullCourse = res?.data?.data?.course
    if (fullCourse && Array.isArray(fullCourse.modules)) {
      baseResultsCourse.value = fullCourse
      syncFilteredResultsCourse()
      updateModulesWithSummary()
    }
  } catch (e) {
    console.warn('[CourseResults] tryLoadFullCourseForResults:error', e?.response?.status)
  }
}

const getGroup = async () => {
  try {
    const response = await statistics.getGroup()
    const list = response?.data?.data?.groups
    console.log('[CourseResults] getGroup:response', {
      hasGroups: Array.isArray(list),
      count: Array.isArray(list) ? list.length : 0,
      first: Array.isArray(list) ? list[0] : null,
    })
    groups.value = Array.isArray(list) ? list[0] : null
    if (!groups.value) {
      console.warn('[CourseResults] getGroup: no group found for user — backend returned empty groups list')
    }
  } catch (error) {
    console.error('[CourseResults] getGroup:error', error?.response?.status, error?.response?.data)
  }
}

const getTotalSummary = async () => {
  try {
    const response = await statistics.getSummary()
    const testResults = response.data.data
    const summaries = testResults.reduce((acc, test) => {
      if (test.is_complete) {
        const total = test.right_answers + test.wrong_answers
        acc[test.test_id] = total > 0 ? ((test.right_answers / total) * 100).toFixed(1) : '0'
      }
      return acc
    }, {})
    const base = baseResultsCourse.value || globalStore.currentCourse?.course
    const filtered = buildResultsCourseFilteredByLocalStorage(base)
    const updatedModules = (filtered.modules || []).map(module => ({
      ...module,
      module_tests: (module.module_tests || []).map(test => ({
        ...test,
        summary: summaries[test.test_id] || 'Нет данных'
      }))
    }))
    resultsCourse.value = { ...filtered, modules: updatedModules }
    updateModulesWithSummary()
  } catch (error) {}
}

watch(() => globalStore.currentCourse?.course?.modules, () => {
  const course = globalStore.currentCourse?.course
  if (!course) return
  baseResultsCourse.value = course
  syncFilteredResultsCourse()
  updateModulesWithSummary()
  tryLoadFullCourseForResults()
}, { deep: true })

onMounted(() => {
  console.log('[CourseResults] mounted', {
    hasCurrentCourse: !!globalStore.currentCourse,
    modulesCount: globalStore.currentCourse?.course?.modules?.length,
    group_id_from_store: globalStore.group_id,
    division_id_from_store: globalStore.divisionId,
  })
  getTotalSummary()
  getGroup()
  const course = globalStore.currentCourse?.course
  if (course) {
    baseResultsCourse.value = course
    syncFilteredResultsCourse()
    updateModulesWithSummary()
  }
  tryLoadFullCourseForResults()
})
</script>

<style scoped lang="scss">
.course-results-page {
  width: 100%;
  min-height: 100vh;
  background: var(--canvas);
  font-family: var(--font-ui);
}

.course-results-page__header {
  background: var(--card);
  border-bottom: 1px solid var(--border);
  padding: clamp(18px, 2vw, 28px) 0;
}

.crp-header-inner {
  width: 100%;
  max-width: var(--content-w-wide);
  margin: 0 auto;
  padding: 0 var(--gutter);
}

.crp-breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: var(--fluid-xs);
  color: var(--mute);
}

.crp-breadcrumb__home {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--primary);
  text-decoration: none;
  font-size: 13px;
  font-weight: 500;
  &:hover { opacity: 0.8; }
}

.crp-breadcrumb__sep { opacity: 0.4; }
.crp-breadcrumb__item { font-weight: 500; }

.crp-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: clamp(48px, 7vw, 96px) var(--gutter);
  color: var(--mute);
}

.crp-loading__icon { font-size: 32px; margin-bottom: 14px; }
.crp-loading__text { font-size: var(--fs-md); margin: 0; }

.crp-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin: 14px 0 6px;
}

.crp-title {
  margin: 0;
  font-family: var(--font-display);
  font-size: var(--fluid-2xl);
  font-weight: 800;
  color: var(--text);
  letter-spacing: -0.02em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.crp-back {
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

.crp-sub {
  margin: 0;
  font-size: var(--fs-sm);
  color: var(--mute);
}

.course-results-page__body {
  width: 100%;
  max-width: var(--content-w-wide);
  margin: 0 auto;
  padding: var(--section-y) var(--gutter) clamp(32px, 4vw, 56px);
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.crp-empty {
  text-align: center;
  padding: 64px 24px;
  color: var(--mute);
}

.crp-empty__icon {
  font-size: 40px;
  display: block;
  margin-bottom: 14px;
  opacity: 0.5;
}

.crp-empty__text {
  font-size: var(--fs-md);
  margin: 0;
}

.module-card {
  background: var(--card);
  border: 1.5px solid var(--border);
  border-radius: 16px;
  overflow: hidden;
  box-shadow: var(--shadow-sm);
}

.module-card__header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  cursor: pointer;
  user-select: none;
  transition: background var(--motion-fast);

  &:hover { background: var(--surface); }
}

.module-card__info { flex: 1; min-width: 0; }

.module-card__name {
  display: block;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: var(--fs-lg);
  color: var(--text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 3px;
}

.module-card__score {
  display: flex;
  align-items: center;
}

.module-card__toggle {
  flex-shrink: 0;
  color: var(--mute);
  font-size: 14px;
  transition: color var(--motion-fast);
}

.module-card__header:hover .module-card__toggle { color: var(--primary); }

.module-card__body {
  border-top: 1px solid var(--border);
  background: var(--card);
  padding: 0;

  // Flat list — override UserResults nested-card look
  :deep(.user-results) { gap: 0; }

  :deep(.user-results__row) {
    border: none;
    border-bottom: 1px solid var(--border);
    border-radius: 0;
    background: var(--card);
    padding: 14px 20px;

    &:last-child { border-bottom: none; }
    &:hover { background: var(--surface); }
  }

  :deep(.user-results__table) {
    margin: 0 20px 12px;
    border-radius: var(--radius-sm);
  }

  :deep(.literature-wrapper) {
    margin: 0 20px 12px;
    border-radius: var(--radius-sm);
  }
}

.score-label {
  font-size: var(--fs-sm);
  color: var(--mute);
}

.score-value {
  font-size: var(--fs-sm);
  font-weight: 700;
  color: var(--text);

  &--success { color: var(--success); }
  &--warning { color: var(--warning); }
  &--danger { color: var(--destructive); }
}

@media (max-width: 768px) {
  .course-results-page__header { padding: 14px 0; }
  .crp-title { font-size: 20px; }
  .course-results-page__body { padding: 16px 16px 40px; }
  .panel-header { padding: 12px 14px; gap: 10px; }
  .panel-header__name { font-size: var(--fs-md); }
}
</style>
