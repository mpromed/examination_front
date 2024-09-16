<template lang="pug">
.content-wrapper
    //- div(v-for="item in globalStore.allCourses")
    //-     RouterLink(:to="{ name: 'CourseResults'}" class="link")
    //-         div(class="table-header" v-if="item.name" @click="globalStore.getCourse(item.id)")
    //- .table-title ВСЕ ОК
    div(v-for="item in singleCourse.course.modules" :key="item.id" v-if="singleCourse")
            div(class="module-links" v-if="item.name" @click="toggleModule(item.id)")
                .module-title {{ item.name }} Верных ответов: {{ averageAccuracyValue }}
                    el-button(type="success" :icon="ArrowUpBold" plain v-if="item.showResults == true" class="module-button")
                    el-button(type="success" :icon="ArrowDownBold" plain v-if="!item.showResults" class="module-button")
                ModuleResults(:module_id="item.id" :course="singleCourse.course" :isReporter="true" :group_id="props.group_id" :login="props.login" v-if="!item.showResults" @click.stop)

</template>
<script setup>
import ModuleResults from '@/components/ModuleResults.vue'
import { Plus, Minus, Delete, Top, Bottom, ArrowUpBold, ArrowDownBold } from '@element-plus/icons-vue'
import { defineAsyncComponent, ref, watch, onMounted } from 'vue'
import { RouterLink, useRouter, useRoute } from 'vue-router'
import {useGlobalStore} from '@/stores/globalStore'
import statistics from '@/Services/statistics'
import scenarious from '@/Services/scenarious'
import UniversalAnswerCheckboxVue from '../../../../medtest15/src/components/game/UniversalAnswerCheckbox.vue'

const props = defineProps({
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
const userTests = ref()
const showTestTable =ref([false, false, false, false])

// const showTestTable = ref()
const toggleTestTable = (index) => {
    showTestTable.value[index] = !showTestTable.value[index]
}
const toggleModule = (moduleId) => {
  // console.log(singleCourse)
    let module = singleCourse.value.course.modules.find(m => m.id === moduleId);
    if (module) {
      module.showResults = !module.showResults;
    }
  }

const getCourse = async (id) => {
  try {
      const response = await scenarious.getCourse(id)
      singleCourse.value = response.data.data
    } catch (error) {
      console.error(error);
    }
}
getCourse(props.course_id)
const averageAccuracyValue = ref()
const getUserTests = async () => {
    try {
        const response = await statistics.getUserTests(props.group_id, props.course_id, props.login);
        if (Array.isArray(response.data.data)) {
            for (const item of response.data.data) {
                let userQuestions = await statistics.getUserTestAnswers(props.group_id, props.course_id, item.test_id, props.login);
                item.table = sortTableData(userQuestions.data.data)
            }
            userTests.value = response.data.data.map((item, index) => ({
                index: index,
                test_id: item.test_id,
                accuracy: `${((item.right_answers / (item.right_answers + item.wrong_answers)) * 100).toFixed(1)}%`,
                table: item.table
            }));


            // Calculate average accuracy
            const accuracies = userTests.value.map(obj => parseFloat(obj.accuracy.replace('%', '')));
            console.log(response.data.data)
            const averageAccuracy = (accuracies.reduce((a, b) => a + b, 0) / accuracies.length).toFixed(1);
            averageAccuracyValue.value = `${averageAccuracy}%`; // assign to a separate variable


            userTests.value = userTests.value.filter(obj2 => {
                const correspondingObj = globalStore.testTitles.find(obj1 => obj1.id === obj2.test_id);
                if (correspondingObj) {
                    obj2.title = correspondingObj.title;
                    return true;
                }
                return false;
            });
        }
    } catch (error) {
        console.log(error);
    }
}

// const getUserTests = async () => {
//     try {
//         const response = await statistics.getUserTests(props.group_id, props.course_id, props.login);
//         if(Array.isArray(response.data.data)){
//             for (const item of response.data.data) {
//                 let userQuestions = await statistics.getUserTestAnswers(props.group_id, props.course_id, item.test_id, props.login);
//                 item.table = sortTableData(userQuestions.data.data)
//             }
//             userTests.value = response.data.data.map((item, index) => ({
//             index: index,
//             test_id: item.test_id,
//             accuracy: `${((item.right_answers / (item.right_answers + item.wrong_answers))*100).toFixed(1)}%`,
//             table: item.table 
//             }));
//             userTests.value = userTests.value.filter(obj2 => {
//             const correspondingObj = globalStore.testTitles.find(obj1 => obj1.id === obj2.test_id);
//             if (correspondingObj) {
//                 obj2.title = correspondingObj.title;
//                 return true;
//             }
//             return false;
//             });
//         }
//     } catch(error){
//         console.log(error);
//     }
//     }
    // globalStore.getScenarious()
    getUserTests()
    const sortTableData = (data) => {
      if(Array.isArray(data)){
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
      }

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
.module-links{
    width: 74vw !important;
    background: rgb(243, 243, 243) !important;
}
</style>