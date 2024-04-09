<template lang="pug">
.content-wrapper
    .section-title  Выберите группу пользователей для просмотра их статистики
        //- .subtitle Группы
    el-breadcrumb(:separator-icon="ArrowRight")
        el-breadcrumb-item Общие результаты
    div(v-for="group in groups")
        RouterLink(:to="{ name: 'GroupResults', params: { group_id: group.id }, query: { group_name: group.name }}" class="table-header")
                el-text(class="table-title") {{ group.name }}
</template>

<script setup>
import { defineAsyncComponent, ref, watch, onBeforeMount } from 'vue'
import { RouterLink, useRouter, useRoute } from 'vue-router'
import scenarious from '@/Services/scenarious'
import statistics from '@/Services/statistics'
import {useGlobalStore} from '@/stores/globalStore'
import { Plus, Minus, Delete, Top, Bottom, ArrowUpBold, ArrowDownBold } from '@element-plus/icons-vue'

const globalStore = useGlobalStore()
const router = useRouter()
const groups = ref()


const getGroup = async () => {
    try {
        const response = await statistics.getGroup();
        groups.value = response.data.data
    } catch(error){
        console.log(error);
    }
}


onBeforeMount(() => {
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