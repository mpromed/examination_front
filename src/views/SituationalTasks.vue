<template lang="pug">
//- iframe(v-if="globalStore.scenarioIsOpen" :src="globalStore.scenarioLink" class="scenario_display")
main(v-if="!globalStore.scenarioIsOpen") 
    .section-title Ситуационные задачи
    .tile_wrapper
        .section-text Тут будет какой-то вводный описательный текст
        .grid-container
            div(v-for="item in scenarioItems")
                ScenarioItem(
                    :image_url="item.image_url",
                    :text="item.text",
                    :title="item.title"
                    :link="item.link"
                    :testStatus="testStatuses[item.id]"
                )
</template>

<script setup>
import ScenarioItem from "@/components/ScenarioItem.vue";
import {useGlobalStore} from '@/stores/globalStore'
import scenarious from '@/Services/scenarious'
import { ref, onMounted } from 'vue'

const globalStore = useGlobalStore()
const scenarioItems = ref([])
const testStatuses = ref();

const getScenarious = async () => {
  try {
    const response = await scenarious.getScenarious();
    // console.log(response)
    scenarioItems.value = response.data.data.filter(item => item.id >= 200 && item.id <= 203).map(item => ({
      image_url: item.image_url_1, 
      text: item.description,      
      title: item.name,         
      link: 'https://1305a.github.io/newfront/#/game/' + item.id + '?isPlatform=true',
      id: item.id 
    }));
  } catch (error) {
    //TODO Сделать 404 страницу для обработки ошибок
    console.log(error);
  }
};

const getStatuses = async () => {
  try {
    const status = {
      "test_ids": [200, 201, 202, 203]
    };
    const response = await scenarious.getStatuses(status);
    testStatuses.value = response.data.data.test_status
  } catch(error){
    console.log(error);
  }
}

onMounted(() => {
  getScenarious()
  getStatuses()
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
    
    