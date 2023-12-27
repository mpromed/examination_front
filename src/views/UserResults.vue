<template lang="pug">
main 
    .section-title  Результаты
    .subtitle Ситуационные задачи
    div(v-for="item in globalStore.scenarioTasks")
        div(class="table-header" @click="toggleScenarioTable(item.id)")
            .table-title {{ item.title }}
            el-button(type="primary" :icon="Minus" plain v-if="showScenarioTable[item.id] == true")
            el-button(type="primary" :icon="Plus" plain v-if="showScenarioTable[item.id] == false")
        div(v-show="showScenarioTable[item.id] === true" class="content-block-transition")
            ResultTable(:scenarioId="item.id")

    .subtitle Тесты
    div(v-for="item in globalStore.scenarioTests")
        div(class="table-header" @click="toggleTestTable(item.id)")
            .table-title {{ item.title }}
            el-button(type="primary" :icon="Minus" plain v-if="showTestTable[item.id] == true")
            el-button(type="primary" :icon="Plus" plain v-if="showTestTable[item.id] == false")
        div(v-show="showTestTable[item.id] === true" class="content-block-transition")
            ResultTable(:scenarioId="item.id")

</template>

<script setup>
import { defineAsyncComponent, ref, watch, onMounted } from 'vue'
import ResultTable from "@/components/ResultTable.vue";
import scenarious from '@/Services/scenarious'
import {useGlobalStore} from '@/stores/globalStore'
import { Plus, Minus, Delete, Top, Bottom, ArrowUpBold, ArrowDownBold } from '@element-plus/icons-vue'

const globalStore = useGlobalStore()

const tasksIds = ref([200, 201, 202, 203, 229])
const testsIds = ref([168, 197, 198, 199])

const showScenarioTable = ref(tasksIds.value.reduce((accumulator, taskId) => {
    accumulator[taskId] = false;
  return accumulator;
}, {})) 

const showTestTable = ref(testsIds.value.reduce((accumulator, testId) => {
    accumulator[testId] = false;
  return accumulator;
}, {})) 

// showScenarioTable.value = tasksIds.value.map(() => false)

const toggleScenarioTable = (index) => {
    showScenarioTable.value[index] = !showScenarioTable.value[index]
}

const toggleTestTable = (index) => {
    showTestTable.value[index] = !showTestTable.value[index]
}
onMounted(() => {
  globalStore.getScenarious()
  globalStore.getStatuses()
})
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
    background: rgb(248, 248, 248);
}
</style>
    