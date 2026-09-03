<template lang="pug">
.mobile-menu
  .mobile-menu__header
    Button.mobile-menu__back(icon="pi pi-arrow-left" text severity="secondary" @click="goBack")
    span.mobile-menu__header-title Меню
    RouterLink.mobile-menu__profile-link(to="/UserInfo")
      i.pi.pi-user

  .mobile-menu__brand
    .mobile-menu__brand-badge
      img.mobile-menu__brand-logo(:src="mProLogo" alt="MedGame")
    span.mobile-menu__brand-sub Обучающая платформа

  .mobile-menu__section
    p.mobile-menu__section-label Мои курсы

    nav.mobile-menu__nav
      RouterLink.mobile-menu__item(
        v-for="link in courseLinks"
        :key="link.url"
        :to="link.url"
        :class="{ 'mobile-menu__item--active': isActive(link) }"
        @click="updateCourse(link.id, link.group_id, link.division_id)"
      )
        .mobile-menu__item-icon
          i.pi.pi-book
        .mobile-menu__item-info
          span.mobile-menu__item-title {{ link.title }}
          span.mobile-menu__item-sub(v-if="link.subtitle") {{ link.subtitle }}

  .mobile-menu__bottom
    Divider
    RouterLink.mobile-menu__item(
      to="/UserResultsPage"
      :class="{ 'mobile-menu__item--active': $route.path === '/UserResultsPage' || $route.path.startsWith('/CourseResults') }"
    )
      .mobile-menu__item-icon
        i.pi.pi-chart-bar
      .mobile-menu__item-info
        span.mobile-menu__item-title Мои результаты

    RouterLink.mobile-menu__item(
      v-if="loginInfo.isReporter"
      :to="loginInfo.isReporter === 'division-reporter' ? '/ReporterResults' : '/GroupsResults'"
      :class="{ 'mobile-menu__item--active': ($route.path === '/GroupsResults' || $route.path === '/ReporterResults' || $route.path.startsWith('/DivisionResults') || $route.path.startsWith('/DivisionDetails') || $route.path.startsWith('/AdminDivisions')) }"
    )
      .mobile-menu__item-icon
        i.pi.pi-users
      .mobile-menu__item-info
        span.mobile-menu__item-title Общие результаты

    RouterLink.mobile-menu__item(
      v-if="loginInfo.isReporter"
      to="/Feedback"
      :class="{ 'mobile-menu__item--active': $route.path === '/Feedback' }"
    )
      .mobile-menu__item-icon
        i.pi.pi-comments
      .mobile-menu__item-info
        span.mobile-menu__item-title Обратная связь
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { RouterLink, useRouter, useRoute } from 'vue-router'
import { useLoginInfo } from '@/stores/logInfo'
import { useGlobalStore } from '@/stores/globalStore'
import scenarious from '@/Services/scenarious'
import Button from 'primevue/button'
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

function goBack() {
  if (globalStore.currentCourseId) {
    router.push(`/course/${globalStore.currentCourseId}`)
  } else {
    router.back()
  }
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
      globalStore.getCourse(first.id, first.group_id, first.division_id)
    }
  } catch (e) {
    console.error(e)
  }
})
</script>

<style scoped lang="scss">
.mobile-menu {
  width: 100%;
  min-height: 100vh;
  background: #0C2D3E;
  display: flex;
  flex-direction: column;
}

/* ─── Header ─── */
.mobile-menu__header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-bottom: 1px solid rgba(255,255,255,.08);
  flex-shrink: 0;

  :deep(.p-button) { color: rgba(255,255,255,.85) !important; }
}

.mobile-menu__header-title {
  flex: 1;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 15px;
  color: #fff;
  text-align: center;
}

.mobile-menu__profile-link {
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: rgba(255,255,255,.07);
  color: rgba(255,255,255,.8);
  font-size: 15px;
  text-decoration: none;
}

/* ─── Brand ─── */
.mobile-menu__brand {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  padding: 20px 18px;
  border-bottom: 1px solid rgba(255,255,255,.08);
  flex-shrink: 0;
}

.mobile-menu__brand-badge {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  background: #fff;
  border-radius: var(--radius-md);
}

.mobile-menu__brand-logo {
  height: 24px;
  width: auto;
  display: block;
}

.mobile-menu__brand-sub {
  font-size: 10px;
  color: rgba(255,255,255,.68);
  text-transform: uppercase;
  letter-spacing: .07em;
  margin-top: 1px;
}

/* ─── Section ─── */
.mobile-menu__section {
  padding: 20px 10px 8px;
  flex: 1;
}

.mobile-menu__section-label {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: .1em;
  color: rgba(255,255,255,.62);
  margin: 0 0 8px;
  padding: 0 8px;
}

/* ─── Nav item ─── */
.mobile-menu__nav { display: flex; flex-direction: column; gap: 4px; }

.mobile-menu__item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px 12px;
  border-radius: 10px;
  text-decoration: none;
  cursor: pointer;
  transition: background 0.15s;
  color: rgba(255,255,255,.65);
  border: none;
  background: transparent;
  min-height: 48px;

  &:active { background: rgba(255,255,255,.1); }

  &--active {
    background: rgba(6,182,212,.18);
    color: #67E8F9;

    .mobile-menu__item-icon { background: rgba(6,182,212,.25); color: #67E8F9; }
    .mobile-menu__item-title { color: #fff; font-weight: 700; }
  }
}

.mobile-menu__item-icon {
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 9px;
  font-size: 15px;
  background: rgba(255,255,255,.06);
  color: rgba(255,255,255,.5);
}

.mobile-menu__item-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.mobile-menu__item-title {
  font-size: 14px;
  font-weight: 500;
  color: inherit;
  line-height: 1.35;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mobile-menu__item-sub {
  font-size: 11px;
  color: rgba(255,255,255,.62);
  margin-top: 1px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ─── Bottom ─── */
.mobile-menu__bottom {
  padding: 0 10px 24px;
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
