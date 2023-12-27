<template lang="pug">
//- iframe(v-if="globalStore.scenarioIsOpen" :src="globalStore.scenarioLink" class="scenario_display")
main(v-if="!globalStore.scenarioIsOpen") 
    .section-title Ситуационные задачи
    .tile_wrapper
        .section-text Тут будет какой-то вводный описательный текст
        .grid-container
            div(v-for="item in globalStore.scenarioTasks")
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
import ScenarioItem from "@/components/ScenarioItem.vue";
import {useGlobalStore} from '@/stores/globalStore'
import scenarious from '@/Services/scenarious'
import { ref, onBeforeMount } from 'vue'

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

onBeforeMount(() => {
  globalStore.getScenarious()
  globalStore.getStatuses()
})
</script>

<style lang="scss">
.section-title{
    margin-top: 5vh;
    width: 90%;
    text-align: center;
    font-family: 'Inter', sans-serif;
    font-weight: 700;
    color: #274470;
    font-size: 26px;
}
.section-text{
    margin-left: 5vw;
    width: 68vw;
    margin-bottom: 7vh;
    text-align: left;
    font-family: 'Inter', sans-serif;
    font-size: 18px;
}
.tile_wrapper{
    width: 79vw;
    margin-top: 8vh;

    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
}
.grid-container{
    width: 68vw;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2vw;
}
</style>
    
    