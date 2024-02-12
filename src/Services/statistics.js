import api from '@/Api/api'

export default {
  getTestQuestions(id) {
    return api().get(`report/test-questions?test_id=${id}`)
  },
  getTest(id) {
    return api().get(`/test/${id}`)
  },
  getTestUsers(id) {
    return api().get(`report/test-users?test_id=${id}`)
  },
  getUserTests(login) {
    return api().get(`report/user-tests?login=${login}`)
  },
  getUserTest(login, id) {
    return api().get(`report/user-test?login=${login}&test_id=${id}`)
  },
  getUserTestQuestions(login, id) {
    return api().get(`report/user-test-questions?login=${login}&test_id=${id}`)
  },
  getGroupStats() {
    return api().get(`report/group-stats`)
  },
  getGroupUsersStats() {
    return api().get(`report/group-users-stats`)
  },
  
  
}