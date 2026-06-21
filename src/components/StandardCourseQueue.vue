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

  .course-tabbar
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

      transition(v-else name="step-replace" mode="out-in")
        //- Материал — данные хранятся inline в шаге (materialData), API не нужен
        .material-step(
          v-if="currentStep && currentStep.kind === 'material'"
          :key="stepKey"
        )
          MaterialViewer(
            v-if="currentStep.materialData"
            :material="currentStep.materialData"
            :done="currentStep.done"
            @viewed="onMaterialViewed"
          )
          .material-loading(v-else) Материал не найден

        //- Тест
        ActiveStepCard(
          v-else-if="currentStep && currentTest"
          :key="stepKey"
          :step-index="currentStep.index"
          :total-steps="totalSteps"
          :title="currentTest.name"
          :description="currentTest.text_body"
          :image-url="currentTest.image_url_1"
          kind="test"
          :locked="!currentStep.unlocked"
          :done="currentStep.done"
          :best-percent="currentStep.bestPercent"
          :attempts="currentStep.attempts"
          :completed="totalCompleted"
          :progress-percent="progressPercent"
          :cta-label="testButtonText(currentStep)"
          :cta-disabled="!canStartTest(currentStep)"
          :requirement-text="currentStep.moduleTitle ? `Модуль: ${currentStep.moduleTitle}` : ''"
          @action="startTest(currentTest)"
        )

    .tab-pane(v-if="activeTab === 'history'")
      AdaptiveHistory(:sequence="sequence" :tests-by-id="testsById")

  MaterialsLibrary(
    :materials="allMaterials"
    :viewed-ids="viewedMaterialIds"
    :unlocked-ids="unlockedMaterialIds"
    @open="openLibraryMaterial"
  )

  Dialog(
    v-model:visible="libraryDialog"
    :header="libraryMaterial?.title || 'Материал'"
    modal
    :style="{ width: globalStore.isMobile ? '96vw' : '80vw' }"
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
import { ref, computed, onMounted, onUnmounted } from 'vue'
import Dialog from 'primevue/dialog'
import CourseLearningHeader from '@/components/CourseLearningHeader.vue'
import ActiveStepCard from '@/components/ActiveStepCard.vue'
import AdaptiveHistory from '@/components/AdaptiveHistory.vue'
import MaterialViewer from '@/components/MaterialViewer.vue'
import MaterialsLibrary from '@/components/MaterialsLibrary.vue'
import { useGlobalStore } from '@/stores/globalStore'
import { useLoginInfo } from '@/stores/logInfo'
import scenarious from '@/Services/scenarious'
import { EventBus } from '@/Services/eventBus'
import { buildScenarioGameHashUrl } from '@/utils/scenarioPlayerUrl'
import {
  computeStandardSequence,
  isStandardSequenceComplete,
  getViewedStandardMaterials,
  markStandardMaterialViewed,
  getCourseResetCounter,
} from '@/utils/standardCourseSequence'
import { getCurrentStep, stepTransitionKey } from '@/utils/courseQueue'
import { isUniformScenarioButtonsForUserLogin } from '@/utils/courseRandomization'

const props = defineProps({
  group_id: { type: Number, required: false, default: undefined },
})

const globalStore = useGlobalStore()
const loginInfo = useLoginInfo()

const results = ref([])
const viewedTrigger = ref(0)
const activeTab = ref('current')

const tabs = [
  { id: 'current', label: 'Активный' },
  { id: 'history', label: 'История' },
]

const course = computed(() => globalStore.currentCourse?.course)

const testsById = computed(() => {
  const map = {}
  for (const m of course.value?.modules || []) {
    for (const mt of m.module_tests || []) {
      if (mt?.test?.id) map[mt.test.id] = mt.test
    }
  }
  return map
})

const sequence = computed(() => {
  void viewedTrigger.value
  const c = course.value
  if (!c) return []
  const rc = getCourseResetCounter(c)
  const viewed = getViewedStandardMaterials(c.id, loginInfo.userLogin, rc)
  return computeStandardSequence({
    course: c,
    testStatuses: globalStore.currentCourse?.statuses?.test_status || {},
    moduleStatuses: globalStore.currentCourse?.statuses?.module_status || {},
    results: results.value,
    viewedMaterials: viewed,
  })
})

const totalSteps = computed(() => sequence.value.length)
const totalCompleted = computed(() => sequence.value.filter((s) => s.done).length)
const progressPercent = computed(() =>
  totalSteps.value > 0 ? (totalCompleted.value / totalSteps.value) * 100 : 0
)
const allComplete = computed(() => isStandardSequenceComplete(sequence.value))

const currentStep = computed(() => getCurrentStep(sequence.value))
const stepKey = computed(() => stepTransitionKey(currentStep.value))

const currentTest = computed(() => {
  if (!currentStep.value || currentStep.value.kind !== 'test') return null
  return testsById.value[currentStep.value.test_id] || null
})

// Адаптер: шаг материала → объект для MaterialViewer
const currentStepAsMaterial = computed(() => {
  const s = currentStep.value
  if (!s || s.kind !== 'material') return null
  return {
    id: s.local_id,
    kind: s.material_kind,
    url: s.url,
    title: s.title,
    description: s.description,
  }
})

function onMaterialViewed(localId) {
  const c = course.value
  if (!c) return
  const rc = getCourseResetCounter(c)
  markStandardMaterialViewed(c.id, loginInfo.userLogin, localId, rc)
  viewedTrigger.value += 1
}

// Все материалы курса (плоский список) — для нижней библиотеки.
const allMaterials = computed(() => course.value?.body?.materials || [])

const viewedMaterialIds = computed(() => {
  void viewedTrigger.value
  const c = course.value
  if (!c) return []
  const rc = getCourseResetCounter(c)
  return [...getViewedStandardMaterials(c.id, loginInfo.userLogin, rc)]
})

// Материалы, разблокированные текущей последовательностью (done или unlocked).
const unlockedMaterialIds = computed(() =>
  sequence.value
    .filter((s) => s.kind === 'material' && (s.done || s.unlocked))
    .map((s) => String(s.local_id))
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

function testButtonText(step) {
  const uniform = isUniformScenarioButtonsForUserLogin(loginInfo.userLogin)
  if (uniform) return 'Начать'
  if (!step.unlocked) return 'Пройдите предыдущий'
  if (step.done) return 'Завершён'
  return statusFor(step.test_id) > 0 || step.bestPercent != null ? 'Начать заново' : 'Начать'
}

function canStartTest(step) {
  if (!step.unlocked || step.done) return false
  const label = testButtonText(step)
  return label === 'Начать' || label === 'Начать заново'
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

async function loadResults() {
  try {
    const res = await scenarious.getResults()
    results.value = Array.isArray(res?.data?.data) ? res.data.data : []
  } catch {
    results.value = []
  }
}

const onCloseScenario = async () => {
  await loadResults()
}
EventBus.on('close-scenario', onCloseScenario)
onUnmounted(() => EventBus.off('close-scenario', onCloseScenario))

onMounted(loadResults)
</script>

<style scoped lang="scss">
.course-learning {
  width: 100%;
  min-height: 100%;
  background: var(--canvas);
}

.course-tabbar {
  background: var(--card);
  border-bottom: 1px solid var(--border);
}

.course-tabs {
  display: flex;
  gap: 0;
  width: 100%;
  max-width: var(--content-w);
  margin: 0 auto;
  padding: 0 var(--gutter);
}

.course-tab {
  position: relative;
  padding: 15px 22px;
  border: none;
  background: transparent;
  font-family: var(--font-display);
  font-weight: 500;
  font-size: var(--fluid-md);
  color: var(--mute);
  cursor: pointer;
  transition: color var(--motion-fast);
  min-height: 46px;

  &:hover { color: var(--primary); }

  &--active {
    color: var(--primary);
    font-weight: 700;

    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: var(--primary);
      border-radius: 3px 3px 0 0;
    }
  }
}

.course-tab-content { background: transparent; }

.empty-state, .all-complete {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: clamp(48px, 7vw, 96px) var(--gutter);
  text-align: center;
  max-width: var(--content-w);
  margin: 0 auto;
}

.empty-state__icon, .all-complete__icon { font-size: 48px; margin-bottom: 12px; }

.empty-state__text {
  margin: 0;
  font-size: var(--fs-lg);
  color: var(--mute);
}

.all-complete {
  background: linear-gradient(160deg, rgba(5,150,105,0.07), rgba(167,243,208,0.06));
  border: 1px solid rgba(5,150,105,0.15);
  border-radius: var(--radius-lg);
  margin: var(--section-y) auto;
  max-width: 560px;
}

.all-complete__title {
  margin: 0 0 8px;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: var(--fs-xxl);
  color: var(--success);
}

.all-complete__text {
  margin: 0;
  font-size: var(--fs-lg);
  color: var(--success);
}

/* Материал */
.material-step {
  max-width: var(--content-w);
  margin: 0 auto;
  padding: var(--section-y) var(--gutter);
  animation: fadeIn var(--motion-normal) ease;
}

/* Transitions */
.step-replace-enter-active,
.step-replace-leave-active {
  transition: opacity var(--motion-normal) ease, transform var(--motion-normal) ease;
}

.step-replace-enter-from,
.step-replace-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (max-width: 768px) {
  .course-tabs { padding: 0 16px; }
  .course-tab { padding: 12px 14px; font-size: 13px; }
  .material-step { padding: 16px; }
}
</style>
