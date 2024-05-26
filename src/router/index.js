import { createRouter, createWebHashHistory } from 'vue-router'
import TestsAll from '@/views/TestsAll.vue'
import UserResultsPage from '@/views/UserResultsPage.vue'
import GroupResults from '@/views/Admin/GroupResults.vue'
import AdminUsersResults from '@/views/Admin/AdminUsersResults.vue'
import CoursePage from '@/views/CoursePage.vue'
import MobileMenu from '@/views/MobileMenu.vue'
import UserInfo from '@/views/UserInfo.vue'
import CourseResults from '@/views/CourseResults.vue'
import ReporterResults from '@/views/Admin/ReporterResults.vue'
import AdminCourseResults from "@/views/Admin/AdminCourseResults.vue";
import AdminDivisions from "@/views/Admin/AdminDivisions.vue";
import DivisionResults from "@/views/Admin/DivisionResults.vue";
import UsersFeedback from "@/views/Admin/Feedback/UsersFeedback.vue";
import FeedbackGroups from "@/views/Admin/Feedback/FeedbackGroups.vue";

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
      path: '/GroupResults/:group_id',
      name: 'GroupResults',
      component: GroupResults,
      props: route => ({ ...route.params, group_name: route.params.group_name })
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
      path: '/FeedbackGroups',
      name: 'FeedbackGroups',
      component: FeedbackGroups
    },
    {
      path: '/UsersFeedback/:group_id',
      name: 'UsersFeedback',
      component: UsersFeedback,
      props: route => ({ ...route.params, group_name: route.params.group_name })
    },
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

export default router
