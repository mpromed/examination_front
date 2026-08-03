/**
 * Демо-режим платформы (сборка с VITE_DEMO_MODE=true).
 *
 * Зачем: показывать ролевые кабинеты без логина и без живого бэкенда —
 * автоматический вход, все три роли сразу, заранее заполненные данные.
 * В обычной сборке isDemo() = false, и ни один вызов ниже не выполняется.
 */

import {
  DEMO_USER,
  DEMO_VIEWED_MATERIALS,
  DEMO_MATERIALS,
  DEMO_GROUP,
  DEMO_DIVISION,
  DEMO_COMPANY,
  DEMO_RESULTS,
  DEMO_GROUPS_REPORT,
  DEMO_DIVISIONS_REPORT,
  demoCourseDetail,
  demoGroupCourses,
} from './demoData'
import { viewedMaterialsStorageKey } from '@/utils/courseAdaptive'

export function isDemo() {
  return String(import.meta.env.VITE_DEMO_MODE) === 'true'
}

/** Ответ в форме axios-ответа платформы: response.data.data. */
export function demoResponse(payload, delay = 220) {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ data: { data: payload } }), delay)
  })
}

/** Прогресс демо-студента: часть материалов помечена просмотренными. */
function seedDemoProgress() {
  for (const [courseId, ids] of Object.entries(DEMO_VIEWED_MATERIALS)) {
    try {
      localStorage.setItem(
        viewedMaterialsStorageKey(courseId, DEMO_USER.login),
        JSON.stringify(ids)
      )
    } catch {
      /* приватный режим браузера */
    }
  }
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

export const demo = {
  courses: () => demoResponse(demoGroupCourses()),
  course: (id) => demoResponse(demoCourseDetail(id)),
  results: () => demoResponse(DEMO_RESULTS),
  material: (id) => demoResponse(DEMO_MATERIALS[Number(id)] || null),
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
