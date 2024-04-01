<template lang="pug">
div(v-if="course")
    .titles-container
        el-text(class="course-title") Курс: "{{course.title}}"    
    div(v-for="item in course.modules" :key="item.id")
        div(class="module-links" v-if="item.name" @click="toggleModule(item.id)")
            .module-title {{ item.name }}
                el-button(type="success" :icon="ArrowUpBold" plain v-if="item.showResults == true" class="module-button")
                el-button(type="success" :icon="ArrowDownBold" plain v-if="!item.showResults" class="module-button")
            ModuleResults(:module_id="item.id" :course="course" v-if="!item.showResults" @click.stop)

</template>

<script setup>
import ModuleResults from '@/components/ModuleResults.vue'
import { ArrowUpBold, ArrowDownBold } from '@element-plus/icons-vue'
import scenarious from '@/Services/scenarious'
import { ref } from 'vue'

const props = defineProps(['course_id'])

const course = ref(false)

const getCourse = async (id) => {
    try {
        const response = await scenarious.getCourse(id)
        course.value = response.data.data.course
        console.log(course.value)
    } catch (error) {
        
    }
}
const toggleModule = (moduleId) => {
    let module = course.value.modules.find(m => m.id === moduleId);
    if (module) {
      module.showResults = !module.showResults;
    }
  }
getCourse(props.course_id)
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
.module-links{
    border-bottom: 4px solid #ced1d6;
    margin: 0;
}
</style>