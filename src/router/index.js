import { createRouter, createWebHashHistory } from 'vue-router'
import SituationalTasks from '@/views/SituationalTasks.vue'
import TestsAll from '@/views/TestsAll.vue'
import UserResults from '@/views/UserResults.vue'

const router = createRouter({
  history: createWebHashHistory (import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'SituationalTasks',
      component: SituationalTasks
    },
    {
      path: '/Tests',
      name: 'TestsAll',
      component: TestsAll
    },
    {
      path: '/Results',
      name: 'UserResults',
      component: UserResults
    }
  ]
})

export default router
