<template lang="pug">
div(v-if="globalStore.currentCourse && !globalStore.scenarioIsOpen")
    .course-wrapper 
        .section-title(v-if="!globalStore.isMobile") Курс {{ globalStore.currentCourse.course.title }}
        .course-header(v-if="globalStore.isMobile")
            .course-info
                .course Курс
                .course-title {{ globalStore.currentCourse.course.title }}
                .course-description {{ globalStore.currentCourse.course.description }}
            RouterLink(:to="'/MobileMenu'")
                el-button(type="plain" :icon="Back" plain)
    AdaptiveQueue(v-if="isAdaptive" :group_id="globalStore.group_id")
    template(v-else)
      div(v-for="item in globalStore.currentCourse.course.modules" :key="item.id")
          ModulePage(:moduleId="item.id" :group_id="globalStore.group_id" v-if="globalStore.group_id")
</template>

<script setup>
import { Back } from '@element-plus/icons-vue'
import { defineProps, ref, computed, onBeforeMount, onMounted } from 'vue'
import ModulePage from '@/components/ModulePage.vue'
import AdaptiveQueue from '@/components/AdaptiveQueue.vue'
import {useGlobalStore} from '@/stores/globalStore'
import statistics from '@/Services/statistics'
import { getAdaptiveConfig } from '@/utils/courseAdaptive'

const globalStore = useGlobalStore()

const isAdaptive = computed(() => !!getAdaptiveConfig(globalStore.currentCourse?.course))

/**
 * Группа для ссылки на тест — только та, через которую выдан этот курс.
 * Бэкенд проверяет именно её (ExistsCoursGroupConn), и по ней же пишется
 * статистика: group_id и division_id попадают в сессию.
 */
const resolveGroupFromCourse = () => {
    const linked = (globalStore.allCourses || []).find(
        (item) => item.id === globalStore.currentCourseId
    )
    if (!linked) return false
    globalStore.group_id = linked.group_id
    if (linked.division_id !== undefined) {
        globalStore.divisionId = linked.division_id
        globalStore.currentDivisionId = linked.division_id
    }
    return true
}

/**
 * Резерв на случай прямого захода по ссылке, когда список курсов ещё не
 * загружен. Первая группа пользователя — не обязательно группа курса,
 * поэтому берём её, только если связку найти не удалось.
 */
const getGroup = async () => {
    try {
        const response = await statistics.getGroup();
        globalStore.group_id = response.data.data.groups[0].id
    } catch(error){

    }
}
onMounted(()=>{
    // связка курса точнее уже выставленного значения: при переходе с курса
    // на курс группа обязана меняться вместе с ним
    if (resolveGroupFromCourse()) return
    if (!globalStore.group_id) getGroup()
})
</script>

<style lang="scss">

</style>