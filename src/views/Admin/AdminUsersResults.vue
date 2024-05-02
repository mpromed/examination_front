<template lang="pug">
.content-wrapper
    .section-title  Результаты
    //- .subtitle Курсы
    el-breadcrumb(:separator-icon="ArrowRight")
        el-breadcrumb-item(:to="{ path: '/ReporterResults' }") Общие результаты
        el-breadcrumb-item(:to="{ name: 'DivisionResults', params: { group_id: route.params.group_id }, query: { group_name: route.query.group_name }}") {{ route.query.division_name }}
        el-breadcrumb-item {{route.query.login}}
    div(v-for="course in globalStore.allCourses")
        .course-wrapper 
            .module-title {{ course.name }}
            UserCourseResults(:group_id="route.params.group_id" :course_id="course.id" :login="route.query.login")
        //- div(v-for="item in course.modules" :key="item.id")
        //-     div(class="module-links" v-if="item.name" @click="toggleModule(item.id)")
        //-         .module-title {{ item.name }}
        //-             el-button(type="success" :icon="ArrowUpBold" plain v-if="item.showResults == true" class="module-button")
        //-             el-button(type="success" :icon="ArrowDownBold" plain v-if="!item.showResults" class="module-button")
        //-         ModuleResults(:module_id="item.id" :course="course" :isReporter="true" :group_id="route.params.group_id" v-if="!item.showResults" @click.stop)
    //- div(v-for="item in userTests")
    //-     div(class="table-header" @click="toggleTestTable(item.index)")
    //-         .table-title {{ item.title }} Верных ответов: {{ item.accuracy }}
    //-         el-button(type="primary" :icon="Minus" plain v-if="showTestTable[item.index] == true")
    //-         el-button(type="primary" :icon="Plus" plain v-if="showTestTable[item.index] == false")
    //-     div(v-show="showTestTable[item.index] === true" class="content-block-transition")
    //-       el-table(
    //-             :data="item.table"
    //-             :default-sort="{ prop: 'index', order: 'ascending'}"
    //-             style="width: 100%; height: 100%"
    //-             border
    //-             class="table"
                
    //-           )
    //-             el-table-column(prop="body.index" label="№" sortable width="65")
    //-             el-table-column(prop="body.questionText" label="Содержание вопроса" sortable min-width="80")
    //-             el-table-column(label="Ответ" sortable min-width="80")
    //-                 template(#default="scope")
    //-                   div(:style="{ whiteSpace: 'pre-line' }") {{ scope.row.body.answersFormatted }}
    //-             el-table-column(prop="body.isRight" label="Результат" sortable min-width="30")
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
const testsIds = ref([168, 197, 198, 199])
const globalStore = useGlobalStore()
const userTests = ref()
const showTestTable =ref([false, false, false, false])

const toggleTestTable = (index) => {
    showTestTable.value[index] = !showTestTable.value[index]
}

</script>
<style scoped>
.course-wrapper {
    background: rgb(248, 248, 248);
    padding: 2vh;
    margin-top: 4vh;
}
</style>