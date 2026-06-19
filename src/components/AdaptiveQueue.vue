<template lang="pug">
.course-learning
  CourseLearningHeader(
    :title="course?.title || ''"
    :subtitle="course?.description || ''"
    :progress-percent="progressPercent"
    :compact="globalStore.isMobile"
  )

  .browse-bar(v-if="browsingMaterial")
    button.browse-bar__back(@click="browsingMaterial = null")
      svg(width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round")
        polyline(points="15 18 9 12 15 6")
      | Вернуться к шагу
    span.browse-bar__sep /
    span.browse-bar__title {{ browsingMaterial.title }}

  .course-tabs(v-else)
    button.course-tab(
      v-for="tab in tabs"
      :key="tab.id"
      :class="{ 'course-tab--active': activeTab === tab.id }"
      @click="activeTab = tab.id"
    )
      span.course-tab__label {{ tab.label }}
      span.course-tab__indicator(v-if="activeTab === tab.id")

  .course-tab-content
    .material-step(v-if="browsingMaterial")
      MaterialViewer(
        :material="browsingMaterial"
        :done="true"
        @viewed="() => {}"
      )

    template(v-else)
      .tab-pane(v-if="activeTab === 'current'")
        .empty-state(v-if="!sequence.length")
          .empty-state__icon
            svg(width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round")
              path(d="M4 19.5A2.5 2.5 0 016.5 17H20")
              path(d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z")
          p.empty-state__text Нет доступных шагов.

        .all-complete(v-else-if="allComplete")
          .all-complete__icon
            svg(width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round")
              path(d="M22 11.08V12a10 10 0 11-5.93-9.14")
              polyline(points="22 4 12 14.01 9 11.01")
          h2.all-complete__title Поздравляем!
          p.all-complete__text Вы успешно прошли все шаги курса
          p.all-complete__sub Все материалы и тесты завершены

        transition(v-else name="step-replace" mode="out-in")
          //- Материал
          .material-step(
            v-if="currentStep && currentStep.kind === 'material'"
            :key="'mat-' + currentStep.index"
          )
            MaterialViewer(
              v-if="currentStep.materialData"
              :material="currentStep.materialData"
              :done="currentStep.done"
              @viewed="onMaterialViewed"
            )
            .material-loading(v-else) Материал не найден

          //- Доработка
          ActiveStepCard(
            v-else-if="currentStep && currentStep.kind === 'test' && activeRemedial && testsById[activeRemedial.test_id]"
            :key="'remedial-' + activeRemedial.test_id"
            :step-index="currentStep.index"
            :total-steps="totalSteps"
            :title="testsById[activeRemedial.test_id].name"
            :description="testsById[activeRemedial.test_id].text_body"
            :image-url="testsById[activeRemedial.test_id].image_url_1"
            kind="test"
            :locked="false"
            :done="activeRemedial.done"
            :cta-label="activeRemedial.bestPercent != null ? 'Начать заново' : 'Начать'"
            :cta-disabled="false"
            @action="startTest(testsById[activeRemedial.test_id])"
          )

          //- Основной тест
          ActiveStepCard(
            v-else-if="currentStep && currentStep.kind === 'test' && testsById[currentStep.test_id]"
            :key="stepKey"
            :step-index="currentStep.index"
            :total-steps="totalSteps"
            :title="testsById[currentStep.test_id].name"
            :description="testsById[currentStep.test_id].text_body"
            :image-url="testsById[currentStep.test_id].image_url_1"
            kind="test"
            :locked="!currentStep.unlocked"
            :done="currentStep.done"
            :pass-threshold="currentStep.pass_threshold"
            :cta-label="testButtonText(currentStep)"
            :cta-disabled="!canStartStep(currentStep)"
            @action="startTest(testsById[currentStep.test_id])"
          )

      .tab-pane(v-if="activeTab === 'history'")
        AdaptiveHistory(
          :sequence="sequence"
          :tests-by-id="testsById"
          @retake="onRetake"
        )

  MaterialsLibrary(
    :materials="allMaterials"
    :viewed-ids="viewedMaterialIds"
    :unlocked-ids="unlockedMaterialIds"
    @open="openLibraryMaterial"
  )
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import AdaptiveHistory from '@/components/AdaptiveHistory.vue'
import CourseLearningHeader from '@/components/CourseLearningHeader.vue'
import ActiveStepCard from '@/components/ActiveStepCard.vue'
import MaterialViewer from '@/components/MaterialViewer.vue'
import MaterialsLibrary from '@/components/MaterialsLibrary.vue'
import { useGlobalStore } from '@/stores/globalStore'
import { useLoginInfo } from '@/stores/logInfo'
import scenarious from '@/Services/scenarious'
import { EventBus } from '@/Services/eventBus'
import { buildScenarioGameHashUrl } from '@/utils/scenarioPlayerUrl'
import {
  getAdaptiveConfig,
  buildMaterialsMap,
  computeAdaptiveSequence,
  getViewedMaterialIds,
  markMaterialViewed,
  getCourseResetCounter,
  isSequenceComplete,
} from '@/utils/courseAdaptive'
import { stepTransitionKey } from '@/utils/courseQueue'

const props = defineProps({
  group_id: { type: Number, required: false, default: undefined },
})

const globalStore = useGlobalStore()
const loginInfo = useLoginInfo()

const results = ref([])
const viewedTrigger = ref(0)
const activeTab = ref('current')
const extraTestsById = ref({})
const tabs = [
  { id: 'current', label: 'Активный' },
  { id: 'history', label: 'История' },
]

const course = computed(() => globalStore.currentCourse?.course)
const steps = computed(() => getAdaptiveConfig(course.value)?.steps || [])
const materialsMap = computed(() => buildMaterialsMap(course.value))

const testsById = computed(() => {
  const map = { ...extraTestsById.value }
  for (const m of course.value?.modules || []) {
    for (const mt of m.module_tests || []) {
      if (mt?.test?.id) map[mt.test.id] = mt.test
    }
  }
  return map
})

async function loadMissingTests() {
  const needed = new Set()
  for (const step of steps.value) {
    if (step.kind !== 'test') continue
    if (step.test_id) needed.add(step.test_id)
    for (const rid of step.remedial_test_ids || []) needed.add(rid)
  }
  const map = testsById.value
  const missing = [...needed].filter((id) => !map[id] && !extraTestsById.value[id])
  if (!missing.length) return
  const fetched = {}
  await Promise.all(missing.map(async (id) => {
    try {
      const res = await scenarious.getSingleScenarious(id)
      const test = res?.data?.data || res?.data
      if (test?.id) fetched[test.id] = test
    } catch { /* ignore individual failures */ }
  }))
  if (Object.keys(fetched).length) {
    extraTestsById.value = { ...extraTestsById.value, ...fetched }
  }
}

watch(steps, loadMissingTests, { immediate: true })

const sequence = computed(() => {
  void viewedTrigger.value
  const courseId = course.value?.id
  const rc = getCourseResetCounter(course.value)
  const viewed = getViewedMaterialIds(courseId, loginInfo.userLogin, rc)
  return computeAdaptiveSequence({
    steps: steps.value,
    courseId,
    results: results.value,
    viewedMaterialIds: viewed,
    materialsMap: materialsMap.value,
  })
})

const allComplete = computed(() => isSequenceComplete(sequence.value))
const totalSteps = computed(() => sequence.value.length)
const totalCompleted = computed(() => sequence.value.filter((s) => s.done).length)
const progressPercent = computed(() =>
  totalSteps.value > 0 ? (totalCompleted.value / totalSteps.value) * 100 : 0
)

const currentStep = computed(() => {
  if (!Array.isArray(sequence.value)) return null
  return sequence.value.find((s) => s.unlocked && !s.done) || null
})

const stepKey = computed(() => stepTransitionKey(currentStep.value))

const activeRemedial = computed(() => {
  if (!currentStep.value || currentStep.value.kind !== 'test') return null
  const items = currentStep.value?.remedialItems || []
  return items.find((r) => !r.done) || null
})

function onMaterialViewed(localId) {
  const courseId = course.value?.id
  const rc = getCourseResetCounter(course.value)
  markMaterialViewed(courseId, loginInfo.userLogin, localId, rc)
  viewedTrigger.value += 1
}

const allMaterials = computed(() => course.value?.body?.materials || [])

const viewedMaterialIds = computed(() => {
  void viewedTrigger.value
  const rc = getCourseResetCounter(course.value)
  return getViewedMaterialIds(course.value?.id, loginInfo.userLogin, rc)
})

const unlockedMaterialIds = computed(() =>
  sequence.value
    .filter((s) => s.kind === 'material' && (s.done || s.unlocked))
    .map((s) => String(s.material_local_id || s.local_id || ''))
    .filter(Boolean)
)

const browsingMaterial = ref(null)
function openLibraryMaterial(m) {
  browsingMaterial.value = m
}

function statusFor(testId) {
  return globalStore.currentCourse?.statuses?.test_status?.[testId] ?? 0
}

function attemptCount(testId) {
  const courseId = course.value?.id
  return results.value.filter(
    (s) => Number(s?.course_id) === Number(courseId) && Number(s?.test_id) === Number(testId)
  ).length
}

function testButtonText(item) {
  if (!item.unlocked) return 'Шаг заблокирован'
  if (item.done) return 'Завершён'
  return statusFor(item.test_id) > 0 || item.bestPercent != null ? 'Начать заново' : 'Начать тест'
}

function canStartStep(item) {
  if (!item.unlocked || item.done) return false
  const label = testButtonText(item)
  return label === 'Начать' || label === 'Начать заново' || label === 'Начать тест'
}

function testLink(test) {
  const courseId = course.value?.id
  const division_id = globalStore.divisionId
  if (Number(test.test_type_id) === 11) {
    const params = new URLSearchParams({
      is_platform: 'true',
      group_id: props.group_id || '',
      division_id: division_id || '',
      course_id: courseId || '',
      test_id: test.id || '',
    })
    return `${test.external_url}#/test?${params.toString()}`
  }
  return buildScenarioGameHashUrl(test.id, {
    group_id: props.group_id,
    division_id,
    course_id: courseId,
  })
}

async function startTest(test) {
  await globalStore.openScenario(testLink(test))
}

function onRetake(testId) {
  const test = testsById.value[testId]
  if (!test) return
  activeTab.value = 'current'
  startTest(test)
}

async function loadResults() {
  try {
    const res = await scenarious.getResults()
    results.value = Array.isArray(res?.data?.data) ? res.data.data : []
  } catch {
    results.value = []
  }
}

const onCloseScenario = async () => { await loadResults() }
EventBus.on('close-scenario', onCloseScenario)
onUnmounted(() => EventBus.off('close-scenario', onCloseScenario))

onMounted(async () => { await loadResults() })
</script>

<style scoped lang="scss">
.course-learning {
  width: 100%;
  min-height: 100%;
  background: var(--surface);
  font-family: var(--font-ui);
}

/* ── Tabs ── */
.course-tabs {
  display: flex;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
  background: var(--card);
  border-bottom: 1px solid var(--border);
  gap: 4px;
}

.course-tab {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 14px 22px;
  border: none;
  background: transparent;
  font-family: var(--font-display);
  font-weight: 500;
  font-size: var(--fs-md);
  color: var(--mute);
  cursor: pointer;
  transition: color var(--motion-fast);
  min-height: 48px;

  &:hover { color: var(--primary); }

  &--active {
    color: var(--primary);
    font-weight: 700;

    .course-tab__indicator {
      position: absolute;
      bottom: 0;
      left: 22px;
      right: 22px;
      height: 3px;
      background: var(--primary);
      border-radius: 2px 2px 0 0;
    }
  }
}

.course-tab__label {
  position: relative;
  z-index: 1;
}

.course-tab-content {
  background: var(--surface);
}

/* ── Empty / Complete ── */
.empty-state, .all-complete {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 72px 24px;
  text-align: center;
  max-width: 1200px;
  margin: 0 auto;
}

.empty-state__icon {
  color: var(--mute);
  margin-bottom: 16px;
  opacity: 0.6;
}

.empty-state__text {
  margin: 0;
  font-size: var(--fs-lg);
  color: var(--mute);
}

.all-complete {
  background: linear-gradient(160deg, rgba(5,150,105,0.07) 0%, rgba(167,243,208,0.06) 100%);
  border-radius: var(--radius-lg);
  margin: 32px auto;
  max-width: 560px;
  border: 1px solid rgba(5,150,105,0.15);
}

.all-complete__icon {
  color: var(--success);
  margin-bottom: 16px;
}

.all-complete__title {
  margin: 0 0 12px;
  font-family: var(--font-display);
  font-weight: 800;
  font-size: var(--fs-xxl);
  color: var(--success);
  letter-spacing: -0.02em;
}

.all-complete__text {
  margin: 0 0 8px;
  font-size: var(--fs-lg);
  color: var(--success);
  font-weight: 500;
}

.all-complete__sub {
  margin: 0;
  font-size: var(--fs-md);
  color: var(--success);
  opacity: 0.75;
}

/* ── Material ── */
.material-step {
  max-width: 1200px;
  margin: 0 auto;
  padding: 28px 24px;
  animation: fadeIn var(--motion-normal) ease;
}

.material-loading {
  padding: 48px;
  text-align: center;
  color: var(--mute);
  font-size: var(--fs-md);
}

/* ── Browse Bar ── */
.browse-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 24px;
  background: var(--card);
  border-bottom: 1px solid var(--border);
  max-width: 100%;
}

.browse-bar__back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px 7px 10px;
  border: 1.5px solid var(--border);
  border-radius: var(--radius-md);
  background: var(--card);
  color: var(--primary);
  font-family: var(--font-display);
  font-weight: 500;
  font-size: var(--fs-sm);
  cursor: pointer;
  white-space: nowrap;
  transition: background var(--motion-fast), border-color var(--motion-fast);
  flex-shrink: 0;

  &:hover {
    background: var(--color-primary-50);
    border-color: var(--primary);
  }
}

.browse-bar__sep {
  color: var(--mute);
  font-size: 16px;
  flex-shrink: 0;
}

.browse-bar__title {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: var(--fs-md);
  color: var(--text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}

/* ── Transitions ── */
.step-replace-enter-active,
.step-replace-leave-active {
  transition: opacity var(--motion-normal) ease, transform var(--motion-normal) ease;
}

.step-replace-enter-from,
.step-replace-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (max-width: 768px) {
  .course-tabs { padding: 0 12px; }
  .course-tab { padding: 12px 16px; font-size: 13px; }
  .course-tab--active .course-tab__indicator { left: 16px; right: 16px; }
  .material-step { padding: 16px; }
  .browse-bar { padding: 10px 12px; gap: 8px; }
  .browse-bar__back { padding: 6px 10px 6px 8px; font-size: 12px; }
  .browse-bar__title { font-size: 13px; }
}
</style>
