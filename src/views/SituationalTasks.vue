<template lang="pug">
iframe(v-if="globalStore.scenarioIsOpen" :src="globalStore.scenarioLink" class="scenario_display")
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
                )
</template>

<script setup>
import ScenarioItem from "@/components/ScenarioItem.vue";
import {useGlobalStore} from '@/stores/globalStore'

const globalStore = useGlobalStore()

const scenarioItems = [
    {
        image_url: '',
        text: 'Происходит ДТП: столкнулись несколько машин, есть пострадавшие. Бригада скорой помощи прибывает на место происшествия первой.',
        title: '19 ДТП. Бригада СМП, прибывшая на место ЧС первой',
        link: 'https://med-game.ru/sites/default/files/vp/dtp/2/index.html'
    },
    {
        image_url: '',
        text: 'Второй сценарий',
        title: 'Тематика 2',
    },
    {
        image_url: '',
        text: 'Третий сценарий',
        title: 'Тематика 3',
    },
    {
        image_url: '',
        text: 'Четвертый сценарий',
        title: 'Тематика 4',
    },
]

</script>

<style lang="scss">
.scenario_display{
    width: 85vw;
    height: 85vh;
}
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
    