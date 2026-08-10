/**
 * Практический трек — обращения к домену practice на бэкенде.
 *
 * В демо-сборке и пока модуль выключен флагом feature.practice_track данные
 * берутся из локальной модели (utils/practiceTrack.js): экран выглядит и
 * считает так же, но ничего не отправляет на сервер.
 */

import api from '@/Api/api'
import { isDemo } from '@/demo'
import * as track from '@/utils/practiceTrack'

const local = (payload) => Promise.resolve({ data: { data: payload } })

export default {
  getRubrics() {
    if (isDemo()) return local(track.RUBRICS)
    return api().get('practice-rubrics')
  },
  getRubric(id) {
    if (isDemo()) return local(track.findRubric(id))
    return api().get(`practice-rubric/${id}`)
  },
  getRubricSessions(id) {
    if (isDemo()) return local(track.sessions().filter((s) => String(s.rubricId) === String(id)))
    return api().get(`practice-rubric/${id}/sessions`)
  },
  getUserProgress(userId) {
    if (isDemo()) return local(track.progress().filter((p) => String(p.userId) === String(userId)))
    return api().get(`practice-user/${userId}/progress`)
  },
  // Балл и номер попытки считает бэкенд: снаружи их присылать нельзя.
  recordSession(payload) {
    if (isDemo()) return local(track.recordSession(payload))
    return api().post('practice-sessions', payload)
  },
}
