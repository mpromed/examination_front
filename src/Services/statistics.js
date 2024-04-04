import api from '@/Api/api'

export default {
  getTestQuestions(id) {
    return api().get(`report/test-questions?test_id=${id}`)
  },
  getTest(id) {
    return api().get(`/test/${id}`)
  },
  getTestUsers(group_id, course_id, test_id) {
    return api().get(`report/test-users?group_id=${group_id}&course_id=${course_id}&test_id=${test_id}`)
  },
  getUserTests(group_id, course_id, login) {
    return api().get(`report/user-tests?group_id=${group_id}&course_id=${course_id}&login=${login}`)
  },
  getUserTest(login, id) {
    return api().get(`report/user-test?login=${login}&test_id=${id}`)
  },
  getUserTestAnswers(group_id, course_id, test_id, login) {
    return api().get(`report/user-test-answers?group_id=${group_id}&course_id=${course_id}&test_id=${test_id}&login=${login}`)
  },
  getGroup() {
    return api().get(`user/groups`)
  },
  getGroupStats() {
    return api().get(`report/group-stats`)
  },
  getGroupUsersStats(group_id, course_id) {
    return api().get(`report/group-users-stats?group_id=${group_id}&course_id=${course_id}`)
  },

  
  
}