<template lang="pug">
.content-wrapper 
    .section-title  Результаты курса 
    //- .subtitle Курсы
    div(v-for="item in globalStore.currentCourse.tests")
        ResultTable(:testInfo="item")

</template>

<script setup>
import { defineAsyncComponent, ref, watch, onMounted } from 'vue'
import ResultTable from "@/components/ResultTable.vue";
import scenarious from '@/Services/scenarious'
import {useGlobalStore} from '@/stores/globalStore'
import { Plus, Minus, Delete, Top, Bottom, ArrowUpBold, ArrowDownBold } from '@element-plus/icons-vue'

const globalStore = useGlobalStore()


onMounted(() => {
})

</script>