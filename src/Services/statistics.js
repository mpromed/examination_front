import api from '@/Api/api'
import { isDemo, demo } from '@/demo'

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
    return api().get(`user/report/answers?group_id=${group_id}&course_id=${course_id}&test_id=${id}`)
  },

  // getTestSummary(group_id, course_id, id) {
  //   return api().get(`user/answers?group_id=${group_id}&course_id=${course_id}&test_id=${id}`)
  // },

  getUserTestAnswers(group_id, course_id, test_id, login) {
    return api().get(`report/user-test-answers?group_id=${group_id}&course_id=${course_id}&test_id=${test_id}&login=${login}`)
  },
  getGroup() {
    if (isDemo()) return demo.groups()
    return api().get(`user/groups`)
  },
  getUserStatistics(group_id, course_id, test_id) {
    return api().get(`user/answers?group_id=${group_id}&course_id=${course_id}&test_id=${test_id}`)
  },
  getReportGroups() {
    return api().get(`report/groups`)
  },
  getGroupStats() {
    return api().get(`report/group-stats`)
  },
  getGroupUsersStats(group_id, course_id, division_id) {
    return api().get(`report/group-users-stats?group_id=${group_id}&course_id=${course_id}&company_division_id=${division_id}`)
  },

  ///////////// НОВАЯ СТАТИСТИКА //////////////

  getDivisionsStats(division_id, course_id, test_id, login, type) {
    if (isDemo()) return demo.divisionsStats()
    const params = new URLSearchParams();
  
    if (division_id !== undefined) {
      params.append('division_id', division_id);
    }
  
    if (course_id !== undefined) {
      params.append('course_id', course_id);
    }
  
    if (test_id !== undefined && test_id !== null) {
      params.append('test_id', test_id);
    }
  
    if (login !== undefined && login !== null) {
      params.append('login', login);
    }

    if (type !== undefined && type !== null) {
      params.append('type', type)
    }
  
    return api().get(`report/divisions?${params.toString()}`);
  },

  getGroupsStats(group_id, course_id, test_id, login, type) {
    if (isDemo()) return demo.groupsStats()
    const params = new URLSearchParams();
  
    if (group_id !== undefined) {
      params.append('group_id', group_id);
    }
  
    if (course_id !== undefined) {
      params.append('course_id', course_id);
    }
  
    if (test_id !== undefined && test_id !== null) {
      params.append('test_id', test_id);
    }
  
    if (login !== undefined && login !== null) {
      params.append('login', login);
    }

    if (type !== undefined && type !== null) {
      params.append('type', type)
    }
  
    return api().get(`report/groups?${params.toString()}`);
  },

  getNewFeedback(division_id, course_id, test_id, login, type) {
    const params = new URLSearchParams();
  
    if (division_id !== undefined) {
      params.append('division_id', division_id);
    }
  
    if (course_id !== undefined) {
      params.append('course_id', course_id);
    }
  
    if (test_id !== undefined && test_id !== null) {
      params.append('test_id', test_id);
    }
  
    if (login !== undefined && login !== null) {
      params.append('login', login);
    }

    if (type !== undefined && type !== null) {
      params.append('type', type)
    }
  
    return api().get(`report/divisions/feedback?${params.toString()}`);
  },

  getSummary() {
    if (isDemo()) return demo.results()
    return api().get(`user/results`)
  },
  
  
}