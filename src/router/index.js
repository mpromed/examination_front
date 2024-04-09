import { createRouter, createWebHashHistory } from 'vue-router'
import TestsAll from '@/views/TestsAll.vue'
import UserResultsPage from '@/views/UserResultsPage.vue'
import GroupResults from '@/views/Admin/GroupResults.vue'
import AdminUsersResults from '@/views/Admin/AdminUsersResults.vue'
import CoursePage from '@/views/CoursePage.vue'
import CourseResults from '@/views/CourseResults.vue'
import ReporterResults from '@/views/Admin/ReporterResults.vue'
import AdminCourseResults from "@/views/Admin/AdminCourseResults.vue";

const router = createRouter({
  history: createWebHashHistory (import.meta.env.BASE_URL),
  routes: [
    {
      path: '/Tests',
      name: 'TestsAll',
      component: TestsAll
    },
    {
      path: '/UserResultsPage',
      name: 'UserResultsPage',
      component: UserResultsPage
    },
    {
      path: '/GroupResults/:group_id',
      name: 'GroupResults',
      component: GroupResults,
      props: route => ({ ...route.params, group_name: route.params.group_name })
    },
    {
      path: '/ReporterResults',
      name: 'ReporterResults',
      component: ReporterResults
    },
    {
      path: '//GroupResults/:group_id/AdminUsersResults',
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
      path: '/GroupResults/:group_id/AdminCourseResults/:course_id',
      name: 'AdminCourseResults',
      component: AdminCourseResults,
      props: true
    }
  ]
})

export default router
