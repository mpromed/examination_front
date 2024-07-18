<template lang="pug">
.content-wrapper
    .section-title  Результаты
    //- .subtitle Курсы
    el-breadcrumb(:separator-icon="ArrowRight")
        el-breadcrumb-item(:to="{ path: '/ReporterResults' }") Общие результаты
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }, query: { group_name: route.query.group_name }}" 
                            v-if="!(globalStore.companyName === 'СКОРАЯ МЕДИЦИНСКАЯ ПОМОЩЬ. Н.Новгород и область')") {{ globalStore.currentDivisionName }}

        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }, query: { group_name: route.query.group_name }}" 
                                    v-if="route.params.group_id == 8") Губаха Курс 2
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }, query: { group_name: route.query.group_name }}" 
                                    v-if="route.params.group_id == 9") Губаха Курс 3
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }, query: { group_name: route.query.group_name }}" 
                                    v-if="route.params.group_id == 10") Лысьва Курс 2
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }, query: { group_name: route.query.group_name }}" 
                                    v-if="route.params.group_id == 11") Лысьва Курс 3
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }, query: { group_name: route.query.group_name }}" 
                                    v-if="route.params.group_id == 12") Чусовой Курс 2
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }, query: { group_name: route.query.group_name }}" 
                                    v-if="route.params.group_id == 13") Чусовой Курс 3
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }, query: { group_name: route.query.group_name }}" 
                                    v-if="route.params.group_id == 14") ГБУЗ НО ССМПНН Подстанция 1
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }, query: { group_name: route.query.group_name }}" 
                                    v-if="route.params.group_id == 15") ГБУЗ НО ССМПНН Подстанция 2
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }, query: { group_name: route.query.group_name }}" 
                                    v-if="route.params.group_id == 16") ГБУЗ НО ССМПНН Подстанция 3
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }, query: { group_name: route.query.group_name }}" 
                                    v-if="route.params.group_id == 17") ГБУЗ НО ССМПНН Подстанция 4
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }, query: { group_name: route.query.group_name }}" 
                                    v-if="route.params.group_id == 18") ГБУЗ НО ССМПНН Подстанция 5
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }, query: { group_name: route.query.group_name }}" 
                                    v-if="route.params.group_id == 19") ГБУЗ НО ССМПНН Подстанция 6
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }, query: { group_name: route.query.group_name }}" 
                                    v-if="route.params.group_id == 20") ГБУЗ НО ССМПНН Подстанция 7
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }, query: { group_name: route.query.group_name }}" 
                                    v-if="route.params.group_id == 21") ГБУЗ НО ССМПНН Подстанция 8
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }, query: { group_name: route.query.group_name }}" 
                                    v-if="route.params.group_id == 22") ГБУЗ НО ССМПНН Подстанция 9
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }, query: { group_name: route.query.group_name }}" 
                                    v-if="route.params.group_id == 23") ГБУЗ НО ССМПНН Подстанция 10
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }, query: { group_name: route.query.group_name }}" 
                                    v-if="route.params.group_id == 24") БСМП г. Дзержинск
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }, query: { group_name: route.query.group_name }}" 
                                    v-if="route.params.group_id == 25") БСМП г. Арзамас
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }, query: { group_name: route.query.group_name }}" 
                                    v-if="route.params.group_id == 26") Отд.СМП Кстовской ЦРБ
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }, query: { group_name: route.query.group_name }}" 
                                    v-if="route.params.group_id == 27") Отд.СМП Борской ЦРБ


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