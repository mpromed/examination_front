<template lang="pug">
.module-results-wrapper
    div(v-for="item in moduleInfo.module_tests")
        UserResults(:testInfo="item.test" 
                    :showStats="item.show_in_statistics" 
                    :detailedStats="item.need_track_stats"
                    :group_id="props.group_id" v-if="!props.isReporter"
                    :summary="item.summary"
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
import { defineAsyncComponent, ref, watch, onMounted } from 'vue'
import UserResults from "@/components/UserResults.vue";
import TestResults from "@/components/Admin/TestResults.vue";
import AdminUserResults from "@/components/Admin/AdminUserResults.vue";
import scenarious from '@/Services/scenarious'
import {useGlobalStore} from '@/stores/globalStore'
import { Plus, Minus, Delete, Top, Bottom, ArrowUpBold, ArrowDownBold } from '@element-plus/icons-vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const globalStore = useGlobalStore()
// const props = defineProps(['module_id', 'course', 'isReporter'])
const props = defineProps(['module_id', 'division_id', 'course', 'group_id', 'login', 'isReporter'])
console.log('module props:')
console.log(props)
const moduleInfo = ref(props.course.modules.find((item) => item.id == props.module_id))
const updateSummary = ([newSummary, id]) => {
    moduleInfo.value.module_tests.find((item) => item.id == id).summary = newSummary
    globalStore.currentCourse.course.modules
        .find((item) => item.id == props.module_id).module_tests
        .find((item) => item.id == id).summary = newSummary
}
console.log(moduleInfo)

// const moduleInfo = globalStore.currentCourse.course.modules.find((item) => item.id == props.module_id)

</script>
<style>
.module-results-wrapper{
    width: 76vw;
}
</style>