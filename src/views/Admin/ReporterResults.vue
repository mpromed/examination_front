<template lang="pug">
.content-wrapper(v-if="!globalStore.isMobile")
    .section-title  Выберите группу пользователей для просмотра их статистики
        //- .subtitle Группы
    el-breadcrumb(:separator-icon="ArrowRight")
        el-breadcrumb-item Общие результаты

    AdminDivisionResults(:resultsData="divisionsStats")
    //- div(v-for="group in groups")
    //-     RouterLink(:to="{ name: 'AdminDivisions', params: { group_id: group.id }, query: { group_name: group.name }}" class="table-header")
    //-             el-text(class="table-title") {{ group.name }}
.total-wrapper(v-if="globalStore.isMobile")
    .total-info
        .total-results Общие результаты
        RouterLink(:to="'/MobileMenu'")
            el-button(type="plain" :icon="Back" plain)
    .total-warning Общие результаты доступны только на компьютере
</template>

<script setup>
import { defineAsyncComponent, ref, watch, onBeforeMount, onMounted } from 'vue'
import { RouterLink, useRouter, useRoute } from 'vue-router'
import AdminDivisionResults from '@/Components/Admin/AdminDivisionResults.vue'
import scenarious from '@/Services/scenarious'
import statistics from '@/Services/statistics'
import {useGlobalStore} from '@/stores/globalStore'
import { Plus, Minus, Delete, Top, Bottom, ArrowUpBold, ArrowDownBold, Back } from '@element-plus/icons-vue'

const globalStore = useGlobalStore()
const router = useRouter()
const groups = ref()
const divisionsStats = ref()
const route = useRoute();

const getGroup = async () => {
    try {
        const response = await statistics.getGroup();
        groups.value = response.data.data
        if(groups.value.length == 1 && !globalStore.isMobile){
            const group = groups.value[0];
            router.push({ name: 'AdminDivisions', params: { group_id: group.id }, query: { group_name: group.name } });
        }
    } catch(error){
        console.log(error);
    } finally {
        
    }
}

const getDivisionsStats = async () => {
    try {
        const response = await statistics.getDivisionsStats();
        divisionsStats.value = response.data.data
        // if(groups.value.length == 1 && !globalStore.isMobile){
        //     const group = groups.value[0];
        //     router.push({ name: 'AdminDivisions', params: { group_id: group.id }, query: { group_name: group.name } });
        // }
    } catch(error){
        console.log(error);
    } finally {
        
    }
}


onMounted(() => {
    getDivisionsStats()
    getGroup()
})
</script>

<style lang="scss" >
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

.course-header{
    display: flex;
    justify-content: space-between;
    padding: 2vh;
    border: 1px solid #ebeef5;
    background: rgb(248, 248, 248);
}
.course-header:hover{
    background: rgb(214, 214, 214);
}

.test_title{
    font-family: 'Inter', sans-serif;
    font-weight: 700;
    color: #274470 !important;
    font-size: 16px !important;
    margin-left: 0.5vw;
    margin-top: 0.5vh;
}
</style>