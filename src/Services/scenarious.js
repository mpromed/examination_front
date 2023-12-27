import api from '@/Api/api'

export default {
  getScenarious() {
    return api().get('tests')
  },
  getStatuses(data) {
    return api().put('tests/statuses', data )
  },
  getSingleScenarious(id) {
    return api().get(`test/${id}`)
  },
  
  //Временно записываем токен в бэк
  createUUIDToken() {
    return api().post(`tmp-token`)
  },
  getResults() {
    return api().get('results')
  },
  getSingleResult(id) {
    return api().get(`test/${id}/answers`)
  },
  //Ошибка
  getError() {
    return api().get(`Errorrrooororor`)
  },
  
}
