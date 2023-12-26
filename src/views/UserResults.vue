<template lang="pug">
main 
    .section-title  Результаты
    .subtitle Ситуационные задачи
    div(v-for="content, index in scenarioResults")
        div(class="table-header" @click="toggleScenarioTable(index)")
            .table-title {{ content.title }}
            el-button(type="primary" :icon="Minus" plain v-if="showScenarioTable[index] === true")
            el-button(type="primary" :icon="Plus" plain v-if="showScenarioTable[index] === false")
        div(v-show="showScenarioTable[index] === true" class="content-block-transition")
            ResultTable(:resultData="content")

    .subtitle Тесты
    div(v-for="content, index in testResults")
        div(class="table-header" @click="toggleTestTable(index)")
            .table-title {{ content.title }}
            el-button(type="primary" :icon="Minus" plain v-if="showTestTable[index] === true")
            el-button(type="primary" :icon="Plus" plain v-if="showTestTable[index] === false")
        div(v-show="showTestTable[index] === true" class="content-block-transition")
            ResultTable(:resultData="content")

</template>

<script setup>
import { defineAsyncComponent, ref, watch } from 'vue'
import ResultTable from "@/components/ResultTable.vue";
import scenarious from '@/Services/scenarious'
import { Plus, Minus, Delete, Top, Bottom, ArrowUpBold, ArrowDownBold } from '@element-plus/icons-vue'

const showScenarioTable = ref([])

const toggleScenarioTable = (index) => {
    showScenarioTable.value[index] = !showScenarioTable.value[index]
}
const showTestTable = ref([])

const toggleTestTable = (index) => {
    showTestTable.value[index] = !showTestTable.value[index]
}

const getResults = async () => {
  try {
    const response = await scenarious.getResults();
    console.log(response)
  } catch(error){
    console.log(error);
  }
}
getResults()


const scenarioResults = [
{
    title: '19 ДТП. Бригада СМП, прибывшая на место ЧС первой',
    results:
[
    { id: 1, question: "Что такое артериальное давление?", answer: "Давление крови на стенки артерий.", result: "Верно" },
    { id: 2, question: "Чем отличается ангина от инфаркта?", answer: "Боль в груди при физической нагрузке.", result: "Верно" },
    { id: 3, question: "Какие симптомы при гриппе у взрослых?", answer: "Лихорадка, слабость, боль в мышцах.", result: "Неверно" },
    { id: 4, question: "Что такое холестерин и его виды?", answer: "Липиды в организме, LDL и HDL.", result: "Верно" },
    { id: 5, question: "Какие факторы влияют на здоровье сна?", answer: "Стресс, физическая активность, режим дня.", result: "Верно" },
    { id: 6, question: "Что такое диабет и его основные признаки?", answer: "Нарушение уровня сахара, полидипсия, полиурия.", result: "Верно" },
    { id: 7, question: "Как укрепить иммунитет естественным путем?", answer: "Правильное питание, физическая активность.", result: "Неверно" },
    { id: 8, question: "Что такое аллергия и как проявляется?", answer: "Реакция на вещества, зуд, крапивница.", result: "Верно" },
    { id: 9, question: "Какие органы входят в пищеварительную систему?", answer: "Желудок, кишечник, печень.", result: "Верно" },
    { id: 10, question: "Что такое астма и каковы ее симптомы?", answer: "Заболевание легких, одышка, свистящее дыхание.", result: "Неверно" },
    { id: 11, question: "Какие продукты полезны для зрения?", answer: "Морская рыба, морковь, шпинат.", result: "Верно" },
    { id: 12, question: "Что такое анемия и какие у нее признаки?", answer: "Недостаток железа, бледность, слабость.", result: "Верно" },
    { id: 13, question: "Каковы основные принципы здорового питания?", answer: "Баланс, умеренность, разнообразие.", result: "Верно" },
    { id: 14, question: "Что такое мигрень и как облегчить ее симптомы?", answer: "Головная боль, покой, темная комната.", result: "Верно" },
    { id: 15, question: "Как поддерживать здоровье сердечно-сосудистой системы?", answer: "Физическая активность, здоровое питание.", result: "Неверно" },
    { id: 16, question: "Что такое артрит и какие методы лечения?", answer: "Воспаление суставов, лекарства, физиотерапия.", result: "Неверно" },
    { id: 17, question: "Какие витамины важны для костей?", answer: "Витамин D, кальций, витамин K.", result: "Верно" },
    { id: 18, question: "Что такое рак и какие факторы риска?", answer: "Злокачественные опухоли, генетика, курение.", result: "Верно" },
    { id: 19, question: "Какие преимущества от регулярных занятий йогой?", answer: "Гибкость, уменьшение стресса, укрепление мышц.", result: "Верно" },
    { id: 20, question: "Какие профилактические меры для здоровья глаз?", answer: "Паузы при работе на компьютере, увлажнение глаз.", result: "Неверно" },
]
},
{
    title: '19 ДТП. Бригада СМП',
    results:
[
    { id: 1, question: "Что такое артериальное давление?", answer: "Давление крови на стенки артерий.", result: "Верно" },
    { id: 2, question: "Чем отличается ангина от инфаркта?", answer: "Боль в груди при физической нагрузке.", result: "Верно" },
    { id: 3, question: "Какие симптомы при гриппе у взрослых?", answer: "Лихорадка, слабость, боль в мышцах.", result: "Верно" },
    { id: 4, question: "Что такое холестерин и его виды?", answer: "Липиды в организме, LDL и HDL.", result: "Верно" },
    { id: 5, question: "Какие факторы влияют на здоровье сна?", answer: "Стресс, физическая активность, режим дня.", result: "Верно" },
    { id: 6, question: "Что такое диабет и его основные признаки?", answer: "Нарушение уровня сахара, полидипсия, полиурия.", result: "Верно" },
    { id: 7, question: "Как укрепить иммунитет естественным путем?", answer: "Правильное питание, физическая активность.", result: "Верно" },
    { id: 8, question: "Что такое аллергия и как проявляется?", answer: "Реакция на вещества, зуд, крапивница.", result: "Верно" },
    { id: 9, question: "Какие органы входят в пищеварительную систему?", answer: "Желудок, кишечник, печень.", result: "Верно" },
    { id: 10, question: "Что такое астма и каковы ее симптомы?", answer: "Заболевание легких, одышка, свистящее дыхание.", result: "Верно" },
    { id: 11, question: "Какие продукты полезны для зрения?", answer: "Морская рыба, морковь, шпинат.", result: "Верно" },
    { id: 12, question: "Что такое анемия и какие у нее признаки?", answer: "Недостаток железа, бледность, слабость.", result: "Верно" },
    { id: 13, question: "Каковы основные принципы здорового питания?", answer: "Баланс, умеренность, разнообразие.", result: "Верно" },
    { id: 14, question: "Что такое мигрень и как облегчить ее симптомы?", answer: "Головная боль, покой, темная комната.", result: "Верно" },
    { id: 15, question: "Как поддерживать здоровье сердечно-сосудистой системы?", answer: "Физическая активность, здоровое питание.", result: "Верно" },
    { id: 16, question: "Что такое артрит и какие методы лечения?", answer: "Воспаление суставов, лекарства, физиотерапия.", result: "Верно" },
    { id: 17, question: "Какие витамины важны для костей?", answer: "Витамин D, кальций, витамин K.", result: "Верно" },
    { id: 18, question: "Что такое рак и какие факторы риска?", answer: "Злокачественные опухоли, генетика, курение.", result: "Верно" },
    { id: 19, question: "Какие преимущества от регулярных занятий йогой?", answer: "Гибкость, уменьшение стресса, укрепление мышц.", result: "Верно" },
    { id: 20, question: "Какие профилактические меры для здоровья глаз?", answer: "Паузы при работе на компьютере, увлажнение глаз.", result: "Верно" },
]
}
]

