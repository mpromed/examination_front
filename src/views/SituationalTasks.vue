<template lang="pug">
main(v-if="!globalStore.scenarioIsOpen") 
    .section-title Ситуационные задачи
    .tile_wrapper
        .section-text Каждая ситуационная задача моделирует встречу и диалог медицинского представителя и врача. 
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
  if(globalStore.testStatuses)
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
    margin-left: 3vw;
    width: 68vw;
    margin-bottom: 7vh;
    text-align: left;
    font-family: 'Inter', sans-serif;
    font-size: 20px;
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
    width: 74vw;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2vw;
}
</style>
    
    