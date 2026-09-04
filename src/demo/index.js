/**
 * Демо-режим платформы (сборка с VITE_DEMO_MODE=true).
 *
 * Зачем: показывать ролевые кабинеты без логина и без живого бэкенда —
 * автоматический вход, все три роли сразу, заранее заполненные данные,
 * проходимые тесты со встроенным плеером.
 * В обычной сборке isDemo() = false, и ни один вызов ниже не выполняется.
 */

import { reactive } from 'vue'
import {
  DEMO_USER,
  DEMO_VIEWED_MATERIALS,
  DEMO_GROUP,
  DEMO_DIVISION,
  DEMO_COMPANY,
  DEMO_RESULTS,
  DEMO_TESTS,
  DEMO_GROUPS_REPORT,
  DEMO_DIVISIONS_REPORT,
  demoCourseDetail,
  demoGroupCourses,
} from './demoData'

export function isDemo() {
  return String(import.meta.env.VITE_DEMO_MODE) === 'true'
}

/** Ответ в форме axios-ответа платформы: response.data.data. */
export function demoResponse(payload, delay = 220) {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ data: { data: payload } }), delay)
  })
}

/* ────────────────────────────────────────────────────────────────────────────
   Прогресс демо-студента
   ──────────────────────────────────────────────────────────────────────────── */

const SESSIONS_KEY = 'demoSessions:v1'

/**
 * Прогресс демо-студента: часть материалов помечена просмотренными.
 * Ключ повторяет формат courseAdaptive.js (`…:r<reset_counter>`);
 * у демо-курсов reset_counter отсутствует, то есть 0.
 */
function seedDemoProgress() {
  for (const [courseId, ids] of Object.entries(DEMO_VIEWED_MATERIALS)) {
    const key = `courseAdaptive:viewed:${courseId}:${DEMO_USER.login}:r0`
    try {
      // Просмотры материалов пользователь мог дополнить сам — стартовые
      // проставляем только один раз, чтобы не затирать его прогресс.
      if (localStorage.getItem(key) === null) localStorage.setItem(key, JSON.stringify(ids))
    } catch {
      /* приватный режим браузера */
    }
  }
}

/** Сессии, набранные прохождением тестов в самом демо. */
function readDemoSessions() {
  try {
    const arr = JSON.parse(localStorage.getItem(SESSIONS_KEY) || '[]')
    return Array.isArray(arr) ? arr : []
  } catch {
    return []
  }
}

/** Записать результат пройденного в демо теста (формат сессии платформы). */
export function recordDemoSession({ courseId, testId, right, wrong }) {
  const sessions = readDemoSessions()
  sessions.push({
    course_id: Number(courseId),
    test_id: Number(testId),
    is_complete: true,
    right_answers: Number(right) || 0,
    wrong_answers: Number(wrong) || 0,
  })
  try {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions))
  } catch {
    /* quota / приватный режим */
  }
  return sessions
}

/** Сбросить всё, что пользователь наделал в демо, к исходной картинке показа. */
export function resetDemoProgress() {
  try {
    localStorage.removeItem(SESSIONS_KEY)
    // сгенерированные на показе программа и расписание — тоже к исходному виду
    localStorage.removeItem('curatorProgram:v1')
    localStorage.removeItem('curatorSchedule:v1')
    // контент-банк куратора, очередь на проверку и то, что уже одобрено студенту
    localStorage.removeItem('curatorContentBank:v1')
    localStorage.removeItem('curatorDocChecklist:v1')
    localStorage.removeItem('curatorReviewQueue:v1')
    localStorage.removeItem('studentGeneratedTests:v1')
    // пакеты, импортированные из настоящего конвейера, и его manifest
    localStorage.removeItem('curatorImportedPackages:v1')
    localStorage.removeItem('curatorImportedMeta:v1')
    localStorage.removeItem('lessonPresentations:v1')
    localStorage.removeItem('lessonTests:v1')
    // заметки преподавателя к занятиям вместе с раскладкой группы по вариантам
    localStorage.removeItem('lessonNotes:v1')
    localStorage.removeItem('lessonNotesSeen:v1')
    // прогресс материалов курса — не только у фиксированных демо-курсов
    // (DEMO_VIEWED_MATERIALS), но и у сгенерированных курсов куратора: их id
    // заранее не известны, поэтому чистим по префиксу ключа целиком.
    for (let i = localStorage.length - 1; i >= 0; i -= 1) {
      const key = localStorage.key(i)
      if (key && key.startsWith('courseAdaptive:viewed:')) localStorage.removeItem(key)
    }
  } catch {
    /* приватный режим браузера */
  }
  seedDemoProgress()
}

/** Автовход: подставляем демо-пользователя со всеми тремя ролями. */
export function applyDemoSession(loginInfo) {
  loginInfo.setAuthorization({
    isAuth: true,
    userLogin: DEMO_USER.login,
    userName: DEMO_USER.name,
  })
  loginInfo.roles = [...DEMO_USER.roles]
  loginInfo.isReporter = 'group-reporter'
  try {
    localStorage.setItem('token', 'demo')
    localStorage.setItem('login', DEMO_USER.login)
    localStorage.setItem('name', DEMO_USER.name)
    localStorage.setItem('isReporter', 'group-reporter')
    localStorage.setItem('userRoles', JSON.stringify(DEMO_USER.roles))
  } catch {
    /* приватный режим браузера */
  }
  seedDemoProgress()
}

/* ────────────────────────────────────────────────────────────────────────────
   Запуск теста внутри демо
   ──────────────────────────────────────────────────────────────────────────── */

/**
 * Состояние встроенного плеера тестов. В боевой платформе тест открывается
 * в iframe плеера сценариев; в демо globalStore.openScenario вызывает
 * openDemoTest(link), а App.vue показывает DemoTestPlayer.
 */
export const demoRunner = reactive({
  open: false,
  testId: null,
  courseId: null,
})

/** Достаём id теста и курса из ссылки, которую построила платформа. */
export function openDemoTest(link) {
  const url = String(link || '')
  const testId = Number((url.match(/#\/game\/(\d+)/) || [])[1] || (url.match(/[?&]test_id=(\d+)/) || [])[1])
  const courseId = Number((url.match(/[?&]course_id=(\d+)/) || [])[1])
  if (!testId) return false
  demoRunner.testId = testId
  demoRunner.courseId = courseId || null
  demoRunner.open = true
  return true
}

export function closeDemoTest() {
  demoRunner.open = false
  demoRunner.testId = null
  demoRunner.courseId = null
}

export const demo = {
  courses: () => demoResponse(demoGroupCourses()),
  course: (id) => demoResponse(demoCourseDetail(id)),
  // Базовые результаты показа + то, что пользователь прошёл в демо сам.
  results: () => demoResponse([...DEMO_RESULTS, ...readDemoSessions()]),
  test: (id) => demoResponse(DEMO_TESTS[Number(id)] || null),
  groups: () => demoResponse({ groups: [DEMO_GROUP] }),
  company: () =>
    demoResponse({
      company: DEMO_COMPANY,
      division: DEMO_DIVISION,
      company_divisions: [DEMO_DIVISION],
    }),
  groupsStats: () => demoResponse(DEMO_GROUPS_REPORT),
  divisionsStats: () => demoResponse(DEMO_DIVISIONS_REPORT),
}
