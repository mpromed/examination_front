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
const getGroup = async () => {
    try {
        const response = await statistics.getGroup();
        globalStore.group_id = response.data.data.groups[0].id
        
        
    } catch(error){
        
    }
}
onMounted(()=>{
    getGroup()
})
</script>

<style lang="scss">

</style>