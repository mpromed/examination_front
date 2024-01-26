import { createRouter, createWebHashHistory } from 'vue-router'
import SituationalTasks from '@/views/SituationalTasks.vue'
import TestsAll from '@/views/TestsAll.vue'
import UserResults from '@/views/UserResults.vue'
import AdminResults from '@/views/Admin/AdminResults.vue'
import TestResults from '@/views/Admin/TestResults.vue'
import TableResults from '@/views/Admin/TableResults.vue'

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
      path: '/Table-Results',
      name: 'TableResults',
      component: TableResults
    }
  ]
})

export default router
