import api from '@/Api/api'

// Материалы адаптивной последовательности (текст / PDF / видео).
export default {
  getMaterial(id) {
    return api().get(`user/material/${id}`)
  },
}