const testResults = [
{
    title: '19 ДТП. Бригада СМП, прибывшая на место ЧС первой (Тест)',
    results:
[
    { id: 1, question: "Что такое артериальное давление?", answer: "Давление крови на стенки артерий.", result: "Верно" },
    { id: 2, question: "Чем отличается ангина от инфаркта?", answer: "Боль в груди при физической нагрузке.", result: "Верно" },
    { id: 3, question: "Какие симптомы при гриппе у взрослых?", answer: "Лихорадка, слабость, боль в мышцах.", result: "Верно" },
    { id: 4, question: "Что такое холестерин и его виды?", answer: "Липиды в организме, LDL и HDL.", result: "Верно" },
    { id: 5, question: "Какие факторы влияют на здоровье сна?", answer: "Стресс, физическая активность, режим дня.", result: "Верно" },
    { id: 6, question: "Что такое диабет и его основные признаки?", answer: "Нарушение уровня сахара, полидипсия, полиурия.", result: "Верно" },
    { id: 7, question: "Как укрепить иммунитет естественным путем?", answer: "Правильное питание, физическая активность.", result: "Верно" },
    { id: 8, question: "Что такое аллергия и как проявляется?", answer: "Реакция на вещества, зуд, крапивница.", result: "Верно" },
    { id: 9, question: "Какие органы входят в пищеварительную систему?", answer: "Желудок, кишечник, печень.", result: "Верно" },
    { id: 10, question: "Что такое астма и каковы ее симптомы?", answer: "Заболевание легких, одышка, свистящее дыхание.", result: "Верно" },
    { id: 11, question: "Какие продукты полезны для зрения?", answer: "Морская рыба, морковь, шпинат.", result: "Верно" },
    { id: 12, question: "Что такое анемия и какие у нее признаки?", answer: "Недостаток железа, бледность, слабость.", result: "Верно" },
    { id: 13, question: "Каковы основные принципы здорового питания?", answer: "Баланс, умеренность, разнообразие.", result: "Верно" },
    { id: 14, question: "Что такое мигрень и как облегчить ее симптомы?", answer: "Головная боль, покой, темная комната.", result: "Верно" },
    { id: 15, question: "Как поддерживать здоровье сердечно-сосудистой системы?", answer: "Физическая активность, здоровое питание.", result: "Верно" },
    { id: 16, question: "Что такое артрит и какие методы лечения?", answer: "Воспаление суставов, лекарства, физиотерапия.", result: "Верно" },
    { id: 17, question: "Какие витамины важны для костей?", answer: "Витамин D, кальций, витамин K.", result: "Верно" },
    { id: 18, question: "Что такое рак и какие факторы риска?", answer: "Злокачественные опухоли, генетика, курение.", result: "Верно" },
    { id: 19, question: "Какие преимущества от регулярных занятий йогой?", answer: "Гибкость, уменьшение стресса, укрепление мышц.", result: "Верно" },
    { id: 20, question: "Какие профилактические меры для здоровья глаз?", answer: "Паузы при работе на компьютере, увлажнение глаз.", result: "Верно" },
]
},
{
    title: '19 ДТП. Бригада СМП (Тест)',
    results:
[
    { id: 1, question: "Что такое артериальное давление?", answer: "Давление крови на стенки артерий.", result: "Верно" },
    { id: 2, question: "Чем отличается ангина от инфаркта?", answer: "Боль в груди при физической нагрузке.", result: "Верно" },
    { id: 3, question: "Какие симптомы при гриппе у взрослых?", answer: "Лихорадка, слабость, боль в мышцах.", result: "Верно" },
    { id: 4, question: "Что такое холестерин и его виды?", answer: "Липиды в организме, LDL и HDL.", result: "Верно" },
    { id: 5, question: "Какие факторы влияют на здоровье сна?", answer: "Стресс, физическая активность, режим дня.", result: "Верно" },
    { id: 6, question: "Что такое диабет и его основные признаки?", answer: "Нарушение уровня сахара, полидипсия, полиурия.", result: "Верно" },
    { id: 7, question: "Как укрепить иммунитет естественным путем?", answer: "Правильное питание, физическая активность.", result: "Верно" },
    { id: 8, question: "Что такое аллергия и как проявляется?", answer: "Реакция на вещества, зуд, крапивница.", result: "Верно" },
    { id: 9, question: "Какие органы входят в пищеварительную систему?", answer: "Желудок, кишечник, печень.", result: "Верно" },
    { id: 10, question: "Что такое астма и каковы ее симптомы?", answer: "Заболевание легких, одышка, свистящее дыхание.", result: "Верно" },
    { id: 11, question: "Какие продукты полезны для зрения?", answer: "Морская рыба, морковь, шпинат.", result: "Верно" },
    { id: 12, question: "Что такое анемия и какие у нее признаки?", answer: "Недостаток железа, бледность, слабость.", result: "Верно" },
    { id: 13, question: "Каковы основные принципы здорового питания?", answer: "Баланс, умеренность, разнообразие.", result: "Верно" },
    { id: 14, question: "Что такое мигрень и как облегчить ее симптомы?", answer: "Головная боль, покой, темная комната.", result: "Верно" },
    { id: 15, question: "Как поддерживать здоровье сердечно-сосудистой системы?", answer: "Физическая активность, здоровое питание.", result: "Верно" },
    { id: 16, question: "Что такое артрит и какие методы лечения?", answer: "Воспаление суставов, лекарства, физиотерапия.", result: "Верно" },
    { id: 17, question: "Какие витамины важны для костей?", answer: "Витамин D, кальций, витамин K.", result: "Верно" },
    { id: 18, question: "Что такое рак и какие факторы риска?", answer: "Злокачественные опухоли, генетика, курение.", result: "Верно" },
    { id: 19, question: "Какие преимущества от регулярных занятий йогой?", answer: "Гибкость, уменьшение стресса, укрепление мышц.", result: "Верно" },
    { id: 20, question: "Какие профилактические меры для здоровья глаз?", answer: "Паузы при работе на компьютере, увлажнение глаз.", result: "Верно" },
]
}
]
showScenarioTable.value = scenarioResults.map(() => false)
showTestTable.value = testResults.map(() => false)
</script>

<style scoped lang="scss">
.subtitle{
    font-family: 'Inter', sans-serif;
    font-weight: 700;
    color: #274470;
    font-size: 20px;
    margin-left: 0.5vw;
    margin-top: 5vh;
}
.table-title{
    font-family: 'Inter', sans-serif;
    font-weight: 700;
    color: #274470;
    font-size: 20px;
    margin-left: 0.5vw;
    margin-top: 0.5vh;
    
}
.table-header{
    display: flex;
    justify-content: space-between;
    margin-top: 4vh;
    padding: 2vh;
    border: 1px solid #ebeef5;
}
.table-header :hover{
    
}
</style>
    