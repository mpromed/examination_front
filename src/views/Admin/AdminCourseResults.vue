<template lang="pug">
.content-wrapper(v-if="course")
    .section-title Результаты курса "{{course.title}}"   
    el-breadcrumb(:separator-icon="ArrowRight")
        el-breadcrumb-item(:to="{ path: '/ReporterResults' }") Общие результаты
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }}" 
                            v-if="!(globalStore.companyName === 'СКОРАЯ МЕДИЦИНСКАЯ ПОМОЩЬ. Н.Новгород и область')") {{ globalStore.currentDivisionTitle }}

        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }}" v-if="route.params.group_id == 16") СМП Дзержинск
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }}" v-if="route.params.group_id == 15") СМП НН. Подстанция 1
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }}" v-if="route.params.group_id == 14") СМП НН. Подстанция 1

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