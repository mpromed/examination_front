<template lang="pug">
.content-wrapper 
    .section-title  Результаты курсов
    el-breadcrumb(:separator-icon="ArrowRight")
        el-breadcrumb-item Результаты
    //- .subtitle Курсы
    div(v-for="item in globalStore.allCourses")
        RouterLink(:to="{ name: 'CourseResults'}" class="link")
            div(class="table-header" v-if="item.name" @click="globalStore.getCourse(item.id)")
                .table-title {{ item.name }}
        //- ResultTable(:courseId="item.id")

</template>

<script setup>
import { ArrowRight } from '@element-plus/icons-vue'
import { defineAsyncComponent, ref, watch, onMounted } from 'vue'
import ResultTable from "@/components/ResultTable.vue";
import CourseResults from "@/views/CourseResults.vue";
import scenarious from '@/Services/scenarious'
import {useGlobalStore} from '@/stores/globalStore'
import { Plus, Minus, Delete, Top, Bottom, ArrowUpBold, ArrowDownBold } from '@element-plus/icons-vue'

const globalStore = useGlobalStore()


const toggleTestTable = (index) => {
    showTestTable.value[index] = !showTestTable.value[index]
}
onMounted(() => {
    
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
    text-decoration: none !important;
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
.link{
    text-decoration: none;
}
</style>
    