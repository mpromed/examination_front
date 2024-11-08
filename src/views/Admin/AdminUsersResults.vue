<template lang="pug">
.content-wrapper
    .section-title  Результаты
    //- .subtitle Курсы
    el-breadcrumb(:separator-icon="ArrowRight")
        el-breadcrumb-item(:to="{ path: '/ReporterResults' }") Общие результаты
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }, query: { group_name: route.query.group_name }}" 
                            v-if="!(globalStore.companyName === 'СКОРАЯ МЕДИЦИНСКАЯ ПОМОЩЬ. Н.Новгород и область')") {{ globalStore.currentDivisionTitle }}

        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }, query: { group_name: route.query.group_name }}" 
                            v-if="route.params.group_id == 16") СМП Дзержинск
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }, query: { group_name: route.query.group_name }}" 
                            v-if="route.params.group_id == 15") СМП НН. Подстанция 1
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }, query: { group_name: route.query.group_name }}" 
                            v-if="route.params.group_id == 14") СМП НН. Подстанция 1


        el-breadcrumb-item {{route.query.login}}
    div(v-for="course in globalStore.allCourses")
        .course-wrapper 
            .module-title {{ course.name }}
            UserCourseResults(:group_id="route.params.group_id" :course_id="course.id" :login="route.query.login")
       
</template>
<script setup>
import { Plus, Minus, Delete, Top, Bottom, ArrowUpBold, ArrowDownBold } from '@element-plus/icons-vue'
import { defineAsyncComponent, ref, watch, onMounted } from 'vue'
import { RouterLink, useRouter, useRoute } from 'vue-router'
import UserCourseResults from '@/components/Admin/UserCourseResults.vue'
import {useGlobalStore} from '@/stores/globalStore'
import statistics from '@/Services/statistics'

const route = useRoute();
const router = useRouter()
const globalStore = useGlobalStore()
</script>
<style scoped>
.course-wrapper {
    background: rgb(248, 248, 248);
    padding: 2vh;
    margin-top: 4vh;
}
</style>