<template lang="pug">
aside.sidebar
  //- Logo / brand
  .sidebar-brand
    .sidebar-brand__badge
      img.sidebar-brand__logo(:src="mProLogo" alt="MedGame")
    span.sidebar-brand__sub Обучающая платформа

  //- Course nav
  .sidebar-section
    p.sidebar-section__label Мои курсы

    nav.sidebar-nav
      RouterLink.sidebar-nav__item(
        v-for="link in courseLinks"
        :key="link.url"
        :to="link.url"
        :class="{ 'sidebar-nav__item--active': isActive(link) }"
        @click="updateCourse(link.id, link.group_id, link.division_id)"
      )
        .sidebar-nav__icon
          i.pi.pi-book
        .sidebar-nav__info
          span.sidebar-nav__title {{ link.title }}
          span.sidebar-nav__sub(v-if="link.subtitle") {{ link.subtitle }}

  //- Bottom nav
  .sidebar-bottom
    Divider
    RouterLink.sidebar-nav__item(
      to="/UserResultsPage"
      :class="{ 'sidebar-nav__item--active': $route.path === '/UserResultsPage' || $route.path.startsWith('/CourseResults') }"
    )
      .sidebar-nav__icon
        i.pi.pi-chart-bar
      .sidebar-nav__info
        span.sidebar-nav__title Мои результаты

    RouterLink.sidebar-nav__item(
      v-if="loginInfo.isReporter"
      :to="loginInfo.isReporter === 'division-reporter' ? '/ReporterResults' : '/GroupsResults'"
      :class="{ 'sidebar-nav__item--active': ($route.path === '/GroupsResults' || $route.path === '/ReporterResults' || $route.path.startsWith('/DivisionResults') || $route.path.startsWith('/DivisionDetails') || $route.path.startsWith('/DivisionCoursesDetails') || $route.path.startsWith('/DivisionUsersDetails') || $route.path.startsWith('/DivisionTestDetails') || $route.path.startsWith('/UserDetails') || $route.path.startsWith('/AdminDivisions')) }"
    )
      .sidebar-nav__icon
        i.pi.pi-users
      .sidebar-nav__info
        span.sidebar-nav__title Общие результаты

    RouterLink.sidebar-nav__item(
      v-if="loginInfo.isReporter"
      to="/Feedback"
      :class="{ 'sidebar-nav__item--active': $route.path === '/Feedback' }"
    )
      .sidebar-nav__icon
        i.pi.pi-comments
      .sidebar-nav__info
        span.sidebar-nav__title Обратная связь
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { RouterLink, useRouter, useRoute } from 'vue-router'
import { useLoginInfo } from '@/stores/logInfo'
import { useGlobalStore } from '@/stores/globalStore'
import scenarious from '@/Services/scenarious'
import Divider from 'primevue/divider'
import mProLogo from '@/assets/images/mPro_logo.svg'

const router = useRouter()
const route = useRoute()
const loginInfo = useLoginInfo()
const globalStore = useGlobalStore()

const courseLinks = ref([])

function isActive(link) {
  return route.path === link.url
}

function updateCourse(id, group_id, division_id) {
  if (id) globalStore.getCourse(id, group_id, division_id)
}

const mapCoursesToLinks = (group_courses) => {
  const unique = new Map()
  group_courses.forEach((gc) => {
    gc.courses.forEach((course) => {
      if (!unique.has(course.id)) {
        unique.set(course.id, {
          url: `/course/${course.id}`,
          id: course.id,
          title: course.title,
          subtitle: course.subtitle,
          group_id: gc.group_id,
          division_id: gc.division_id,
        })
      }
    })
  })
  return Array.from(unique.values())
}

const getAllCourses = (group_courses) => {
  const unique = new Map()
  group_courses.forEach((gc) => {
    gc.courses.forEach((course) => {
      if (!unique.has(course.id)) {
        unique.set(course.id, {
          id: course.id,
          title: course.title,
          group_id: gc.group_id,
          division_id: gc.division_id,
        })
      }
    })
  })
  return Array.from(unique.values())
}

