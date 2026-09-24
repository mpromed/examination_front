import test from 'node:test'
import assert from 'node:assert/strict'
import { computeAdaptiveSequence } from '@/utils/courseAdaptive'
import {
  buildHistoryItems,
  statusText,
  retakeLabel,
  itemDescription,
  retryNote,
} from '@/utils/adaptiveHistory'

/** Тема 1 курса 126 целиком: кейс 1138 и девять доработок, порог 70%. */
const COURSE_ID = 126
const THEME1 = {
  kind: 'test',
  test_id: 1138,
  pass_threshold: 70,
  remedial_test_ids: [1139, 1140, 1141, 1142, 1143, 1144, 1145, 1146, 1147],
}
const THEME2 = { kind: 'test', test_id: 1148, pass_threshold: 70, remedial_test_ids: [1149] }
const ALL = [1138, 1139, 1140, 1141, 1142, 1143, 1144, 1145, 1146, 1147]

let seq = 0
function session(testId, rightOf6) {
  seq += 1
  return {
    id: 34000 + seq,
    course_id: COURSE_ID,
    test_id: testId,
    is_complete: true,
    right_answers: rightOf6,
    wrong_answers: 6 - rightOf6,
    created_at: new Date(Date.UTC(2026, 8, 20, 9, seq)).toISOString(),
  }
}
const fail = (id) => session(id, 0)
const pass = (id) => session(id, 5)

const build = (results, steps = [THEME1, THEME2]) => computeAdaptiveSequence({
  steps, courseId: COURSE_ID, results, viewedMaterialIds: [], materialsMap: {},
})

test('провалены все десять кейсов темы — история строится и не зацикливается', () => {
  const sequence = build(ALL.map(fail))
  const before = sequence[0].remedialItems.length

  const items = buildHistoryItems(sequence)

  assert.equal(items.length, 10, 'кейс темы и девять доработок')
  assert.equal(sequence[0].remedialItems.length, before, 'исходные доработки шага не тронуты')
  assert.equal(new Set(items.map((i) => i.test_id)).size, 10, 'пункты не повторяются')
  const keys = items.map((i) => `${i.index}-${i.remedial ? 'r' : 'm'}-${i.test_id}`)
  assert.equal(new Set(keys).size, 10, 'ключи списка уникальны')
})

test('на втором круге текущий — кейс с наименьшим числом попыток', () => {
  const items = buildHistoryItems(build(ALL.map(fail)))
  const current = items.filter((i) => i.isCurrent)
  assert.equal(current.length, 1)
  assert.equal(current[0].test_id, 1138, 'попыток поровну — это кейс темы')
  assert.equal(statusText(current[0]), 'Текущий')
  assert.equal(retakeLabel(current[0]), 'Пройти')
  assert.match(itemDescription(current[0]), /Пересдайте любой кейс темы выше 70%/)

  // пересдали кейс темы и снова провалили — текущей становится первая доработка
  const next = buildHistoryItems(build([...ALL.map(fail), fail(1138)]))
  const cur2 = next.filter((i) => i.isCurrent)
  assert.equal(cur2.length, 1)
  assert.equal(cur2[0].test_id, 1139)
})

test('второй круг закрыт пересдачей — так и написано, и текущих пунктов больше нет', () => {
  const sequence = build([...ALL.map(fail), pass(1138)])
  const items = buildHistoryItems(sequence)
  const main = items.find((i) => !i.remedial)
  assert.equal(statusText(main), 'Пройден')
  assert.match(itemDescription(main), /^Зачтён с 2-й попытки\. Первая попытка: 0%$/)
  assert.equal(retakeLabel(main), 'Пройти заново')
  assert.equal(items.filter((i) => i.isCurrent).length, 0)
  // и отметка о пересдачах не обещает «в зачёт идёт первая попытка»
  assert.equal(retryNote(main), 'С 2-й попытки — 83%.')
})

test('второй круг закрыт доработкой — отмечена именно она', () => {
  const items = buildHistoryItems(build([...ALL.map(fail), fail(1138), pass(1139)]))
  const rem = items.find((i) => i.test_id === 1139)
  assert.equal(statusText(rem), 'Пройден')
  assert.match(itemDescription(rem), /^Зачтён с 2-й попытки\./)
  const main = items.find((i) => !i.remedial)
  assert.equal(statusText(main), 'Пройден', 'тема закрыта — кейс темы больше не «не пройден»')
  assert.match(itemDescription(main), /^Зачтён по доработке\./)
})

test('обычный путь: доработка с первой попытки — прежние подписи не изменились', () => {
  const items = buildHistoryItems(build([fail(1138), pass(1139)]))
  const main = items.find((i) => !i.remedial)
  const rem = items.find((i) => i.remedial)
  assert.equal(statusText(main), 'Пройден')
  assert.equal(itemDescription(main), 'Зачтён по доработке. Первая попытка: 0%')
  assert.equal(statusText(rem), 'Пройден')
  assert.equal(itemDescription(rem), 'Первая попытка: 83% (требовалось 70%)')
  assert.equal(retryNote(rem), null, 'пересдач не было — и отметки нет')
})

test('пересдача на первом круге: зачёт по первой попытке, об этом и сказано', () => {
  const items = buildHistoryItems(build([fail(1138), pass(1138)]))
  const main = items.find((i) => !i.remedial)
  assert.equal(statusText(main), 'Не пройден')
  assert.equal(retryNote(main), 'С 2-й попытки — 83%. В зачёт идёт первая попытка.')
  assert.equal(itemDescription(main), 'Первая попытка: 0% (требуется 70%)')
})

test('доработка на очереди показывается, даже если её ещё не открывали', () => {
  const items = buildHistoryItems(build([fail(1138)]))
  assert.equal(items.length, 2, 'кейс темы и первая доработка')
  const rem = items[1]
  assert.equal(rem.test_id, 1139)
  assert.equal(statusText(rem), 'Текущий')
  assert.equal(itemDescription(rem), 'Пройдите доработку, чтобы закрыть тему (требуется 70%)')
  assert.equal(items[0].isCurrent, false, 'акцент на доработке, а не на проваленном кейсе')
})

test('пересдача до конца темы: видно результат и видно, почему он не в зачёт', () => {
  // кейс темы пересдан на 83% до того, как человек прошёл остальные кейсы
  const results = [fail(1138), pass(1138), ...ALL.slice(1).map(fail)]
  const items = buildHistoryItems(build(results))
  const main = items.find((i) => !i.remedial)
  assert.equal(statusText(main), 'Не пройден')
  assert.equal(
    retryNote(main),
    'С 2-й попытки — 83%, но эта пересдача была до конца темы — в зачёт не идёт.'
  )
  // а текущим стал кейс, который человек видел реже
  const current = items.filter((i) => i.isCurrent)
  assert.equal(current.length, 1)
  assert.equal(current[0].test_id, 1139)
})

test('пустая история: попыток нет — пунктов нет', () => {
  assert.deepEqual(buildHistoryItems(build([])), [])
  assert.deepEqual(buildHistoryItems([]), [])
  assert.deepEqual(buildHistoryItems(undefined), [])
})

test('шаги-материалы в историю не попадают', () => {
  const steps = [{ kind: 'material', material_local_id: 'm1' }, THEME1]
  const items = buildHistoryItems(build([fail(1138)], steps))
  assert.equal(items.every((i) => i.kind !== 'material'), true)
  assert.equal(items.length, 2)
})
