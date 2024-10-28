<template lang="pug">
el-aside(class="left-menu" :class='{"wide-menu": !globalStore.scenarioIsOpen}')
  el-row
    el-col
      el-menu(:default-active="activeIndex" class="menu")   
        el-menu-item( v-for="link in links" :key ="link.url" class="menu__item" :index="link.index" @click="updateCourse(link.id, link.group_id, link.division_id)")
          RouterLink(:to="link.url" class="menu-links")
            el-text(class="left_title") {{link.title}}
            el-text(class="left_subtitle" v-if="!globalStore.scenarioIsOpen") {{link.subtitle}}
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

const updateCourse = (id, group_id, division_id) => {
console.log('id: ' + id)
console.log('group_id: ' + group_id)
  console.log('division_id: ' + division_id)
  if (id && group_id && division_id) {
    globalStore.getCourse(id, group_id, division_id)
  }
}

const getCourses = async () => {
  try {
    const response = await scenarious.getCourses();

    console.log(response)

    globalStore.group_courses = response.data.data.group_courses
    globalStore.allCourses = getAllCourses(globalStore.group_courses)
    console.log(globalStore.group_courses)

    links.value = mapCoursesToLinks(globalStore.group_courses);

    links.value.push({
      url: '/UserResultsPage',
      index: links.value.length,
      title: 'Мои результаты'
    });

    if(loginInfo.isReporter === true){

      links.value.push(
        { url: '/ReporterResults', index: links.value.length+1, icon: FolderOpened, title: 'Общие результаты' }
      );
      links.value.push(
        { url: '/FeedbackGroups', index: links.value.length+2, icon: FolderOpened, title: 'Обратная связь' }
      );
    }
  } catch (error) {
    console.error(error);
  } 
}

const mapCoursesToLinks = (group_courses) => {
  return group_courses.flatMap((group_course) => {
    return group_course.courses.map((course, index) => ({
      url: `/course/${course.id}`,
      index: index,
      id: course.id,
      title: course.title,
      subtitle: course.subtitle,
      group_id: group_course.group_id,
      division_id: group_course.division_id
    }));
  });
}

const getAllCourses = (group_courses) => {
  return group_courses.flatMap((group_course) => {
    return group_course.courses.map((course, index) => ({
      index: index,
      id: course.id,
      title: course.title,
      group_id: group_course.group_id,
      division_id: group_course.division_id
    }));
  });
}


onMounted(() => {
  getCourses().then(() => {
    if(globalStore.currentCourseId){
      const course = globalStore.allCourses.find(item => item.id === globalStore.currentCourseId)
      globalStore.getCourse(course.id, course.group_id, course.division_id)
    } else {
      router.push(links.value[0]?.url)
      console.log(links.value[0])
      globalStore.getCourse(links.value[0].id, links.value[0].group_id, links.value[0].division_id)
    }

    // if(!globalStore.currentCourseId){
    //   router.push(links.value[0]?.url)
    //   globalStore.getCourse(links.value[0].id, links.value[0].group_id, links.value[0].division_id)
    // }
    
  });
})
</script>

<style lang="scss">
.menu-links {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding-top: 15px;
  width: 100%;
  min-height: 100px;
}
.left-menu {
  // max-width: 220px;
  max-width: 10vw;
}
.wide-menu{
  max-width: 18vw !important;
  width: 18vw !important;
}
.left_title{
  line-height: 20px;
  text-align: center;
  text-wrap: wrap;
  word-break: keep-all;
  max-width: 100%;
  font-family: "Open sans",sans-serif;
  width: 85%;
}
.left_subtitle{
  line-height: 20px;
  font-size: 12px;
  text-align: center;
  text-wrap: wrap;
  word-break: keep-all;
  max-width: 100%;
  font-family: "Open sans",sans-serif;
  color: #868686;
}

.menu {
  max-width: 100%;
  // max-width: 10vw;
  min-height: calc(100vh - 203px);
  height: 100% !important;
  background: #f9fafc;
  border-bottom: 1px solid #c5c5c5;
  &__item {
    width: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    min-height: 100px;
    border-bottom: 1px solid #c5c5c5;
    padding: 0 !important;
  }
}
.el-icon svg {
  height: 3em;
  width: 3em;
}
a {
  text-decoration: none;
  color: #2c3e50;
  font-style: normal;
  font-weight: 400;
  font-size: 14px;
  border-bottom: none !important;
}

li.is-active {
  text-decoration: none;
  background: white;
  background-size: 100% 100%;
  color: #2c3e50;
  border-left: 6px #00a65a solid;
  font-style: normal;
  font-weight: 400;
  font-size: 14px;
  background: #f0fff4;
}
.el-menu-item.is-active i {
  color: darkblue;
}
</style>
