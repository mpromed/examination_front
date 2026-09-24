import test from 'node:test'
import assert from 'node:assert/strict'
import { computeAdaptiveSequence, isSequenceComplete, themeTestIds } from '@/utils/courseAdaptive'

/**
 * Данные взяты с боевого стенда: курс 126 «Кардиология 2026», тема 1 —
 * кейс 1138 плюс доработки 1139…1147, порог 70%.
 */
const COURSE_ID = 126
const THEME1 = { kind: 'test', test_id: 1138, pass_threshold: 70, remedial_test_ids: [1139, 1140, 1141] }
const THEME2 = { kind: 'test', test_id: 1148, pass_threshold: 70, remedial_test_ids: [1149, 1150] }

let seq = 0
/** Сессия прохождения: 6 вопросов, как в кейсе 1138. */
function session(testId, rightOf6, opts = {}) {
  seq += 1
  return {
    id: 34000 + seq,
    course_id: opts.courseId ?? COURSE_ID,
    test_id: testId,
    is_complete: opts.incomplete ? false : true,
    right_answers: rightOf6,
    wrong_answers: opts.total != null ? opts.total - rightOf6 : 6 - rightOf6,
    created_at: new Date(Date.UTC(2026, 8, 20, 9, seq)).toISOString(),
  }
}
const fail = (testId) => session(testId, 2)   // 33% — ниже порога
const pass = (testId) => session(testId, 5)   // 83% — выше порога

function build(results, steps = [THEME1, THEME2]) {
  return computeAdaptiveSequence({
    steps,
    courseId: COURSE_ID,
    results,
    viewedMaterialIds: [],
    materialsMap: {},
  })
}

test('кейс темы взят с первой попытки — тема закрыта, второго круга нет', () => {
  const [t1, t2] = build([pass(1138)])
  assert.equal(t1.done, true)
  assert.equal(t1.secondRound, false)
  assert.equal(t1.retryTestId, null)
  assert.deepEqual(t1.creditedBy, { test_id: 1138, attempt: 1 })
  assert.equal(t1.remedialItems.length, 0, 'доработок без провала не бывает')
  assert.equal(t2.unlocked, true)
})

test('кейс провален — доработки появились, первая же закрывает тему', () => {
  const afterFail = build([fail(1138)])[0]
  assert.equal(afterFail.done, false)
  assert.equal(afterFail.remedialItems.length, 3)
  assert.equal(afterFail.secondRound, false, 'доработки ещё не тронуты — это не второй круг')
  assert.equal(afterFail.retryTestId, null)

  const [t1, t2] = build([fail(1138), pass(1139)])
  assert.equal(t1.done, true)
  assert.deepEqual(t1.creditedBy, { test_id: 1139, attempt: 1 })
  assert.equal(t1.remedialItems[0].passed, true)
  assert.equal(t2.unlocked, true)
})

test('пересдача до исчерпания темы шаг не открывает — перебором тест не взять', () => {
  const t1 = build([fail(1138), pass(1138)])[0]
  assert.equal(t1.done, false, 'первая попытка провалена, доработки ещё не пройдены')
  assert.equal(t1.secondRound, false)
  assert.equal(t1.bestPercent > 70, true, 'лучший результат при этом виден')
})

test('провалены ВСЕ кейсы темы — тупика нет, открывается второй круг', () => {
  const [t1, t2] = build([fail(1138), fail(1139), fail(1140), fail(1141)])
  assert.equal(t1.done, false)
  assert.equal(t1.secondRound, true)
  assert.equal(t1.retryTestId, 1138, 'попыток у всех поровну — идём с начала темы')
  assert.equal(t2.unlocked, false, 'следующая тема всё ещё закрыта')
  assert.equal(t1.remedialItems.every((r) => r.done && !r.passed), true)
})

