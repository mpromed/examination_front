import api from '@/Api/api'
import { isDemo, demo } from '@/demo'

// Материалы адаптивной последовательности (текст / PDF / видео).
export default {
  getMaterial(id) {
    if (isDemo()) return demo.material(id)
    return api().get(`user/material/${id}`)
  },
}
