<template lang="pug">
.content-wrapper(v-if="course")
    .section-title Результаты курса "{{course.title}}"   
    el-breadcrumb(:separator-icon="ArrowRight")
        el-breadcrumb-item(:to="{ path: '/ReporterResults' }") Общие результаты
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }}" v-if="!(globalStore.companyName === 'СМП Нижегородская обл.' || globalStore.companyName === 'ГБПОУ «Уральский медицинский колледж»')") {{ globalStore.currentDivisionName }}
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }}" v-if="route.params.group_id == 8") Губаха Курс 2
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }}" v-if="route.params.group_id == 9") Губаха Курс 3
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }}" v-if="route.params.group_id == 10") Лысьва Курс 2
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }}" v-if="route.params.group_id == 11") Лысьва Курс 3
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }}" v-if="route.params.group_id == 12") Чусовой Курс 2
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }}" v-if="route.params.group_id == 13") Чусовой Курс 3
        
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }}" v-if="route.params.group_id == 14") ГБУЗ НО ССМПНН Подстанция 1
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }}" v-if="route.params.group_id == 15") ГБУЗ НО ССМПНН Подстанция 2
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }}" v-if="route.params.group_id == 16") ГБУЗ НО ССМПНН Подстанция 3
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }}" v-if="route.params.group_id == 17") ГБУЗ НО ССМПНН Подстанция 4
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }}" v-if="route.params.group_id == 18") ГБУЗ НО ССМПНН Подстанция 5
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }}" v-if="route.params.group_id == 19") ГБУЗ НО ССМПНН Подстанция 6
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }}" v-if="route.params.group_id == 20") ГБУЗ НО ССМПНН Подстанция 7
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }}" v-if="route.params.group_id == 21") ГБУЗ НО ССМПНН Подстанция 8
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }}" v-if="route.params.group_id == 22") ГБУЗ НО ССМПНН Подстанция 9
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }}" v-if="route.params.group_id == 23") ГБУЗ НО ССМПНН Подстанция 10
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }}" v-if="route.params.group_id == 24") БСМП г. Дзержинск
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }}" v-if="route.params.group_id == 25") БСМП г. Арзамас
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }}" v-if="route.params.group_id == 26") Отд.СМП Кстовской ЦРБ
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }}" v-if="route.params.group_id == 27") Отд.СМП Борской ЦРБ

        el-breadcrumb-item {{course.title}}
    div(v-for="item in course.modules" :key="item.id")
        div(class="module-links" v-if="item.name" @click="toggleModule(item.id)")
            .module-title {{ item.name }}
                el-button(type="success" :icon="ArrowUpBold" plain v-if="item.showResults == true" class="module-button")
                el-button(type="success" :icon="ArrowDownBold" plain v-if="!item.showResults" class="module-button")
            ModuleResults(:module_id="item.id" :course="course" :isReporter="true" :group_id="route.params.group_id" v-if="!item.showResults" @click.stop)

</template>

<script setup>
import ModuleResults from '@/components/ModuleResults.vue'
import { ArrowUpBold, ArrowDownBold } from '@element-plus/icons-vue'
import scenarious from '@/Services/scenarious'
import { useRoute, useRouter } from 'vue-router';
import {useGlobalStore} from '@/stores/globalStore'
import { ref } from 'vue'

const route = useRoute();
const globalStore = useGlobalStore()
const course = ref(false)

globalStore.currentDivisionId = route.params.division_id

const getCourse = async (id) => {
    try {
        const response = await scenarious.getCourse(id)
        course.value = response.data.data.course
    } catch (error) {
        
    }
}
const toggleModule = (moduleId) => {
    let module = course.value.modules.find(m => m.id === moduleId);
    if (module) {
      module.showResults = !module.showResults;
    }
  }

getCourse(route.params.course_id)

</script>
<style scoped>
.titles-container{
    display: flex;
    justify-content: center;
    font-family: 'Inter', sans-serif;
    font-weight: 700;
    padding: 2vh;
    border: 1px solid #ebeef5;
    background: rgb(248, 248, 248);
}
.course-title :hover{
    background: rgb(230, 230, 230);
}

.course-title {
    font-size: 24px !important;
    color: rgb(69, 69, 69);
    text-decoration: none;
}

</style>