test('второй круг: пересдача выше порога закрывает тему и открывает следующую', () => {
  const results = [fail(1138), fail(1139), fail(1140), fail(1141), pass(1138)]
  const [t1, t2] = build(results)
  assert.equal(t1.done, true)
  assert.equal(t1.secondRound, true)
  assert.equal(t1.retryTestId, null, 'пересдавать больше нечего')
  assert.deepEqual(t1.creditedBy, { test_id: 1138, attempt: 2 })
  assert.equal(t1.passAttempt, 2)
  assert.equal(t2.unlocked, true)
})

test('второй круг идёт именно по кругу — по числу попыток каждого кейса', () => {
  const results = [fail(1138), fail(1139), fail(1140), fail(1141)]
  const order = []
  for (let i = 0; i < 8; i += 1) {
    const step = build(results)[0]
    assert.equal(step.done, false)
    order.push(step.retryTestId)
    results.push(fail(step.retryTestId))
  }
  assert.deepEqual(order, [1138, 1139, 1140, 1141, 1138, 1139, 1140, 1141])
})

test('второй круг закрывается и доработкой — с той попытки, на которой взят порог', () => {
  const results = [fail(1138), fail(1139), fail(1140), fail(1141), fail(1140), pass(1140)]
  // порядок важен: обе пересдачи 1140 сделаны уже после того, как тема исчерпана
  const t1 = build(results)[0]
  assert.equal(t1.done, true)
  assert.deepEqual(t1.creditedBy, { test_id: 1140, attempt: 3 })
  assert.equal(t1.passAttempt, 0, 'кейс темы сам по себе так и не сдан')
  const rem = t1.remedialItems.find((r) => r.test_id === 1140)
  assert.equal(rem.passed, true)
  assert.equal(rem.passAttempt, 3)
  assert.equal(t1.remedialItems.find((r) => r.test_id === 1139).passed, false)
})

test('пересдача до конца темы не засчитывается и после исчерпания', () => {
  // Человек провалил кейс, тут же пересдал его на 83% — те же вопросы того же
  // кейса, — и пошёл по доработкам. Смысл адаптивного курса в том, что тему
  // закрывает ДРУГОЙ кейс, поэтому такая пересдача в зачёт не идёт.
  const results = [fail(1138), pass(1138), fail(1139), fail(1140), fail(1141)]
  const t1 = build(results)[0]
  assert.equal(t1.secondRound, true)
  assert.equal(t1.done, false, 'тема не закрыта')
  assert.equal(t1.creditedBy, null)
  assert.equal(t1.retryTestId, 1139, 'кейс 1138 пройден дважды — предлагается менее знакомый')

  // а пересдача уже на втором круге — засчитывается
  const t2 = build([...results, pass(1139)])[0]
  assert.equal(t2.done, true)
  assert.deepEqual(t2.creditedBy, { test_id: 1139, attempt: 2 })
})

test('на втором круге засчитывается только попытка после исчерпания темы', () => {
  // 1140 сдан на 83% второй попыткой ещё до того, как человек открыл 1141
  const early = [fail(1138), fail(1139), fail(1140), pass(1140), fail(1141)]
  const t1 = build(early)[0]
  assert.equal(t1.secondRound, true)
  assert.equal(t1.done, false, 'удачная попытка была до конца темы')
  const rem = t1.remedialItems.find((r) => r.test_id === 1140)
  assert.equal(rem.passed, false)
  assert.equal(rem.bestPercent > 70, true, 'при этом результат виден')

  const t2 = build([...early, pass(1140)])[0]
  assert.equal(t2.done, true)
  assert.deepEqual(t2.creditedBy, { test_id: 1140, attempt: 3 })
  assert.equal(t2.remedialItems.find((r) => r.test_id === 1140).passAttempt, 3)
})

test('тема без доработок: провал единственного кейса не запирает курс', () => {
  const steps = [{ kind: 'test', test_id: 1138, pass_threshold: 70 }, THEME2]
  const failed = build([fail(1138)], steps)[0]
  assert.equal(failed.done, false)
  assert.equal(failed.secondRound, true, 'все кейсы темы = один кейс, и он провален')
  assert.equal(failed.retryTestId, 1138)

  const [t1, t2] = build([fail(1138), pass(1138)], steps)
  assert.equal(t1.done, true)
  assert.equal(t2.unlocked, true)
})

