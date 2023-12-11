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
                )
</template>

<script setup>
import ScenarioItem from "@/components/ScenarioItem.vue";

const testItems = [
    {
        image_url: '',
        text: 'Первый тест',
        title: 'Тематика 1',
    },
    {
        image_url: '',
        text: 'Второй тест',
        title: 'Тематика 2',
    },
    {
        image_url: '',
        text: 'Третий тест',
        title: 'Тематика 3',
    },
    {
        image_url: '',
        text: 'Четвертый тест',
        title: 'Тематика 4',
    },
]

</script>

<style lang="scss">

</style>