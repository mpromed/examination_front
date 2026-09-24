/**
 * Единый порядок кейсов внутри модуля.
 *
 * Сортировка по test_seq_no не работала: у кейсов курса это поле пустое, и
 * сравнение превращалось в NaN (или в 0 − 0), поэтому список оставался в том
 * порядке, в каком его отдал бэкенд, — по id. А id и номера заданий разошлись:
 * у теста 1159 имя «Задание 25», хотя следом идут 22, 23, 24.
 *
 * Поэтому порядок определяется по трём ключам подряд: заданный test_seq_no,
 * затем номер задания из названия, затем id.
 */

function seqRank(test) {
  const n = Number(test?.test_seq_no)
  return Number.isFinite(n) && n > 0 ? n : Infinity
}

/** Номер задания из названия: «2026 Задание 17» → 17. */
function titleNumber(test) {
  const name = String(test?.name ?? '')
  const byWord = name.match(/Задание\s*№?\s*(\d+)/i)
  if (byWord) return Number(byWord[1])
  const digits = name.match(/(\d+)\s*$/)
  return digits ? Number(digits[1]) : Infinity
}

export function compareModuleTests(a, b) {
  const ta = a?.test ?? a
  const tb = b?.test ?? b

  const sa = seqRank(ta)
  const sb = seqRank(tb)
  if (sa !== sb) return sa - sb

  const na = titleNumber(ta)
  const nb = titleNumber(tb)
  if (na !== nb) return na - nb

  return (Number(ta?.id) || 0) - (Number(tb?.id) || 0)
}

/** Не трогает исходный массив: он приходит из стора и переиспользуется. */
export function sortModuleTests(list) {
  return [...(list || [])].sort(compareModuleTests)
}
