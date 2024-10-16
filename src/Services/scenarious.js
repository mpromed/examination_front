import api from '@/Api/api'

export default {
  getScenarious() {
    return api().get('user/tests')
  },
  getStatuses(data) {
    return api().put('user/tests/statuses', data )
  },
  getSingleScenarious(id) {
    return api().get(`user/test/${id}`)
  },
  getCourses() {
    return api().get(`user/courses`)
  },
  getGroupCourses(id) {
    return api().get(`user/courses?group_id=${id}`)
  },
  getCourse(id, group_id, division_id) {
    return api().get(`user/course/${id}?group_id=${group_id}&division_id=${division_id}`)
  },
  getCompany() {
    return api().get(`user/company`)
  },
  //Временно записываем токен в бэк
  createUUIDToken() {
    return api().post(`user/tmp-token`)
  },
  getResults() {
    return api().get('user/results')
  },
  getSingleResult(id) {
    return api().get(`user/test/${id}/answers`)
  },
  //Ошибка
  getError() {
    return api().get(`Errorrrooororor`)
  },
  
}
