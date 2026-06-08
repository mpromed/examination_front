<template lang="pug">
.adaptive-wrapper
  .adaptive-empty(v-if="!visibleSteps.length") Нет доступных шагов.
  div(v-for="item in visibleSteps" :key="item.index" class="adaptive-step")
    .adaptive-step-header
      span.adaptive-step-num Шаг {{ item.index + 1 }}
      el-tag(:type="item.kind === 'test' ? 'warning' : 'success'" size="small") {{ item.kind === 'test' ? 'Тест' : 'Материал' }}
      el-tag(v-if="item.done" type="success" size="small" effect="dark") Пройдено

    MaterialViewer(
      v-if="item.kind === 'material' && materialsById[item.material_id]"
      :material="materialsById[item.material_id]"
      :done="item.done"
      @viewed="onMaterialViewed"
    )
    .adaptive-loading(v-else-if="item.kind === 'material'") Загрузка материала…

    template(v-else-if="item.kind === 'test'")
      .adaptive-tests-row
        .adaptive-test-col(v-if="testsById[item.test_id]")
          ScenarioItem(
            :image_url="testsById[item.test_id].image_url_1"
            :text="testsById[item.test_id].text_body"
            :title="testsById[item.test_id].name"
            :buttonText="testButtonText(item)"
            :link="testLink(testsById[item.test_id])"
            :testStatus="statusFor(item.test_id)"
            :can_retest="true"
            :isExternal="Number(testsById[item.test_id].test_type_id) === 11"
          )
          .adaptive-threshold(v-if="item.bestPercent != null") Ваш лучший результат: {{ Math.round(item.bestPercent) }}% (нужно ≥ {{ item.pass_threshold }}%)
          .adaptive-threshold(v-else) Для перехода дальше сдайте тест на ≥ {{ item.pass_threshold }}%
        .adaptive-test-col(v-else) Тест недоступен (не привязан к курсу).

        .adaptive-test-col(
          v-for="rem in (item.remedialItems || [])"
          :key="rem.test_id"
          v-if="testsById[rem.test_id]"
        )
          ScenarioItem(
            :image_url="testsById[rem.test_id].image_url_1"
            :text="testsById[rem.test_id].text_body"
            :title="testsById[rem.test_id].name"
            :buttonText="rem.bestPercent != null ? 'Начать заново' : 'Начать'"
            :link="testLink(testsById[rem.test_id])"
            :testStatus="statusFor(rem.test_id)"
            :can_retest="true"
            :isExternal="Number(testsById[rem.test_id].test_type_id) === 11"
          )

  .adaptive-done(v-if="allComplete") Последовательность пройдена полностью 🎉
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import ScenarioItem from '@/components/ScenarioItem.vue'
import MaterialViewer from '@/components/MaterialViewer.vue'
import { useGlobalStore } from '@/stores/globalStore'
import { useLoginInfo } from '@/stores/logInfo'
import scenarious from '@/Services/scenarious'
import materialsApi from '@/Services/materials'
import { EventBus } from '@/Services/eventBus'
import { buildScenarioGameHashUrl } from '@/utils/scenarioPlayerUrl'
import {
  getAdaptiveConfig,
  computeAdaptiveSequence,
  getViewedMaterialIds,
  markMaterialViewed,
  isSequenceComplete,
} from '@/utils/courseAdaptive'

const props = defineProps({
  group_id: { type: Number, required: false, default: undefined },
})

const globalStore = useGlobalStore()
const loginInfo = useLoginInfo()

const results = ref([])
const materialsById = ref({})
const viewedTrigger = ref(0)

const course = computed(() => globalStore.currentCourse?.course)
const steps = computed(() => getAdaptiveConfig(course.value)?.steps || [])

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
  // зависимость от viewedTrigger, чтобы пересчитываться после отметки «Прочитано»
  void viewedTrigger.value
  const courseId = course.value?.id
  const viewed = getViewedMaterialIds(courseId, loginInfo.userLogin)
  return computeAdaptiveSequence({
    steps: steps.value,
    courseId,
    results: results.value,
    viewedMaterialIds: viewed,
  })
})

const visibleSteps = computed(() => sequence.value.filter((s) => s.unlocked))
const allComplete = computed(() => isSequenceComplete(sequence.value))

function statusFor(testId) {
  return globalStore.currentCourse?.statuses?.test_status?.[testId] ?? 0
}

function testButtonText(item) {
  if (item.remedial) {
    return statusFor(item.test_id) > 0 || item.bestPercent != null ? 'Начать заново' : 'Начать'
  }
  if (item.done) return 'Завершен'
  return statusFor(item.test_id) > 0 || item.bestPercent != null ? 'Начать заново' : 'Начать'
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

async function loadResults() {
  try {
    const res = await scenarious.getResults()
    results.value = Array.isArray(res?.data?.data) ? res.data.data : []
  } catch (e) {
    results.value = []
  }
}

async function loadUnlockedMaterials() {
  for (const s of visibleSteps.value) {
    if (s.kind !== 'material' || materialsById.value[s.material_id]) continue
    try {
      const res = await materialsApi.getMaterial(s.material_id)
      const m = res?.data?.data
      if (m) materialsById.value = { ...materialsById.value, [s.material_id]: m }
    } catch (e) {
      /* материал недоступен — пропускаем */
    }
  }
}

function onMaterialViewed(materialId) {
  markMaterialViewed(course.value?.id, loginInfo.userLogin, materialId)
  viewedTrigger.value += 1
}

const onCloseScenario = async () => {
  await loadResults()
}
EventBus.on('close-scenario', onCloseScenario)
onUnmounted(() => EventBus.off('close-scenario', onCloseScenario))

// Подгружать материалы по мере открытия новых шагов
watch(visibleSteps, () => loadUnlockedMaterials(), { immediate: false })

onMounted(async () => {
  await loadResults()
  await loadUnlockedMaterials()
})
</script>

<style scoped>
.adaptive-wrapper {
  width: 79vw;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 3vh;
  padding-top: 3vh;
}
.adaptive-step {
  border: 1px solid #ebeef5;
  background: rgb(248, 248, 248);
  padding: 16px;
}
.adaptive-step-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
  font-family: 'Open Sans', sans-serif;
  font-weight: 700;
}
.adaptive-step-num {
  font-size: 16px;
}
.adaptive-threshold {
  margin-top: 8px;
  color: #606266;
  font-size: 14px;
}
.adaptive-tests-row {
  display: flex;
  flex-wrap: wrap;
  gap: 2vw;
}
.adaptive-test-col {
  flex: 1 1 0;
  min-width: 280px;
}
.adaptive-loading {
  color: #909399;
  padding: 12px 0;
}
.adaptive-done {
  text-align: center;
  font-weight: 700;
  color: #00532d;
  padding: 3vh 0;
}
.adaptive-empty {
  text-align: center;
  color: #909399;
  padding: 4vh 0;
}
</style>
