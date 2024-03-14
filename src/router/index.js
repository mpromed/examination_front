import { createRouter, createWebHashHistory } from 'vue-router'
import TestsAll from '@/views/TestsAll.vue'
import UserResults from '@/views/UserResults.vue'
import AdminResults from '@/views/Admin/AdminResults.vue'
import TestResults from '@/views/Admin/TestResults.vue'
import UsersResults from '@/views/Admin/UsersResults.vue'
import CoursePage from '@/views/CoursePage.vue'
import CourseResults from '@/views/CourseResults.vue'

const router = createRouter({
  history: createWebHashHistory (import.meta.env.BASE_URL),
  routes: [
    {
      path: '/Tests',
      name: 'TestsAll',
      component: TestsAll
    },
    {
      path: '/Results',
      name: 'UserResults',
      component: UserResults
    },
    {
      path: '/Admin-Results',
      name: 'AdminResults',
      component: AdminResults
    },
    {
      path: '/Test-Results',
      name: 'TestResults',
      component: TestResults
    },
    {
      path: '/Users-Results',
      name: 'UsersResults',
      component: UsersResults
    },
    {
      path: '/Course/:id',
      name: 'CoursePage',
      component: CoursePage,
      props: true
    },
    {
      path: '/CourseResults',
      name: 'CourseResults',
      component: CourseResults,
      props: true
    }
  ]
})

export default router
