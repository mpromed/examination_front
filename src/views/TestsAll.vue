<template lang="pug">
main 
    .section-title Тесты
    .tile_wrapper 
        .section-text Тут будет какой-то вводный описательный текст
        .grid-container
            div(v-for="item in testItems")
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
const testItems = ref([])
const testStatuses = ref();

const getScenarious = async () => {
  try {
    const response = await scenarious.getScenarious();
    console.log(response)
    testItems.value = response.data.data.filter(item => item.id >= 197 && item.id <= 199 || item.id === 168).map(item => ({
      image_url: item.image_url_1, 
      text: item.description,      
      title: item.name,         
      link: 'https://1305a.github.io/newfront/#/game/' + item.id + '?isPlatform=true',
      id: item.id        
    }));
    console.log(testItems.value)
  } catch (error) {
    //TODO Сделать 404 страницу для обработки ошибок
    console.log(error);
  }
};

const getStatuses = async () => {
  try {
    const status = {
      "test_ids": [168, 197, 198, 199]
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

</style>