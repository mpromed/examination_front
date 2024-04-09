<template lang="pug">
.content-wrapper(v-if="!userTests && testTitles")
    div(class="table-header")
        .table-title {{ testTitles.title }} Нет данных
.content-wrapper(v-if="userTests")
    div(class="table-header" @click="showTestTable = !showTestTable")
        .table-title {{ userTests.title }} Верных ответов: {{ userTests.accuracy }}
        el-button(type="primary" :icon="Minus" plain v-if="showTestTable == true")
        el-button(type="primary" :icon="Plus" plain v-if="showTestTable == false")
    div(v-show="showTestTable" class="content-block-transition")
        el-table(
            :data="userTests.table"
            :default-sort="{ prop: 'index', order: 'ascending'}"
            style="width: 100%; height: 100%"
            border
            class="table"
            
            )
            el-table-column(prop="body.index" label="№" sortable width="65")
            el-table-column(prop="body.questionText" label="Содержание вопроса" sortable min-width="80")
            el-table-column(label="Ответ" sortable min-width="80")
                template(#default="scope")
                    div(:style="{ whiteSpace: 'pre-line' }") {{ scope.row.body.answersFormatted }}
            el-table-column(prop="body.isRight" label="Результат" sortable min-width="30")
</template>
<script setup>
import { Plus, Minus, Delete, Top, Bottom, ArrowUpBold, ArrowDownBold } from '@element-plus/icons-vue'
import { defineAsyncComponent, ref, watch, onMounted } from 'vue'
import { RouterLink, useRouter, useRoute } from 'vue-router'
import {useGlobalStore} from '@/stores/globalStore'
import statistics from '@/Services/statistics'
import scenarious from '@/Services/scenarious'

const props = defineProps({
    testInfo: {
    type: Object,
    required: true
    },
    course_id: {
    type: Number,
    required: true
    },
    group_id: {
    type: Number,
    required: true
    },
    login: {
    type: String,
    required: true
    }
})

const singleCourse = ref(false)
const globalStore = useGlobalStore()
const userTests = ref(false)
const showTestTable =ref(false)
const testTitles = ref(false)


const getCourse = async (id) => {
    try {
        const response = await scenarious.getCourse(id)
        singleCourse.value = response.data.data
        globalStore.getScenarious()
        testTitles.value = globalStore.testTitles.find(item => item.id == props.testInfo.id)
    } catch (error) {
        console.error(error);
    }
}
getCourse(props.course_id)

    const getUserTest = async () => {
    try {
        const response = await statistics.getUserTest(props.group_id, props.course_id, props.testInfo.id, props.login);
        // console.log(response.data.data.find(item => item.test_id == props.testInfo.id))
        if(Array.isArray(response.data.data)){
            let userQuestions = await statistics.getUserTestAnswers(props.group_id, props.course_id, props.testInfo.id, props.login);
        
            response.data.data[0].table = sortTableData(userQuestions.data.data)
            userTests.value = response.data.data.map((item, index) => ({
                index: index,
                test_id: item.test_id,
                accuracy: `${((item.right_answers / (item.right_answers + item.wrong_answers))*100).toFixed(1)}%`,
                table: item.table 
            }));

            userTests.value = userTests.value.filter(obj2 => {
            const correspondingObj = globalStore.testTitles.find(obj1 => obj1.id === obj2.test_id);
            if (correspondingObj) {
                obj2.title = correspondingObj.title;
                return true;
            }
            return false;
            });
            userTests.value = userTests.value[0]
        }
            
    } catch(error){
        console.log(error);
    }
}
    getUserTest()
    const sortTableData = (data) => {
    data = data
    .filter(table => table.body && table.body.answers) // Фильтруем только объекты с ответами
    .map((table, index) => {
        return {
        body: {
            index: index+1,
            answers: table.body.answers,
            answersFormatted: formatAnswers(table.body.answers),
            // isRight: table.isRight !== null ? (table.isRight ? 'Верно' : 'Неверно') : 'Не указано',
            isRight: table.isRight ? 'Верно' : 'Неверно',
            questionText: table.question_text
        }
        };
    });
    return data;
}
const formatAnswers = (answers) => {
    if (answers.length > 0) {
    return answers.map(answer => `- ${answer}`).join(`\n`);
    } else {
    return '-';
    }
};
</script>
<style scoped>
.content-wrapper {
    width: 73vw;
}
</style>