test('порог не задан — шаг закрывает сам факт прохождения, а не вечная блокировка', () => {
  const steps = [{ kind: 'test', test_id: 1138, pass_threshold: null, remedial_test_ids: [1139] }, THEME2]
  const [t1, t2] = build([session(1138, 0)], steps)
  assert.equal(t1.done, true)
  assert.equal(t2.unlocked, true)
})

test('открыл и закрыл кейс без ответов — это не попытка и не исчерпание темы', () => {
  const empty = (id) => session(id, 0, { total: 0 })
  const t1 = build([fail(1138), empty(1139), empty(1140), empty(1141)])[0]
  assert.equal(t1.secondRound, false, 'доработки по факту не пройдены')
  assert.equal(t1.retryTestId, null)
  assert.equal(t1.remedialItems.every((r) => !r.done), true, 'все доработки ещё впереди')
})

test('незавершённая сессия и чужой курс в расчёт не идут', () => {
  const results = [
    fail(1138), fail(1139), fail(1140),
    session(1141, 2, { incomplete: true }),
    session(1141, 5, { courseId: 999 }),
  ]
  const t1 = build(results)[0]
  assert.equal(t1.secondRound, false, 'кейс 1141 ещё не пройден')
  assert.equal(t1.done, false)
})

test('ни одной попытки — обычный первый шаг, без второго круга', () => {
  const [t1, t2] = build([])
  assert.equal(t1.unlocked, true)
  assert.equal(t1.done, false)
  assert.equal(t1.secondRound, false)
  assert.equal(t1.retryTestId, null)
  assert.equal(t1.remedialItems.length, 0)
  assert.equal(t2.unlocked, false)
})

test('рандомизация: точка входа в тему другая, но исчерпание считается по всей теме', () => {
  const picked = { 1138: 1140 }   // человеку выпал кейс 1140
  const run = (results) => computeAdaptiveSequence({
    steps: [THEME1, THEME2],
    courseId: COURSE_ID,
    results,
    viewedMaterialIds: [],
    materialsMap: {},
    pickedMainByTestId: picked,
  })

  const [t1] = run([fail(1140), fail(1138), fail(1139)])
  assert.equal(t1.test_id, 1140)
  assert.equal(t1.secondRound, false, 'кейс 1141 темы ещё не пройден')

  const [t2] = run([fail(1140), fail(1138), fail(1139), fail(1141)])
  assert.equal(t2.secondRound, true)
  assert.equal(t2.retryTestId, 1140, 'второй круг начинается с кейса самого человека')
})

test('материал среди шагов: тема на втором круге держит очередь, но не ломает её', () => {
  const steps = [
    { kind: 'material', material_local_id: 'm1' },
    THEME1,
    { kind: 'material', material_local_id: 'm2' },
  ]
  const results = [fail(1138), fail(1139), fail(1140), fail(1141)]
  const seqA = computeAdaptiveSequence({
    steps, courseId: COURSE_ID, results, viewedMaterialIds: ['m1'], materialsMap: {},
  })
  assert.equal(seqA[0].done, true)
  assert.equal(seqA[1].unlocked, true)
  assert.equal(seqA[1].secondRound, true)
  assert.equal(seqA[2].unlocked, false)
  assert.equal(isSequenceComplete(seqA), false)

  const seqB = computeAdaptiveSequence({
    steps, courseId: COURSE_ID, results: [...results, pass(1141)], viewedMaterialIds: ['m1', 'm2'], materialsMap: {},
  })
  assert.equal(seqB[1].done, true)
  assert.equal(isSequenceComplete(seqB), true)
})

test('состав темы: без повторов, главный кейс первым', () => {
  assert.deepEqual(themeTestIds(THEME1), [1138, 1139, 1140, 1141])
  assert.deepEqual(themeTestIds({ test_id: 1138, remedial_test_ids: [1139, 1138, 1139] }), [1138, 1139])
  assert.deepEqual(themeTestIds({ test_id: 1138 }), [1138])
})
