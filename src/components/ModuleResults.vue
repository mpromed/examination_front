<template lang="pug">
.module-results-wrapper
    div(v-for="(item, testIndex) in moduleTestsForResults" :key="item.id ?? item.test_id ?? testIndex")
        UserResults(:testInfo="item.test" 
                    :showStats="item.show_in_statistics" 
                    :detailedStats="item.need_track_stats"
                    :group_id="props.group_id" v-if="!props.isReporter"
                    :preloadPriority="testIndex"
                    :summary="item.summary"
                    :summaryCounts="item.summaryCounts"
                    @update:summary="updateSummary([$event, item.id])")

        TestResults(:name="item.name" 
                    :test_id="item.test_id"
                    :showStats="item.show_in_statistics"
                    :detailedStats="item.need_track_stats" 
                    :course_id="props.course.id" 
                    :division_id="props.division_id"
                    :group_id="props.group_id" v-if="props.isReporter && !props.login")

        AdminUserResults(:testInfo="item.test" 
                        :showStats="item.show_in_statistics"
                        :detailedStats="item.need_track_stats" 
                        :course_id="props.course.id" 
                        :group_id="props.group_id" 
                        :login="props.login" v-if="props.isReporter && props.login"
                        :summary="item.summary"
                        @update:summary="updateSummary([$event, item.id])")

</template>

<script setup>
import { computed, defineAsyncComponent, ref, watch, onMounted } from 'vue'
import UserResults from "@/components/UserResults.vue";
import TestResults from "@/components/Admin/TestResults.vue";
import AdminUserResults from "@/components/Admin/AdminUserResults.vue";
import scenarious from '@/Services/scenarious'
import {useGlobalStore} from '@/stores/globalStore'
import { Plus, Minus, Delete, Top, Bottom, ArrowUpBold, ArrowDownBold } from '@element-plus/icons-vue'
import { useRoute } from 'vue-router'
import { useLoginInfo } from '@/stores/logInfo'
import { resolveRandomizedTests, filterModuleTestsByPickedIds } from '@/utils/courseRandomization'

const route = useRoute()
const globalStore = useGlobalStore()
const loginInfo = useLoginInfo()
// const props = defineProps(['module_id', 'course', 'isReporter'])
// preFiltered — список тестов уже собран вызывающим (страница результатов студента
// добавляет к выбранным кейсам пройденные доработки). Тогда второй раз резать его
// рандомизацией нельзя: доработки из неё не попадают в выбор и просто исчезнут.
const props = defineProps(['module_id', 'division_id', 'course', 'group_id', 'login', 'isReporter', 'preFiltered'])

// Именно computed, а не ref: страница результатов пересобирает объект курса, когда
// догружает проценты по сессиям. Снимок, взятый один раз при создании компонента,
// оставался без процентов — и строка теста выходила пустой.
const moduleInfo = computed(() => props.course?.modules?.find((item) => item.id == props.module_id))

/**
 * В статистике запрашиваем user/answers только для тех test_id, которые реально выбраны рандомизацией в конструкторе.
 * Иначе в фоне дергаются «невыбранные» сценарии и засоряют сеть/логи.
 */
const moduleTestsForResults = computed(() => {
  const course = props.course
  const moduleId = props.module_id
  const list = moduleInfo.value?.module_tests
  if (!course || !moduleId || !Array.isArray(list)) return Array.isArray(list) ? list : []

  if (props.preFiltered) return list

  const userKey = loginInfo.userLogin || 'guest'
  const resolved = resolveRandomizedTests({
    course,
    moduleId,
    userKey,
    moduleTestsSorted: list,
  })
  if (resolved.active && resolved.pickedIds) {
    return filterModuleTestsByPickedIds(list, resolved.pickedIds)
  }
  return list
})

const updateSummary = ([newSummary, id]) => {
    const inModule = moduleInfo.value?.module_tests?.find((item) => item.id == id)
    if (inModule) inModule.summary = newSummary
    const inStore = globalStore.currentCourse?.course?.modules
        ?.find((item) => item.id == props.module_id)?.module_tests
        ?.find((item) => item.id == id)
    if (inStore) inStore.summary = newSummary
}


// const moduleInfo = globalStore.currentCourse.course.modules.find((item) => item.id == props.module_id)

</script>
<style>
.module-results-wrapper{
    width: 76vw;
}
</style>