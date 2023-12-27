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
                    :buttonText="getButtonText(item.id)"
                    :title="item.title"
                    :link="item.link"
                    :testStatus="globalStore.testStatuses ? globalStore.testStatuses[item.id] : null"
                    :scenarioId="item.id"
                )
</template>

<script setup>
import ScenarioItem from "@/components/ScenarioItem.vue"
import {useGlobalStore} from '@/stores/globalStore'
import scenarious from '@/Services/scenarious'
import { ref, onMounted } from 'vue'

const globalStore = useGlobalStore()

const getButtonText = (index) => {
    console.log('getButtonText')
  switch (globalStore.testStatuses[index]) {
    case 0:
      return 'Начать';

    case 1:
      return 'Начать заново';

    case 2:
      return 'Завершен';

  }
}

onMounted(() => {
  globalStore.getScenarious()
  globalStore.getStatuses()
})

</script>

<style lang="scss">

</style>