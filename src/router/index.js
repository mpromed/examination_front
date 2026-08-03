import { createRouter, createWebHashHistory } from 'vue-router'
import UserResultsPage from '@/views/UserResultsPage.vue'
import AdminUsersResults from '@/views/Admin/AdminUsersResults.vue'
import CoursePage from '@/views/CoursePage.vue'
import MobileMenu from '@/views/MobileMenu.vue'
import UserInfo from '@/views/UserInfo.vue'
import CourseResults from '@/views/CourseResults.vue'

import ReporterResults from '@/views/Admin/ReporterResults.vue'
import GroupsResults from '@/views/Admin/GroupsResults.vue'

import AdminCourseResults from "@/views/Admin/AdminCourseResults.vue";
import AdminDivisions from "@/views/Admin/AdminDivisions.vue";
import DivisionResults from "@/views/Admin/DivisionResults.vue";
import UsersFeedback from "@/views/Admin/Feedback/UsersFeedback.vue";
import Feedback from "@/views/Admin/Feedback/Feedback.vue";
import DivisionDetails from "@/views/Admin/NewStats/DivisionDetails.vue";
import DivisionCoursesDetails from "@/views/Admin/NewStats/DivisionCoursesDetails.vue";
import DivisionTestDetails from "@/views/Admin/NewStats/DivisionTestDetails.vue";
import DivisionUsersDetails from "@/views/Admin/NewStats/DivisionUsersDetails.vue";
import UserDetails from "@/views/Admin/NewStats/UserDetails.vue"

import RoleSelect from '@/views/RoleSelect.vue'
import StudentCabinet from '@/views/Cabinet/StudentCabinet.vue'
import TeacherCabinet from '@/views/Cabinet/TeacherCabinet.vue'
import CuratorCabinet from '@/views/Cabinet/CuratorCabinet.vue'
import { cabinetByKey, getStoredRoles } from '@/utils/cabinetRoles'
import { isDemo } from '@/demo'

const router = createRouter({
  history: createWebHashHistory (import.meta.env.BASE_URL),
  routes: [

    {
      path: '/DivisionDetails/:division_id/:division_name',
      name: 'DivisionDetails',
      component: DivisionDetails,
      props: true
    },

    {
      path: '/DivisionCoursesDetails/:course_id/:division_id/:division_name',
      name: 'DivisionCoursesDetails',
      component: DivisionCoursesDetails,
      props: true
    },

    {
      path: '/DivisionTestDetails/:course_id/:division_id/:test_id/:division_name',
      name: 'DivisionTestDetails',
      component: DivisionTestDetails,
      props: true
    },

    {
      path: '/DivisionUsersDetails/:division_id/course/:course_id/:division_name',
      name: 'DivisionUsersDetails',
      component: DivisionUsersDetails,
      props: true
    },

    {
      path: '/UserDetails/:division_id/course/:course_id/:division_name/:login',
      name: 'UserDetails',
      component: UserDetails,
      props: true
    },

    ////// РОЛЕВЫЕ КАБИНЕТЫ (функционал из uzd-platform-handoff)
    {
      path: '/RoleSelect',
      name: 'RoleSelect',
      component: RoleSelect,
      meta: { cabinet: true }
    },
    {
      path: '/Cabinet/Student',
      name: 'StudentCabinet',
      component: StudentCabinet,
      meta: { cabinet: true, cabinetKey: 'student' }
    },
    {
      path: '/Cabinet/Teacher',
      name: 'TeacherCabinet',
      component: TeacherCabinet,
      meta: { cabinet: true, cabinetKey: 'teacher' }
    },
    {
      path: '/Cabinet/Curator',
      name: 'CuratorCabinet',
      component: CuratorCabinet,
      meta: { cabinet: true, cabinetKey: 'curator' }
    },

    ////// НОВЫЕ СВЕРХУ
    {
      path: '/UserResultsPage',
      name: 'UserResultsPage',
      component: UserResultsPage
    },
    {
      path: '/MobileMenu',
      name: 'MobileMenu',
      component: MobileMenu
    },
    {
      path: '/UserInfo',
      name: 'UserInfo',
      component: UserInfo
    },
    {
      path: '/DivisionResults/:division_id/group/:group_id',
      name: 'DivisionResults',
      component: DivisionResults,
      props: route => ({ ...route.params, division_name: route.params.division_name })
    },
    {
      path: '/ReporterResults',
      name: 'ReporterResults',
      component: ReporterResults
    },
    {
      path: '/GroupsResults',
      name: 'GroupsResults',
      component: GroupsResults
    },
    {
      path: '/Feedback',
      name: 'Feedback',
      component: Feedback
    },
    // {
    //   path: '/UsersFeedback/:group_id',
    //   name: 'UsersFeedback',
    //   component: UsersFeedback,
    //   props: true
    //   // props: route => ({ ...route.params, 
    //   //                       group_name: route.params.group_name, 
    //   //                       isSingleGroup: route.params.isSingleGroup})
    // },
    {
      path: '/AdminDivisions/group/:group_id',
      name: 'AdminDivisions',
      component: AdminDivisions,
      props: route => ({ ...route.params, group_name: route.params.group_name })
    },
    {
      path: '/DivisionResults/:division_id/group/:group_id/AdminUsersResults',
      name: 'AdminUsersResults',
      component: AdminUsersResults,
      props: true
    },
    {
      path: '/Course/:id',
      name: 'CoursePage',
      component: CoursePage,
      props: true
    },
    {
      path: '/CourseResults/:group_id',
      name: 'CourseResults',
      component: CourseResults,
      props: true
    },
    {
      path: '/DivisionResults/:division_id/group/:group_id/AdminCourseResults/:course_id',
      name: 'AdminCourseResults',
      component: AdminCourseResults,
      props: true
    }
  ]
})

// Роута '/' не существует, а на /MobileMenu переводил только LoginModal при входе.
// Из-за этого уже залогиненный пользователь на телефоне открывал сайт, попадал
// на несуществующий '/', LeftMenu был скрыт (isMobile) — и видел пустой экран.
// Здесь мобильных с '/' и с несуществующих путей отправляем в мобильное меню.
router.beforeEach((to, from, next) => {
  // Кабинет доступен только при наличии соответствующей роли
  // (роли сохраняются в localStorage при входе).
  if (to.meta && to.meta.cabinetKey) {
    const cabinet = cabinetByKey(to.meta.cabinetKey)
    if (cabinet && !cabinet.hasAccess(getStoredRoles())) {
      next('/RoleSelect')
      return
    }
  }
  const isRootOrUnmatched = to.path === '/' || to.matched.length === 0
  if (!isRootOrUnmatched) {
    next()
    return
  }
  // В демо стартовая точка — выбор роли (логина нет).
  if (isDemo()) {
    next('/RoleSelect')
    return
  }
  const uaMobile = /iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent)
  const width = window.innerWidth || screen.width || 0
  if (uaMobile || (width > 0 && width <= 600)) {
    next('/MobileMenu')
  } else {
    // Десктоп оставляем как было: LeftMenu сам уводит на первый курс.
    next()
  }
})

export default router
