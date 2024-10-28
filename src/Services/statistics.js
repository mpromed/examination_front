import api from '@/Api/api'

export default {
  getTestQuestions(id) {
    return api().get(`report/test-questions?test_id=${id}`)
  },
  getTest(id) {
    return api().get(`/test/${id}`)
  },
  getTestUsers(group_id, course_id, test_id, division_id) {
    return api().get(`report/test-users?group_id=${group_id}&course_id=${course_id}&test_id=${test_id}&company_division_id=${division_id}`)
  },
  getUserTests(group_id, course_id, login) {
    return api().get(`report/user-tests?group_id=${group_id}&course_id=${course_id}&login=${login}`)
  },
  getUserTest(group_id, course_id, id, login) {
    return api().get(`report/user-test?group_id=${group_id}&course_id=${course_id}&test_id=${id}&login=${login}`)
  },
  getTestSummary(group_id, course_id, id) {
    return api().get(`user/report/user-test?group_id=${group_id}&course_id=${course_id}&test_id=${id}`)
  },
  getUserTestAnswers(group_id, course_id, test_id, login) {
    return api().get(`report/user-test-answers?group_id=${group_id}&course_id=${course_id}&test_id=${test_id}&login=${login}`)
  },
  getGroup() {
    return api().get(`user/groups`)
  },
  getUserStatistics(group_id, course_id, test_id) {
    return api().get(`user/answers?group_id=${group_id}&course_id=${course_id}&test_id=${test_id}`)
  },
  getGroupStats() {
    return api().get(`report/group-stats`)
  },
  getGroupUsersStats(group_id, course_id, division_id) {
    return api().get(`report/group-users-stats?group_id=${group_id}&course_id=${course_id}&company_division_id=${division_id}`)
  },
  getFeedback(group_id, course_id) {
    return api().get(`report/feedback?group_id=${group_id}&course_id=${course_id}`)
  },

  ///////////// НОВАЯ СТАТИСТИКА //////////////

  getDivisionsStats() {
    return api().get(`report/divisions`)
  },
  
  
}