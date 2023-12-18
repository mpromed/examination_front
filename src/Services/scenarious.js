import api from '@/Api/api'

export default {
  getScenarious() {
    return api().get('tests')
  },
  getSingleScenarious(id) {
    return api().get(`test/${id}`)
  },
  
  //Ошибка
  getError() {
    return api().get(`Errorrrooororor`)
  },
  
}
