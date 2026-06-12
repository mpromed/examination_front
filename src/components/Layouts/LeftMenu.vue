<template lang="pug">
el-aside(class="left-menu" :class='{"wide-menu": !globalStore.scenarioIsOpen}')
  el-row
    el-col
      el-menu(:default-active="activeIndex" class="menu")
        el-menu-item(v-for="link in links" :key="link.url" class="menu__item" :index="link.index" @click="updateCourse(link.id, link.group_id, link.division_id)")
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
/** ElMenu / ElMenuItem: index и default-active только string | null (Element Plus) */
const activeIndex = ref('')


const links = ref([])

watchEffect(() => {
  const matchingLink = links.value.find((link) => link.url === router.currentRoute.value.path)
  if (matchingLink && matchingLink.index != null) {
    activeIndex.value = String(matchingLink.index)
  }
})

const updateCourse = (id, group_id, division_id) => {
    globalStore.getCourse(id, group_id, division_id)
}

const getCourses = async () => {
  try {
    const response = await scenarious.getCourses();

    globalStore.group_courses = response.data.data.group_courses
    globalStore.allCourses = getAllCourses(globalStore.group_courses)
    links.value = mapCoursesToLinks(globalStore.group_courses);
    // console.log(links.value )


    links.value.push({
      url: '/UserResultsPage',
      index: 'user-results',
      title: 'Мои результаты',
    })
    // console.log(loginInfo.isReporter)

    if(loginInfo.isReporter === 'division-reporter'){

      links.value.push({
        url: '/ReporterResults',
        index: 'reporter-division',
        icon: FolderOpened,
        title: 'Общие результаты',
      })
      links.value.push({
        url: '/Feedback',
        index: 'feedback-division',
        icon: FolderOpened,
        title: 'Обратная связь',
      })
    }
    if(loginInfo.isReporter === 'group-reporter'){

      links.value.push({
        url: '/GroupsResults',
        index: 'reporter-groups',
        icon: FolderOpened,
        title: 'Общие результаты',
      })
      links.value.push({
        url: '/Feedback',
        index: 'feedback-group',
        icon: FolderOpened,
        title: 'Обратная связь',
      })
    }

  } catch (error) {
    console.error(error);
  } 
}

const mapCoursesToLinks = (group_courses) => {
  const uniqueCourses = new Map();

  group_courses.forEach((group_course) => {
    group_course.courses.forEach((course, index) => {
      if (!uniqueCourses.has(course.id)) {
        uniqueCourses.set(course.id, {
          url: `/course/${course.id}`,
          index: String(course.id),
          id: course.id,
          title: course.title,
          subtitle: course.subtitle,
          group_id: group_course.group_id,
          division_id: group_course.division_id
        });
      }
    });
  });

  return Array.from(uniqueCourses.values());
};


const getAllCourses = (group_courses) => {
  const uniqueCourses = new Map();
  
  group_courses.forEach((group_course) => {
    group_course.courses.forEach((course, index) => {
      if (!uniqueCourses.has(course.id)) {
        uniqueCourses.set(course.id, {
          index: index,
          id: course.id,
          title: course.title,
          group_id: group_course.group_id,
          division_id: group_course.division_id
        });
      }
    });
  });

  return Array.from(uniqueCourses.values());
};



onMounted(() => {
  getCourses().then(() => {
    if(globalStore.currentCourseId){
      const course = globalStore.allCourses.find(item => item.id === globalStore.currentCourseId)
      globalStore.getCourse(course.id, course.group_id, course.division_id)
    } else {
      router.push(links.value[1]?.url)
      // console.log(links.value[1])
      globalStore.getCourse(links.value[1].id, links.value[1].group_id, links.value[1].division_id) // ЕДИНИЦЫ НА НУЛИ ПОМЕНЯТЬ
    }

    if(!globalStore.currentCourseId){
      router.push(links.value[0]?.url)
      globalStore.getCourse(links.value[0].id, links.value[0].group_id, links.value[0].division_id)
    }
    
  });
})
</script>

<style lang="scss">
@import "@/styles/tokens.css";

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
  max-width: 10vw;
}

.wide-menu {
  max-width: 18vw !important;
  width: 18vw !important;
}

.left_title {
  line-height: 1.4;
  text-align: center;
  text-wrap: wrap;
  word-break: keep-all;
  max-width: 100%;
  font-family: var(--font-ui);
  font-weight: var(--font-weight-medium);
  font-size: var(--font-size-base);
  color: var(--text);
  width: 85%;
}

.left_subtitle {
  line-height: 1.4;
  font-size: var(--font-size-xs);
  text-align: center;
  text-wrap: wrap;
  word-break: keep-all;
  max-width: 100%;
  font-family: var(--font-ui);
  color: var(--mute);
  margin-top: 2px;
}

.menu {
  max-width: 100%;
  min-height: calc(100vh - 120px);
  height: 100% !important;
  background: var(--card);
  border-right: 1px solid var(--border);

  &__item {
    width: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    min-height: 100px;
    border-bottom: 1px solid rgba(14, 116, 144, 0.12);
    padding: 0 !important;
    transition: background var(--motion-fast);

    &:hover {
      background: var(--color-primary-50);
    }

    &:last-child {
      border-bottom: none;
    }
  }
}

.el-icon svg {
  height: 3em;
  width: 3em;
}

a {
  text-decoration: none;
  color: var(--text);
  font-style: normal;
  font-weight: var(--font-weight-normal);
  font-size: var(--font-size-base);
  border-bottom: none !important;
}

li.is-active {
  text-decoration: none;
  color: var(--primary);
  border-left: 4px var(--primary) solid;
  font-style: normal;
  font-weight: var(--font-weight-medium);
  font-size: var(--font-size-base);
  background: var(--color-primary-50);
}

.el-menu-item.is-active i {
  color: var(--primary);
}
</style>
