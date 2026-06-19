<template lang="pug">
.course-results-page
  .course-results-page__header
    .course-results-page__header-inner
      .crp-breadcrumb
        RouterLink.crp-breadcrumb__link(to="/UserResultsPage") Результаты
        svg(width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round")
          polyline(points="9 18 15 12 9 6")
        span.crp-breadcrumb__current {{ globalStore.currentCourse.course.name }}
      .crp-title-row
        h1.crp-title {{ globalStore.currentCourse.course.name }}
        RouterLink.crp-back(v-if="globalStore.isMobile" to="/UserResultsPage")
          svg(width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round")
            polyline(points="15 18 9 12 15 6")
      p.crp-sub Результаты по модулям курса

  .course-results-page__body
    .crp-empty(v-if="!modulesWithSummary.length")
      .crp-empty__icon
        svg(width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round")
          path(d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z")
      p.crp-empty__text Нет данных для отображения

    .module-card(
      v-for="module in modulesWithSummary"
      :key="module.id"
      v-if="module.show_in_statistics"
      @click="toggleModule(module.id)"
    )
      .module-card__header
        .module-card__icon-wrap
          svg(width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round")
            path(d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5")
        .module-card__info
          h3.module-card__name {{ module.name }}
          .module-card__score(v-if="module.summary")
            span.module-card__score-label Средний балл:
            span.module-card__score-value(:class="scoreValueClass(module.summary)") {{ module.summary }}
        .module-card__toggle(:class="{ 'module-card__toggle--open': module.showResults }")
          svg(width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round")
            polyline(points="6 9 12 15 18 9")

      .module-card__results(v-if="module.showResults" @click.stop)
        ModuleResults(
          :module_id="module.id"
          :course="resultsCourse"
          :isReporter="false"
          :group_id="groups?.id"
        )
</template>

<script setup>
import ModuleResults from '@/components/ModuleResults.vue'
import { ArrowRight } from '@element-plus/icons-vue'
import { useRoute } from 'vue-router'
import { ref, watch, onMounted } from 'vue'
import statistics from '@/Services/statistics'
import { useGlobalStore } from '@/stores/globalStore'
import { ArrowUpBold, ArrowDownBold, Back } from '@element-plus/icons-vue'
import scenarious from '@/Services/scenarious'
import { useLoginInfo } from '@/stores/logInfo'
import { resolveRandomizedTests, filterModuleTestsByPickedIds } from '@/utils/courseRandomization'

const route = useRoute()
const globalStore = useGlobalStore()
const loginInfo = useLoginInfo()
const groups = ref(null)
const modulesWithSummary = ref([])
const baseResultsCourse = ref(globalStore.currentCourse.course)
const resultsCourse = ref(globalStore.currentCourse.course)

function scoreValueClass(summary) {
  const num = parseFloat(summary)
  if (isNaN(num)) return ''
  if (num >= 80) return 'module-card__score-value--success'
  if (num >= 60) return 'module-card__score-value--warning'
  return 'module-card__score-value--danger'
}

function buildResultsCourseFilteredByLocalStorage(course) {
  if (!course || !Array.isArray(course.modules)) return course

  const userKey = loginInfo.userLogin || 'guest'

  const modules = course.modules.map((m) => {
    const raw = Array.isArray(m.module_tests) ? [...m.module_tests] : []
    const rawSorted = raw.sort((a, b) => (a?.test?.test_seq_no ?? 0) - (b?.test?.test_seq_no ?? 0))

    const resolved = resolveRandomizedTests({
      course,
      moduleId: m.id,
      userKey,
      moduleTestsSorted: rawSorted
    })

    if (resolved.active && resolved.pickedIds) {
      return {
        ...m,
        module_tests: filterModuleTestsByPickedIds(rawSorted, resolved.pickedIds)
      }
    }

    return { ...m, module_tests: rawSorted }
  })

  return { ...course, modules }
}

function syncFilteredResultsCourse() {
  const base = baseResultsCourse.value || globalStore.currentCourse.course
  resultsCourse.value = buildResultsCourseFilteredByLocalStorage(base)
}

const updateModulesWithSummary = () => {
  const course = resultsCourse.value || globalStore.currentCourse.course
  modulesWithSummary.value = (course.modules || [])
    .filter(module => module.show_in_statistics)
    .map(module => {
      const totalTests = module.module_tests.length;
      const totalCorrect = module.module_tests.reduce(
        (acc, test) => acc + (parseFloat(test.summary) || 0),
        0
      );

      return {
        ...module,
        summary: totalTests > 0
          ? `${(totalCorrect / totalTests).toFixed(1)}%`
          : 'Нет данных'
      };
    });
};

const tryLoadFullCourseForResults = async () => {
  try {
    const courseId = globalStore?.currentCourse?.course?.id
    if (!courseId) return
    const res = await scenarious.getCourse(courseId)
    const fullCourse = res?.data?.data?.course
    if (fullCourse && Array.isArray(fullCourse.modules)) {
      baseResultsCourse.value = fullCourse
      syncFilteredResultsCourse()
      updateModulesWithSummary()
    }
  } catch (e) {
    // если эндпоинт без group/division не доступен — остаёмся на store-версии
  }
}

const toggleModule = (moduleId) => {
  const module = modulesWithSummary.value.find(m => m.id === moduleId)
  if (module) {
    module.showResults = !module.showResults
  }
}

const getGroup = async () => {
  try {
    const response = await statistics.getGroup()
    groups.value = response.data.data.groups[0]
  } catch (error) {
    console.error(error)
  }
}

const getTotalSummary = async () => {
  try {
    console.log('[CourseResults] getTotalSummary:start', {
      courseId: globalStore?.currentCourse?.course?.id,
      modulesCount: globalStore?.currentCourse?.course?.modules?.length
    })
    const response = await statistics.getSummary();
    const testResults = response.data.data;
    console.log('[CourseResults] getSummary:response', {
      status: response?.status,
      totalResults: Array.isArray(testResults) ? testResults.length : 'not-array',
      sample: Array.isArray(testResults) ? testResults.slice(0, 5) : testResults
    })

    const summaries = testResults.reduce((acc, test) => {
      if (test.is_complete) {
        const total = test.right_answers + test.wrong_answers;
        acc[test.test_id] = total > 0 ? ((test.right_answers / total) * 100).toFixed(1) : "0";
      }
      return acc;
    }, {});
    console.log('[CourseResults] summaries:computed', summaries)

    const base = baseResultsCourse.value || globalStore.currentCourse.course
    const filtered = buildResultsCourseFilteredByLocalStorage(base)

    const updatedModules = (filtered.modules || []).map(module => ({
      ...module,
      module_tests: (module.module_tests || []).map(test => ({
        ...test,
        summary: summaries[test.test_id] || 'Нет данных'
      }))
    }))
    resultsCourse.value = { ...filtered, modules: updatedModules }
    console.log('[CourseResults] modules:test-summary-match', updatedModules.map(module => ({
      moduleId: module.id,
      moduleName: module.name,
      show_in_statistics: module.show_in_statistics,
      tests: (module.module_tests || []).map(test => ({
        test_id: test.test_id,
        test_seq_no: test.test_seq_no,
        summary: test.summary
      }))
    })))

    updateModulesWithSummary();
    console.log('[CourseResults] modulesWithSummary:updated', modulesWithSummary.value.map(module => ({
      moduleId: module.id,
      moduleName: module.name,
      moduleSummary: module.summary,
      testsCount: module.module_tests?.length
    })))

  } catch (error) {
    console.error('[CourseResults] getTotalSummary:error', error);
  }
};

watch(() => globalStore.currentCourse.course.modules, () => {
  baseResultsCourse.value = globalStore.currentCourse.course
  syncFilteredResultsCourse()
  updateModulesWithSummary()
  tryLoadFullCourseForResults()
}, { deep: true })

onMounted(() => {
  getTotalSummary()
  getGroup()
  baseResultsCourse.value = globalStore.currentCourse.course
  syncFilteredResultsCourse()
  updateModulesWithSummary()
  tryLoadFullCourseForResults()
})
</script>

<style scoped lang="scss">
.course-results-page {
  width: 100%;
  min-height: 100vh;
  background: var(--surface);
  font-family: var(--font-ui);
}

.course-results-page__header {
  background: var(--card);
  border-bottom: 1px solid var(--border);
  padding: 28px 0 24px;
}

.course-results-page__header-inner {
  max-width: 900px;
  margin: 0 auto;
  padding: 0 24px;
}

.crp-breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-family: var(--font-ui);
  font-size: 12px;
  color: var(--mute);
}

.crp-breadcrumb__link {
  color: var(--primary);
  text-decoration: none;
  font-weight: 500;
  transition: opacity var(--motion-fast);

  &:hover { opacity: 0.75; }
}

.crp-breadcrumb__current {
  color: var(--mute);
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 280px;
}

.crp-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 8px;
}

.crp-title {
  margin: 0;
  font-family: var(--font-display);
  font-size: 26px;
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
  transition: background var(--motion-fast), border-color var(--motion-fast);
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
  max-width: 900px;
  margin: 0 auto;
  padding: 28px 24px 48px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.crp-empty {
  text-align: center;
  padding: 64px 24px;
  color: var(--mute);
}

.crp-empty__icon {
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
  cursor: pointer;
  transition: border-color var(--motion-fast), box-shadow var(--motion-fast);

  &:hover {
    border-color: rgba(14, 116, 144, 0.3);
    box-shadow: var(--shadow-md);
  }
}

.module-card__header {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 20px;
}

.module-card__icon-wrap {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-primary-50);
  border-radius: 10px;
  color: var(--primary);
  border: 1px solid var(--color-primary-100);
}

.module-card__info {
  flex: 1;
  min-width: 0;
}

.module-card__name {
  margin: 0 0 4px;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: var(--fs-lg);
  color: var(--text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.module-card__score {
  display: flex;
  align-items: center;
  gap: 6px;
}

.module-card__score-label {
  font-size: var(--fs-sm);
  color: var(--mute);
}

.module-card__score-value {
  font-size: var(--fs-sm);
  font-weight: 700;
  color: var(--text);

  &--success { color: var(--success); }
  &--warning { color: var(--warning); }
  &--danger { color: var(--destructive); }
}

.module-card__toggle {
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  background: var(--surface);
  color: var(--mute);
  transition: background var(--motion-fast), transform var(--motion-fast), color var(--motion-fast);

  &--open {
    transform: rotate(180deg);
    background: var(--color-primary-50);
    color: var(--primary);
  }
}

.module-card__results {
  border-top: 1px solid var(--border);
  background: var(--surface);
  padding: 4px 0;
}

@media (max-width: 768px) {
  .course-results-page__header { padding: 18px 0 14px; }
  .crp-title { font-size: 20px; }
  .course-results-page__body { padding: 16px 16px 40px; }
  .module-card__header { padding: 14px 16px; gap: 10px; }
  .module-card__name { font-size: var(--fs-md); }
  .crp-breadcrumb__current { max-width: 160px; }
}
</style>
