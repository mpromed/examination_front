// Реальные вызовы конвейера через uzd-match-api: match_program.py (поиск
// совпадений с банком тестов) и build_program_tree.py (структура программы
// из документов). Ни один результат не подставляется на фронте — это
// реальные сетевые запросы, ответ ровно тот, что вернул Python-скрипт.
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

/**
 * @param {File[]} files — один или несколько .docx/.txt документов программы
 * @returns {Promise<{specialty: string, blocks: object[], log?: string}>}
 */
export async function generateProgramTree(files) {
  if (!MATCH_API_URL) {
    throw new Error('VITE_MATCH_API_URL не задан — сервис генерации не настроен для этой сборки')
  }
  const form = new FormData()
  for (const file of files) form.append('files', file)
  const { data } = await axios.post(`${MATCH_API_URL}/api/generate-program`, form, {
    timeout: 120000,
  })
  return data
}
