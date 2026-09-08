/**
 * Расчёт дат группы (начало/окончание/аттестации) от даты старта и длительности.
 * Чистые функции, без DOM — перенесены из uzd-platform-mockup/js/program-calc.js
 * (тот же расчёт, которым в разделе «Программа» размечены реальные даты
 * блоков 1–2 УЗД 2026/2027).
 */

export function parseISODate(str) {
  const [y, m, d] = str.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}

function addDays(date, days) {
  const d = new Date(date)
  d.setUTCDate(d.getUTCDate() + days)
  return d
}

function addMonths(date, months) {
  const d = new Date(date)
  const day = d.getUTCDate()
  d.setUTCDate(1)
  d.setUTCMonth(d.getUTCMonth() + months)
  const daysInTarget = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()
  d.setUTCDate(Math.min(day, daysInTarget))
  return d
}

export function formatDateRu(date) {
  if (!date) return '—'
  const dd = String(date.getUTCDate()).padStart(2, '0')
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0')
  return `${dd}.${mm}.${date.getUTCFullYear()}`
}

/**
 * startDate: Date (UTC), durationMonths: число месяцев обучения.
 * psaDate = endDate — соотношение даты итоговой аттестации и даты
 * окончания занятий не уточнено кафедрой, сейчас это одна и та же дата.
 */
export function computeProgramDates(startDate, durationMonths) {
  const endDate = addMonths(startDate, durationMonths)
  const intermediateCertDate = new Date(
    startDate.getTime() + (endDate.getTime() - startDate.getTime()) / 2,
  )
  const psaDate = endDate
  return { startDate, endDate, intermediateCertDate, psaDate }
}
