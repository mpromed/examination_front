<template lang="pug">
.course-learning
  CourseLearningHeader(
    :title="course?.title || ''"
    :subtitle="course?.description || ''"
    :completed="totalCompleted"
    :total-steps="totalSteps"
    :progress-percent="progressPercent"
    :compact="globalStore.isMobile"
  )

  .course-tabs
    button.course-tab(
      v-for="tab in tabs"
      :key="tab.id"
      :class="{ 'course-tab--active': activeTab === tab.id }"
      @click="activeTab = tab.id"
    ) {{ tab.label }}

  .course-tab-content
    .tab-pane(v-if="activeTab === 'current'")
      .empty-state(v-if="!sequence.length")
        .empty-state__icon 📚
        p.empty-state__text Нет доступных шагов.

      .all-complete(v-else-if="allComplete")
        .all-complete__icon 🎉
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
          :total-steps="totalTestSteps"
          :title="testsById[activeRemedial.test_id].name"
          :description="testsById[activeRemedial.test_id].text_body"
          :image-url="testsById[activeRemedial.test_id].image_url_1"
          kind="test"
          :locked="false"
          :done="activeRemedial.done"
          :best-percent="activeRemedial.bestPercent"
          :attempts="attemptCount(activeRemedial.test_id)"
          :completed="totalCompleted"
          :progress-percent="progressPercent"
          :cta-label="activeRemedial.bestPercent != null ? 'Начать заново' : 'Начать'"
          :cta-disabled="false"
          :requirement-text="''"
          @action="startTest(testsById[activeRemedial.test_id])"
        )

        //- Основной тест
        ActiveStepCard(
          v-else-if="currentStep && currentStep.kind === 'test' && testsById[currentStep.test_id]"
          :key="stepKey"
          :step-index="currentStep.index"
          :total-steps="totalTestSteps"
          :title="testsById[currentStep.test_id].name"
          :description="testsById[currentStep.test_id].text_body"
          :image-url="testsById[currentStep.test_id].image_url_1"
          kind="test"
          :locked="!currentStep.unlocked"
          :done="currentStep.done"
          :pass-threshold="currentStep.pass_threshold"
          :best-percent="currentStep.bestPercent"
          :attempts="attemptCount(currentStep.test_id)"
          :completed="totalCompleted"
          :progress-percent="progressPercent"
          :cta-label="testButtonText(currentStep)"
          :cta-disabled="!canStartStep(currentStep)"
          :requirement-text="requirementText(currentStep)"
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

  el-dialog(
    v-model="libraryDialog"
    :title="libraryMaterial?.title || 'Материал'"
    :width="globalStore.isMobile ? '96%' : '80%'"
    align-center
    destroy-on-close
    class="material-dialog"
  )
    MaterialViewer(
      v-if="libraryMaterial"
      :material="libraryMaterial"
      :done="true"
      hide-title
      @viewed="() => {}"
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

// Адаптивные шаги могут ссылаться на test_id, отсутствующие в module_tests
// (например, после копирования курса). Догружаем недостающие тесты.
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
  const viewed = getViewedMaterialIds(courseId, loginInfo.userLogin)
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

// Первый незавершённый разблокированный шаг (любого типа)
const currentStep = computed(() => {
  if (!Array.isArray(sequence.value)) return null
  return sequence.value.find((s) => s.unlocked && !s.done) || null
})

const totalTestSteps = computed(() => sequence.value.filter((s) => s.kind === 'test').length)
const stepKey = computed(() => stepTransitionKey(currentStep.value))

const activeRemedial = computed(() => {
  if (!currentStep.value || currentStep.value.kind !== 'test') return null
  const items = currentStep.value?.remedialItems || []
  return items.find((r) => !r.done) || null
})

function onMaterialViewed(localId) {
  const courseId = course.value?.id
  markMaterialViewed(courseId, loginInfo.userLogin, localId)
  viewedTrigger.value += 1
}

// Все материалы курса (плоский список) — для нижней библиотеки.
const allMaterials = computed(() => course.value?.body?.materials || [])

const viewedMaterialIds = computed(() => {
  void viewedTrigger.value
  return getViewedMaterialIds(course.value?.id, loginInfo.userLogin)
})

const unlockedMaterialIds = computed(() =>
  sequence.value
    .filter((s) => s.kind === 'material' && (s.done || s.unlocked))
    .map((s) => String(s.material_local_id || s.local_id || ''))
    .filter(Boolean)
)

const libraryDialog = ref(false)
const libraryMaterial = ref(null)
function openLibraryMaterial(m) {
  libraryMaterial.value = m
  libraryDialog.value = true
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

function requirementText(step) {
  if (step.kind !== 'test') return ''
  if (step.bestPercent != null) {
    return `Ваш результат: ${Math.round(step.bestPercent)}% (требуется ≥ ${step.pass_threshold}%)`
  }
  return `Требуется минимум ${step.pass_threshold}% для перехода`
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
  background: var(--background);
  font-family: var(--font-ui);
}

.course-tabs {
  display: flex;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
  border-bottom: 1px solid var(--border);
  background: var(--card);
  gap: 8px;
}

.course-tab {
  position: relative;
  padding: 14px 20px;
  border: none;
  background: transparent;
  font-family: var(--font-display);
  font-weight: 500;
  font-size: var(--fs-md);
  color: var(--mute);
  cursor: pointer;
  transition: color var(--motion-fast);
  min-height: 44px;
  border-radius: var(--radius-md) var(--radius-md) 0 0;

  &:hover { color: var(--primary); background: rgba(37, 99, 235, 0.04); }

  &--active {
    color: var(--primary);
    font-weight: 700;
    &::after {
      content: '';
      position: absolute;
      bottom: 0; left: 0; right: 0;
      height: 3px;
      background: var(--primary);
      border-radius: 2px 2px 0 0;
    }
  }
}

.course-tab-content { background: var(--background); }

.empty-state, .all-complete {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 56px 24px;
  text-align: center;
  max-width: 1200px;
  margin: 0 auto;
}

.empty-state__icon, .all-complete__icon { font-size: 48px; margin-bottom: 12px; }
.empty-state__text { margin: 0; font-size: var(--fs-lg); color: var(--mute); }

.all-complete {
  background: linear-gradient(180deg, rgba(16,185,129,0.08), rgba(167,243,208,0.08));
  border-radius: var(--radius-lg);
  margin: 24px auto;
  max-width: 600px;
  border: 1px solid rgba(16,185,129,0.15);
}
.all-complete__title { margin: 0 0 12px; font-family: var(--font-display); font-weight: 700; font-size: var(--fs-xxl); color: var(--success); }
.all-complete__text  { margin: 0 0 8px; font-size: var(--fs-lg); color: var(--success); }
.all-complete__sub   { margin: 0; font-size: var(--fs-md); color: var(--success); opacity: 0.85; }

/* Материал */
.material-step {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
  animation: fadeIn var(--motion-normal) ease;
}
.material-loading {
  padding: 48px;
  text-align: center;
  color: var(--mute);
  font-size: var(--fs-md);
}

.step-replace-enter-active,
.step-replace-leave-active { transition: opacity var(--motion-normal) ease, transform var(--motion-normal) ease; }
.step-replace-enter-from,
.step-replace-leave-to { opacity: 0; transform: translateY(12px); }

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
}

@media (max-width: 768px) {
  .course-tabs { padding: 0 12px; }
  .course-tab { padding: 12px 16px; font-size: 13px; }
  .material-step { padding: 16px; }
}
</style>
