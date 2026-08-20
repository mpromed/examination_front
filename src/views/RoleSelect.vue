<template>
  <div class="cab">
    <div class="cab-role-select" :style="{ '--rs-cols': cabinets.length }">
      <div class="rs-top"><ThemeToggle /></div>
      <div class="rs-eyebrow">{{ demoMode ? 'ДЕМО-ВЕРСИЯ · АДАПТИВНОЕ ОБУЧЕНИЕ' : 'ПЛАТФОРМА · АДАПТИВНОЕ ОБУЧЕНИЕ' }}</div>
      <div class="rs-title">{{ cabinets.length > 1 ? 'Выберите роль' : 'Личный кабинет' }}</div>
      <div class="rs-sub">
        <template v-if="demoMode">
          Демонстрационный стенд: данные учебные, вход выполнен автоматически.
          Открыты все три кабинета — выберите любой.
        </template>
        <template v-else>
          {{ userName ? userName + ' · ' : '' }}Доступ к кабинетам определяется вашими ролями на платформе.
        </template>
      </div>
      <div class="rs-cards">
        <button
          v-for="c in cabinets"
          :key="c.key"
          class="rs-card"
          :style="{ '--rc': c.color }"
          @click="enter(c)"
        >
          <CabIcon class="rs-glyph" :name="GLYPHS[c.key]" strokeWidth="1.4" />
          <h3>{{ c.title }}</h3>
          <p>{{ c.subtitle }}</p>
          <svg class="rs-trace" viewBox="0 0 260 34" fill="none">
            <path :d="TRACES[c.key]" :stroke="c.color" stroke-width="1.6" />
          </svg>
          <span class="rs-cta">Открыть кабинет →</span>
        </button>
      </div>
      <button v-if="!demoMode" class="rs-exit" @click="logout">Выйти из аккаунта</button>
      <button v-else class="rs-exit" @click="resetDemo">
        {{ resetDone ? 'Прогресс сброшен ✓' : 'Сбросить демо-прогресс' }}
      </button>

      <div class="auth-overlay" :class="{ show: authShow }" :style="{ '--rc': authColor }">
        <div class="auth-scan-wrap"><div class="auth-scan"></div></div>
        <div class="auth-role">{{ authRole }}</div>
        <div class="auth-status">{{ authStatus }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { useLoginInfo } from '@/stores/logInfo'
import { availableCabinets, setActiveCabinet, homeRoute } from '@/utils/cabinetRoles'
import CabIcon from '@/components/Cabinet/CabIcon.vue'
import ThemeToggle from '@/components/Cabinet/ThemeToggle.vue'
import { isDemo, resetDemoProgress } from '@/demo'

const router = useRouter()
const loginInfo = useLoginInfo()

const GLYPHS = { student: 'user', teacher: 'teach', curator: 'stats' }
const TRACES = {
  student: 'M4 10 Q40 6 60 20 Q75 30 90 26 L92 10 Q120 4 150 16 Q170 24 190 12 Q210 4 240 18',
  teacher: 'M4 22 L40 22 L40 8 L90 8 L90 24 L130 24 L130 12 L180 12 L180 20 L240 20',
  curator: 'M4 6 L20 6 L20 28 L60 28 L60 14 L100 14 L100 22 L150 22 L150 4 L200 4 L200 18 L240 18',
}
const AUTH_STEPS = ['Проверка доступа…', 'Загрузка кабинета…', 'Готово']

const demoMode = isDemo()
const cabinets = computed(() => availableCabinets(loginInfo.roles))
const userName = computed(() => loginInfo.userName || loginInfo.userLogin || '')

const authShow = ref(false)
const authRole = ref('')
const authStatus = ref('')
const authColor = ref('#7FB9BD')
let authTimer = null
let navTimer = null

const enter = (cabinet) => {
  clearInterval(authTimer)
  clearTimeout(navTimer)
  authRole.value = cabinet.title
  authColor.value = cabinet.color
  authShow.value = true
  let stepI = 0
  authStatus.value = AUTH_STEPS[0]
  authTimer = setInterval(() => {
    stepI += 1
    if (stepI < AUTH_STEPS.length) authStatus.value = AUTH_STEPS[stepI]
  }, 320)
  navTimer = setTimeout(() => {
    clearInterval(authTimer)
    // Выбранная роль определяет сайдбар-оболочку для всего приложения.
    setActiveCabinet(cabinet.key)
    router.push(homeRoute(cabinet.key))
  }, 1000)
}

// Показ можно начать «с чистого листа»: убирает пройденные в демо тесты
// и возвращает исходную картинку прогресса.
const resetDone = ref(false)
const resetDemo = () => {
  resetDemoProgress()
  resetDone.value = true
  setTimeout(() => { resetDone.value = false }, 2500)
}

const logout = () => {
  localStorage.removeItem('token')
  loginInfo.clearAuthorization()
  window.location.reload()
}

onBeforeUnmount(() => {
  clearInterval(authTimer)
  clearTimeout(navTimer)
})
</script>
