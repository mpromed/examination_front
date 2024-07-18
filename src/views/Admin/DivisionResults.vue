<template lang="pug">
.content-wrapper
    .section-title  Результаты
        //- .subtitle Тесты
        el-breadcrumb(:separator-icon="ArrowRight")
            el-breadcrumb-item(:to="{ path: '/ReporterResults' }") Общие результаты
            el-breadcrumb-item(v-if="route.params.group_id == 8") Губаха Курс 2
            el-breadcrumb-item(v-if="route.params.group_id == 9") Губаха Курс 3
            el-breadcrumb-item(v-if="route.params.group_id == 10") Лысьва Курс 2
            el-breadcrumb-item(v-if="route.params.group_id == 11") Лысьва Курс 3
            el-breadcrumb-item(v-if="route.params.group_id == 12") Чусовой Курс 2
            el-breadcrumb-item(v-if="route.params.group_id == 13") Чусовой Курс 3
          
            el-breadcrumb-item(v-if="route.params.group_id == 14") ГБУЗ НО ССМПНН Подстанция 1
            el-breadcrumb-item(v-if="route.params.group_id == 15") ГБУЗ НО ССМПНН Подстанция 2
            el-breadcrumb-item(v-if="route.params.group_id == 16") ГБУЗ НО ССМПНН Подстанция 3
            el-breadcrumb-item(v-if="route.params.group_id == 17") ГБУЗ НО ССМПНН Подстанция 4
            el-breadcrumb-item(v-if="route.params.group_id == 18") ГБУЗ НО ССМПНН Подстанция 5
            el-breadcrumb-item(v-if="route.params.group_id == 19") ГБУЗ НО ССМПНН Подстанция 6
            el-breadcrumb-item(v-if="route.params.group_id == 20") ГБУЗ НО ССМПНН Подстанция 7
            el-breadcrumb-item(v-if="route.params.group_id == 21") ГБУЗ НО ССМПНН Подстанция 8
            el-breadcrumb-item(v-if="route.params.group_id == 22") ГБУЗ НО ССМПНН Подстанция 9
            el-breadcrumb-item(v-if="route.params.group_id == 23") ГБУЗ НО ССМПНН Подстанция 10
            el-breadcrumb-item(v-if="route.params.group_id == 24") БСМП г. Дзержинск
            el-breadcrumb-item(v-if="route.params.group_id == 25") БСМП г. Арзамас
            el-breadcrumb-item(v-if="route.params.group_id == 26") Отд.СМП Кстовской ЦРБ
            el-breadcrumb-item(v-if="route.params.group_id == 27") Отд.СМП Борской ЦРБ
            el-breadcrumb-item(v-if="!(globalStore.companyName === 'СМП Нижегородская обл.' || globalStore.companyName === 'ГБПОУ «Уральский медицинский колледж»')") {{ route.query.division_name }}
    div(v-for="item in testStats1")
        div(class="table-header" @click="toggleTestTable(item.id)")
            .table-title {{ item.title }}
            el-button(type="primary" :icon="Minus" plain v-if="showTestTable[item.id] == true")
            el-button(type="primary" :icon="Plus" plain v-if="showTestTable[item.id] == false")

        div(v-show="showTestTable[item.id] === true" class="content-block-transition" v-if="item.id === 0")
            div(v-for="course in groupCourses.courses" v-if="groupCourses")
                RouterLink(class="course-header" :to="{ name: 'AdminCourseResults', params: { group_id: route.params.group_id, division_id: route.params.division_id, course_id: course.id }, query: { division_name: route.query.division_name }}")
                    el-text(class="table-title") {{ course.title }}

        div(v-show="showTestTable[item.id] === true" class="content-block-transition" v-if="item.id === 1")
            DivisionUsers(:division_id="route.params.division_id" :division_name="route.query.division_name")

</template>

<script setup>
import { defineAsyncComponent, ref, watch, onBeforeMount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import scenarious from '@/Services/scenarious'
import DivisionUsers from '@/components/Admin/DivisionUsers.vue'
import statistics from '@/Services/statistics'
import {useGlobalStore} from '@/stores/globalStore'
import { Plus, Minus, Delete, Top, Bottom, ArrowUpBold, ArrowDownBold } from '@element-plus/icons-vue'

const globalStore = useGlobalStore()
const route = useRoute()
const router = useRouter()
const groups = ref()
const groupCourses = ref(false)
const totalUsersData = ref()
const testsIds = ref([0, 1])


const showDivisionTable = ref(globalStore.companyDivisions.map((item) => {return item.id})
.reduce((accumulator, id) => {
    accumulator[id] = false;
    return accumulator;
}, {})) 
const showTestTable = ref(testsIds.value.reduce((accumulator, testId) => {
    accumulator[testId] = true;
    return accumulator;
}, {})) 

const toggleTestTable = (index) => {
    showTestTable.value[index] = !showTestTable.value[index]
}
const toggleDivisionTable = (index) => {
    showDivisionTable.value[index] = !showDivisionTable.value[index]
}

const setDivisionName = () => {
    if(route.query.division_name){
        globalStore.currentDivisionName = route.query.division_name
    }
}
setDivisionName()
console.log(route.params)

const getGroupCourses = async () => {
    try {
        const response = await scenarious.getGroupCourses(route.params.group_id);
        groupCourses.value = response.data.data
    } catch(error){
        console.log(error);
    }
}

const testStats1 = [
    {
        "id": 0,
        "title": 'Статистика по курсам'
    },
    {
        "id": 1,
        "title": 'Статистика по пользователям'
    }
]

onBeforeMount(() => {
    getGroupCourses()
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
.division-name{
    display: flex;
    justify-content: start;
    font-family: 'Inter', sans-serif;
    font-weight: 700;
    color: #4a7fce;
}
.division-header{
    padding: 2vh;
    border: 1px solid #ebeef5;
    background: rgb(248, 248, 248);
    display: flex;
    justify-content: space-between;
}
.user-header{
    cursor: pointer;
    display: flex;
    justify-content: start;
    padding: 2vh;
    border: 1px solid #ebeef5;
    background: rgb(248, 248, 248);
}
.user-header:hover{
    background: rgb(214, 214, 214);
}
.user-title{
    min-width: 11vw;
    font-family: 'Inter', sans-serif;
    font-weight: 700;
    color: #274470;
    font-size: 20px;
    margin-left: 0.5vw;
    margin-top: 0.5vh;
    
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