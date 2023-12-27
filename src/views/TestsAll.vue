<template lang="pug">
main(v-if="!globalStore.scenarioIsOpen") 
    .section-title Тесты
    .tile_wrapper 
        .section-text Тут будет какой-то вводный описательный текст
        .grid-container
            div(v-for="item in globalStore.scenarioTests")
                ScenarioItem(
                    :image_url="item.image_url",
                    :text="item.text",
                    :title="item.title"
                    :link="item.link"
                    :testStatus="globalStore.testStatuses ? globalStore.testStatuses[item.id]: null"
                )
</template>

<script setup>
import ScenarioItem from "@/components/ScenarioItem.vue";
import {useGlobalStore} from '@/stores/globalStore'
import scenarious from '@/Services/scenarious'
import { ref, onMounted } from 'vue'

const globalStore = useGlobalStore()

onMounted(() => {
  globalStore.getScenarious()
  globalStore.getStatuses()
})



</script>

<style lang="scss">

</style>