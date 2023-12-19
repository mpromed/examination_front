import api from '@/Api/api'

export default {
  getScenarious() {
    return api().get('tests')
  },
  getStatuses(data) {
    console.log(data)
    return api().get('tests/statuses', data)
  },
  getSingleScenarious(id) {
    return api().get(`test/${id}`)
  },
  
  //Ошибка
  getError() {
    return api().get(`Errorrrooororor`)
  },
  
}
