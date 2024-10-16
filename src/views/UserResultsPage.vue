<template lang="pug">
.stats-wrapper
    .desktop-info(v-if="!globalStore.isMobile") 
        .section-title  Выберите курс
        el-breadcrumb(:separator-icon="ArrowRight")
            el-breadcrumb-item Результаты
    .mobile-info(v-if="globalStore.isMobile")
        .page-info
            .my-results Мои Результаты
            .choose-course Выберите курс:
        RouterLink(:to="'/MobileMenu'")
            el-button(type="plain" :icon="Back" plain)
    div(v-for="item in globalStore.allCourses" v-if="globalStore.group_id")
        RouterLink(:to="{ name: 'CourseResults', params: { group_id: item.group_id }}" class="link")
            div(class="table-header" v-if="item.title" @click="globalStore.getCourse(item.id, item.group_id, item.division_id)")
                .table-title {{ item.title }}

</template>

<script setup>
import { ArrowRight } from '@element-plus/icons-vue'
import { defineAsyncComponent, ref, watch, onMounted } from 'vue'
import CourseResults from "@/views/CourseResults.vue";
import statistics from '@/Services/statistics'
import {useGlobalStore} from '@/stores/globalStore'
import { Back } from '@element-plus/icons-vue'

const globalStore = useGlobalStore()
const groups = ref()

const toggleTestTable = (index) => {
    showTestTable.value[index] = !showTestTable.value[index]
}

const getGroup = async () => {
    try {
        const response = await statistics.getGroup();
        groups.value = response.data.data[0]
    } catch(error){
        console.log(error);
    }
}

onMounted(() => {
    getGroup()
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
.stats-wrapper{
   width: 79vw;
   margin-right: auto;
   margin-left: auto; 
}
</style>
    