// Реальный вызов конвейера: content_bank_ingest.py (за uzd-match-api) реально
// парсит загруженный файл, режет на чанки, считает эмбеддинги (fastembed) и
// копит их в постоянном хранилище на сервере — не подставляется на фронте,
// это ровно то, что вернул скрипт. Тот же паттерн, что matchApi.js.
import axios from 'axios'

const MATCH_API_URL = import.meta.env.VITE_MATCH_API_URL

/**
 * @param {File} file
 * @param {{fileId: string, name: string, kind: string}} meta
 * @returns {Promise<{chunksAdded: number, totalChunks: number, log?: string}>}
 */
export async function ingestContentFile(file, meta) {
  if (!MATCH_API_URL) {
    throw new Error('VITE_MATCH_API_URL не задан — сервис контент-банка не настроен для этой сборки')
  }
  const form = new FormData()
  form.append('file', file)
  form.append('fileId', meta.fileId)
  form.append('name', meta.name)
  form.append('kind', meta.kind || '')
  const { data } = await axios.post(`${MATCH_API_URL}/api/content-bank/ingest`, form, {
    timeout: 120000,
  })
  return data
}

/**
 * Вычищает из векторного хранилища все чанки, привязанные к fileId —
 * вызывается при удалении файла из контент-банка на фронте, чтобы
 * векторные данные не оставались сиротами после того, как сам файл убрали.
 * @param {string} fileId
 * @returns {Promise<{chunksRemoved: number, totalChunks: number}>}
 */
export async function deleteContentFile(fileId) {
  if (!MATCH_API_URL) {
    throw new Error('VITE_MATCH_API_URL не задан — сервис контент-банка не настроен для этой сборки')
  }
  const { data } = await axios.post(`${MATCH_API_URL}/api/content-bank/delete`, { fileId }, {
    timeout: 30000,
  })
  return data
}

/**
 * @param {string} query
 * @param {number} [top]
 * @returns {Promise<{matches: object[]}>}
 */
export async function searchContentBank(query, top = 5) {
  if (!MATCH_API_URL) {
    throw new Error('VITE_MATCH_API_URL не задан — сервис контент-банка не настроен для этой сборки')
  }
  const { data } = await axios.post(`${MATCH_API_URL}/api/content-bank/search`, { query, top }, {
    timeout: 60000,
  })
  return data
}