onMounted(async () => {
  try {
    const response = await scenarious.getCourses()
    const group_courses = response.data.data.group_courses
    globalStore.group_courses = group_courses
    globalStore.allCourses = getAllCourses(group_courses)
    courseLinks.value = mapCoursesToLinks(group_courses)

    if (globalStore.currentCourseId) {
      const course = globalStore.allCourses.find(c => c.id === globalStore.currentCourseId)
      if (course) globalStore.getCourse(course.id, course.group_id, course.division_id)
    } else if (courseLinks.value.length) {
      const first = courseLinks.value[0]
      router.push(first.url)
      globalStore.getCourse(first.id, first.group_id, first.division_id)
    }
  } catch (e) {
    console.error(e)
  }
})
</script>

<style scoped lang="scss">
.sidebar {
  width: var(--sidebar-w);
  min-width: var(--sidebar-w);
  min-height: 100vh;
  background: #0C2D3E;
  display: flex;
  flex-direction: column;
  gap: 0;
  position: sticky;
  top: 0;
  height: 100vh;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: rgba(255,255,255,.1) transparent;
}

/* ─── Brand ─── */
.sidebar-brand {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  padding: 20px 18px;
  border-bottom: 1px solid rgba(255,255,255,.08);
  flex-shrink: 0;
}

.sidebar-brand__badge {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  background: #fff;
  border-radius: var(--radius-md);
}

.sidebar-brand__logo {
  height: 24px;
  width: auto;
  display: block;
}

.sidebar-brand__sub {
  font-size: 10px;
  color: rgba(255,255,255,.45);
  text-transform: uppercase;
  letter-spacing: .07em;
  margin-top: 1px;
}

/* ─── Section ─── */
.sidebar-section {
  padding: 20px 10px 8px;
  flex: 1;
}

.sidebar-section__label {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: .1em;
  color: rgba(255,255,255,.35);
  margin: 0 0 8px;
  padding: 0 8px;
}

/* ─── Nav item ─── */
.sidebar-nav { display: flex; flex-direction: column; gap: 2px; }

.sidebar-nav__item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 10px;
  text-decoration: none;
  cursor: pointer;
  transition: background 0.15s;
  color: rgba(255,255,255,.65);
  border: none;
  background: transparent;

  &:hover {
    background: rgba(255,255,255,.07);
    color: rgba(255,255,255,.9);
  }

  &--active {
    background: rgba(6,182,212,.18);
    color: #67E8F9;

    .sidebar-nav__icon { color: #67E8F9; }
    .sidebar-nav__title { color: #fff; font-weight: 700; }
  }
}

.sidebar-nav__icon {
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  font-size: 14px;
  background: rgba(255,255,255,.06);
  color: rgba(255,255,255,.5);
  transition: background 0.15s, color 0.15s;
}

.sidebar-nav__item:hover .sidebar-nav__icon {
  background: rgba(255,255,255,.1);
  color: rgba(255,255,255,.85);
}

.sidebar-nav__item--active .sidebar-nav__icon {
  background: rgba(6,182,212,.25);
}

.sidebar-nav__info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.sidebar-nav__title {
  font-size: 13px;
  font-weight: 500;
  color: inherit;
  line-height: 1.35;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sidebar-nav__sub {
  font-size: 10px;
  color: rgba(255,255,255,.35);
  margin-top: 1px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ─── Bottom ─── */
.sidebar-bottom {
  padding: 0 10px 16px;
  flex-shrink: 0;

  :deep(.p-divider) {
    border-color: rgba(255,255,255,.1) !important;
    margin: 8px 0;
  }
  :deep(.p-divider-horizontal::before) {
    border-top-color: rgba(255,255,255,.1) !important;
  }
}
</style>
