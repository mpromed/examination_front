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
import { cabinetByKey, getActiveCabinet, getStoredRoles, homeRoute, setActiveCabinet } from '@/utils/cabinetRoles'

const router = createRouter({
  history: createWebHashHistory (import.meta.env.BASE_URL),
  routes: [

    ////// РОЛЕВЫЕ КАБИНЕТЫ
    // Кабинет — оболочка всего приложения (см. App.vue): страницы платформы
    // (курс, результаты, отчёты) открываются внутри выбранного кабинета.
    {
      path: '/RoleSelect',
      name: 'RoleSelect',
      component: RoleSelect,
      meta: { roleSelect: true }
    },
    {
      path: '/cab/student/:page?',
      name: 'StudentCabinet',
      component: StudentCabinet,
      meta: { cabinet: 'student' }
    },
    {
      // второй сегмент — конкретное занятие на странице материалов
      path: '/cab/teacher/:page?/:sub?',
      name: 'TeacherCabinet',
      component: TeacherCabinet,
      meta: { cabinet: 'teacher' }
    },
    {
      path: '/cab/curator/:page?',
      name: 'CuratorCabinet',
      component: CuratorCabinet,
      meta: { cabinet: 'curator' }
    },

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

// Вход в приложение всегда через выбор роли: пока роль не выбрана, любой
// маршрут ведёт на /RoleSelect. Выбранная роль определяет сайдбар-оболочку,
// внутри которой открываются все страницы платформы.
router.beforeEach((to, from, next) => {
  if (to.meta?.roleSelect) {
    next()
    return
  }

  const active = getActiveCabinet()
  if (!active) {
    next('/RoleSelect')
    return
  }

  // Прямая ссылка на кабинет другой роли: если роль доступна — переключаем
  // оболочку на неё, иначе возвращаем в свой кабинет.
  if (to.meta?.cabinet && to.meta.cabinet !== active) {
    const cabinet = cabinetByKey(to.meta.cabinet)
    if (cabinet && cabinet.hasAccess(getStoredRoles())) {
      setActiveCabinet(to.meta.cabinet)
    } else {
      next(homeRoute(active))
      return
    }
  }

  if (to.path === '/' || to.matched.length === 0) {
    next(homeRoute(active))
    return
  }

  next()
})

export default router
