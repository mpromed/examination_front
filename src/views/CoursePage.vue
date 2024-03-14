<template lang="pug">
div(v-if="globalStore.currentCourse.course && !globalStore.scenarioIsOpen")
  .section-title Курс {{ globalStore.currentCourse.course.title }}
  div(v-for="item in globalStore.currentCourse.course.modules" :key="item.id")
      ModulePage(:moduleId="item.id")
</template>

<script setup>
import { defineProps, ref, onBeforeMount } from 'vue'
import ModulePage from '@/components/ModulePage.vue'
import {useGlobalStore} from '@/stores/globalStore'
import scenarious from '@/Services/scenarious'

const globalStore = useGlobalStore()

</script>

<style lang="scss">

</style>