import api from '@/Api/api'

export default {
  getMaterial(id) {
    return api().get(`user/material/${id}`)
  },
}
