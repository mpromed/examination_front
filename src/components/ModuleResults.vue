<template lang="pug">
.module-results-wrapper 
    div(v-for="item in moduleInfo.module_tests")
        ResultTable(:testInfo="item.test")

</template>

<script setup>
import { defineAsyncComponent, ref, watch, onMounted } from 'vue'
import ResultTable from "@/components/ResultTable.vue";
import scenarious from '@/Services/scenarious'
import {useGlobalStore} from '@/stores/globalStore'
import { Plus, Minus, Delete, Top, Bottom, ArrowUpBold, ArrowDownBold } from '@element-plus/icons-vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const globalStore = useGlobalStore()
const props = defineProps(['module_id', 'course'])

const moduleInfo = props.course.modules.find((item) => item.id == props.module_id)

// const moduleInfo = globalStore.currentCourse.course.modules.find((item) => item.id == props.module_id)

</script>
<style>
.module-results-wrapper{
    width: 76vw;
} 
</style>