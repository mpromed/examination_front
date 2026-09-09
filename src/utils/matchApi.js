// Реальный вызов конвейера: match_program.py (за отдельным сервисом
// uzd-match-api) разбирает загруженный файл программы через Claude и ищет
// похожие кейсы в банке тестов гибридным поиском (BM25 + вектор).
// В отличие от generateProgram/generateSchedule в CuratorCabinet.vue, это
// не имитация — реальный сетевой запрос с реальным результатом.
import axios from 'axios'

const MATCH_API_URL = import.meta.env.VITE_MATCH_API_URL

/**
 * @param {File} file — .docx или .txt с программой
 * @returns {Promise<{requirements: object[], matches: object, log?: string}>}
 */
export async function matchProgram(file) {
  if (!MATCH_API_URL) {
    throw new Error('VITE_MATCH_API_URL не задан — сервис матчинга не настроен для этой сборки')
  }
  const form = new FormData()
  form.append('file', file)
  const { data } = await axios.post(`${MATCH_API_URL}/api/match`, form, {
    timeout: 120000,
  })
  return data
}
