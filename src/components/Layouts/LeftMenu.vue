<template lang="pug">
el-aside(class="left-menu" :class='{"wide-menu": !globalStore.scenarioIsOpen}')
  el-row
    el-col
      el-menu(:default-active="1" class="menu")   
        el-menu-item( v-for="link in links" :key ="link.url" class="menu__item" :index="link.index" @click="updateCourse(link.id)")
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

const updateCourse = (id) => {
  if (id) {
    globalStore.getCourse(id)
  }
}

// globalStore.allCourses = [
//         {
//             "id": 15,
//             "name": "Тестовый курс",
//             "description": "Описание",
//             "is_active": true,
//             "is_public": true,
//             "specialization_id": 1,
//             "specialization_section_id": 1,
//             "style_id": 22,
//             "title": "Тестовый курс ",
//             "subtitle": "Подзаголовок",
//             "text_body": "",
//             "image_url_1": "",
//             "image_url_2": "",
//             "body": null,
//             "created_by": "admin",
//             "updated_by": "admin",
//             "created_at": "2024-03-27T11:32:24.075429Z",
//             "updated_at": "2024-03-27T12:13:09.961677Z"
//         },
//         {
//             "id": 14,
//             "name": "Скорая помощь",
//             "description": "48 сценариев Скорая помощь ",
//             "is_active": true,
//             "is_public": false,
//             "specialization_id": 1,
//             "specialization_section_id": 1,
//             "style_id": 22,
//             "title": "Скорая помощь",
//             "subtitle": "",
//             "text_body": "",
//             "image_url_1": "",
//             "image_url_2": "",
//             "body": null,
//             "created_by": "admin",
//             "updated_by": "admin",
//             "created_at": "2024-03-22T13:04:37.1929Z",
//             "updated_at": "2024-03-25T09:07:20.610928Z"
//         },
//       ]

const getCourses = async () => {
  try {
    const response = await scenarious.getCourses();
    globalStore.allCourses = response.data.data.courses
    links.value =  mapCoursesToLinks(globalStore.allCourses); // Преобразование данных курсов в ссылки
    links.value.push({
      url: '/UserResultsPage',
      index: globalStore.allCourses + 1, // Устанавливаем индекс следующим после курсов
      title: 'Мои результаты'
    })
    if(loginInfo.isReporter){
    links.value.push(
      { url: '/ReporterResults', index: 4, icon: FolderOpened, title: 'Общие результаты' }
    )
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
  if(loginInfo.userLogin == 'test-platform-reporter'){
      loginInfo.isReporter = true
    }
  getCourses()
})
</script>

<style lang="scss">
.menu-links {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding-top: 15px;
  min-width: 10vw;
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
  min-height: calc(100vh - 60px);
  background: #f9fafc;
  &__item {
    width: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    min-height: 100px;
    border-bottom: 1px solid #c5c5c5;
  }
  &__item:last-child{
    background: #f0fff4;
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
}
.el-menu-item.is-active i {
  color: darkblue;
}
</style>
