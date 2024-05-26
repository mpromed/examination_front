<template lang="pug">
el-aside(class="mobile-menu")
    el-row
    el-col
        el-menu(:default-active="1" class="menu")
            .menu-title Мои курсы
            el-menu-item( v-for="link in links" :key ="link.url" class="menu__item" 
              :index="link.index")
                RouterLink(:to="link.url" class="menu-links" @click="updateCourse(link.id)")
                    el-text(class="left_title") {{link.title}}
                    el-text(class="left_subtitle") {{link.subtitle}}
</template>

<script setup>
import { RouterLink, useRouter } from 'vue-router'
import { Avatar, Film, FolderOpened} from '@element-plus/icons-vue'
import { ref, watchEffect, onMounted } from 'vue'
import {useLoginInfo} from '@/stores/logInfo'
import {useGlobalStore} from '@/stores/globalStore'
import scenarious from '@/Services/scenarious'

const router = useRouter()
const loginInfo = useLoginInfo()
const globalStore = useGlobalStore()
const activeIndex = ref()

const links = ref([])

watchEffect(() => {
    const matchingLink = links.value.find(link => link.url === router.currentRoute.value.path)
    if (matchingLink) {
    activeIndex.value = matchingLink.index
    }
})

const updateCourse = (id) => {
  if (id) {
    globalStore.getCourse(id)
  }
}

const getCourses = async () => {
    try {
    const response = await scenarious.getCourses();
    globalStore.allCourses = response.data.data.courses
    links.value =  mapCoursesToLinks(globalStore.allCourses);
    links.value.push({
        url: '/UserResultsPage',
        index: globalStore.allCourses + 1, // Устанавливаем индекс следующим после курсов
        title: 'Мои результаты'
    })
    if(loginInfo.isReporter){
    links.value.push(
        { url: '/ReporterResults', index: 4, icon: FolderOpened, title: 'Общие результаты' }
    )
    links.value.push(
        { url: '/FeedbackGroups', index: globalStore.allCourses.length+2, icon: FolderOpened, title: 'Обратная связь' }
      );
    }
    } catch (error) {
    console.error(error);
    }
}

const mapCoursesToLinks = (courses) => {

    return courses.map((course, index) => ({
    url: `/course/${course.id}`,
    index: index,
    id: course.id,
    title: course.title,
    subtitle: course.subtitle
    }));
}

onMounted(() => {
    // if(loginInfo.userLogin == 'Tumen-reporter1'){
    //     loginInfo.isReporter = true
    // }
    getCourses()
})
</script>
