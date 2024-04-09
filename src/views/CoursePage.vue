<template lang="pug">
div(v-if="globalStore.currentCourse && !globalStore.scenarioIsOpen")
  .section-title Курс {{ globalStore.currentCourse.course.title }}
  div(v-for="item in globalStore.currentCourse.course.modules" :key="item.id")
      ModulePage(:moduleId="item.id" :group_id="group_id")
</template>

<script setup>
import { defineProps, ref, onBeforeMount } from 'vue'
import ModulePage from '@/components/ModulePage.vue'
import {useGlobalStore} from '@/stores/globalStore'
import statistics from '@/Services/statistics'

const globalStore = useGlobalStore()
const group_id = ref()
const getGroup = async () => {
    try {
        const response = await statistics.getGroup();
        group_id.value = response.data.data[0].id
        console.log(group_id.value)
    } catch(error){
        console.log(error);
    }
}
getGroup()
</script>

<style lang="scss">

</style>