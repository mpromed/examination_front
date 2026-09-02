<template lang="pug">
div.app-root
  //- Логин — поверх всего
  LoginModal(v-if="!loginInfo.isAuth")

  //- Сценарий открыт — на весь экран
  .scenario-overlay(v-if="globalStore.scenarioIsOpen")
    button.scenario-close-btn(@click="closeScenarioDisplay")
      i.pi.pi-times
    iframe(ref="iframeRef" :src="globalStore.scenarioLink" class="scenario-frame")

  //- Выбор роли — собственный полноэкранный вид, без оболочки
  RouterView(v-else-if="isRoleSelect && showDisplay()")

  //- Основная оболочка — кабинет выбранной роли.
  //- Внутри него открываются все страницы платформы: курс, результаты, отчёты.
  CabinetShell(v-else-if="activeCabinet && showDisplay()" :role="activeCabinet")
    RouterView

  //- Демо: прохождение теста встроенным плеером (вместо плеера сценариев)
  DemoTestPlayer(v-if="demoRunner.open")

  //- Служебные панели: Q+W+E — устройство генераций, Q+W+D — ТЗ тестировщику
  GenerationDocs(v-if="panels.active.value === 'docs'" @close="panels.active.value = null")
  TestingSpec(v-if="panels.active.value === 'tests'" @close="panels.active.value = null")
</template>

<script setup>
import { RouterView, useRoute, useRouter } from 'vue-router'
import LoginModal from '@/components/LoginModal.vue'
import CabinetShell from '@/components/Cabinet/CabinetShell.vue'
import DemoTestPlayer from '@/components/Cabinet/DemoTestPlayer.vue'
import GenerationDocs from '@/components/Cabinet/GenerationDocs.vue'
import TestingSpec from '@/components/Cabinet/TestingSpec.vue'
import { computed, onBeforeMount, ref, watch } from 'vue'
import axios from 'axios'
import { setAuthorizationHeader } from './Api/api'
import { useLoginInfo } from '@/stores/logInfo'
import { useGlobalStore } from '@/stores/globalStore'
import { ElMessageBox } from 'element-plus'
import { getActiveCabinet } from '@/utils/cabinetRoles'
import { isDemo, applyDemoSession, demoRunner } from '@/demo'
import { useSecretPanels } from '@/utils/useSecretPanel'

const panels = useSecretPanels()
const globalStore = useGlobalStore()
const loginInfo = useLoginInfo()
const route = useRoute()
const router = useRouter()
const iframeRef = ref(null)

const isRoleSelect = computed(() => Boolean(route.meta?.roleSelect))
// Активный кабинет пересчитывается на каждой навигации: его меняют
// экран выбора роли и переход по прямой ссылке в кабинет другой роли.
const activeCabinet = computed(() => {
  void route.fullPath
  void loginInfo.roles
  return getActiveCabinet()
})

const closeScenarioDisplay = () => {
  if (globalStore.scenarioIsOpen) {
    ElMessageBox.confirm('Закрыть сценарий?', 'Предупреждение', {
      confirmButtonText: 'Да',
      cancelButtonText: 'Нет',
      type: 'warning',
    })
      .then(() => {
        globalStore.currentCourse = null
        globalStore.closeScenario()
      })
      .catch(() => {})
  }
}

const PTLOG = '[Platform→Scenario]'

function getScenarioFrameWin() {
  return iframeRef.value?.contentWindow
    || document.querySelector('iframe.scenario-frame')?.contentWindow
    || null
}

function sendTokenToScenario(reason) {
  const win = getScenarioFrameWin()
  const token = localStorage.getItem('token')
  if (!win || !token) return
  win.postMessage({ type: 'token', token }, '*')
}

watch(() => iframeRef.value, (newVal) => {
  if (newVal) {
    newVal.onload = function () {
      sendTokenToScenario('onload')
      setTimeout(() => sendTokenToScenario('onload+400ms'), 400)
    }
    sendTokenToScenario('iframeRef:immediate')
  }
}, { flush: 'post' })

let _tokenRetryInterval = null
watch(() => globalStore.scenarioIsOpen, (isOpen) => {
  if (_tokenRetryInterval) { clearInterval(_tokenRetryInterval); _tokenRetryInterval = null }
  if (isOpen) {
    let attempts = 0
    sendTokenToScenario('scenarioOpen:attempt_0')
    _tokenRetryInterval = setInterval(() => {
      attempts++
      sendTokenToScenario(`retry:attempt_${attempts}`)
      if (attempts >= 20) { clearInterval(_tokenRetryInterval); _tokenRetryInterval = null }
    }, 600)
  }
})

async function tryAutoLoginFromUrl() {
  const params = new URLSearchParams(window.location.search)
  const auto = params.get('autologin')
  if (!auto) return false

  // Очистить параметр из URL сразу — чтобы он не остался в адресной строке
  params.delete('autologin')
  const newSearch = params.toString()
  const newUrl =
    window.location.pathname +
    (newSearch ? '?' + newSearch : '') +
    (window.location.hash || '#/')
  window.history.replaceState({}, '', newUrl)

  let login, password
  try {
    const decoded = atob(auto)
    const idx = decoded.indexOf(':')
    if (idx < 0) return false
    login = decoded.slice(0, idx)
    password = decoded.slice(idx + 1)
  } catch (e) {
    console.warn('[autologin] invalid token', e)
    return false
  }
  if (!login || !password) return false

  try {
    const res = await axios.post(`${loginInfo.authServer}/signin`, { login, password })
    const data = res?.data?.data
    const token = data?.token?.auth_token
    if (!token) return false

    loginInfo.setAuthorization({
      isAuth: true,
      userLogin: data.login,
      userName: data.name,
    })
    const roles = data.roles || []
    if (roles.includes('group-reporter')) loginInfo.isReporter = 'group-reporter'
    else if (roles.includes('division-reporter')) loginInfo.isReporter = 'division-reporter'
    else loginInfo.isReporter = false
    loginInfo.roles = roles

    localStorage.setItem('token', token)
    localStorage.setItem('login', data.login)
    localStorage.setItem('name', data.name)
    localStorage.setItem('userRoles', JSON.stringify(roles))
    if (loginInfo.isReporter) localStorage.setItem('isReporter', loginInfo.isReporter)
    else localStorage.removeItem('isReporter')
    setAuthorizationHeader(token)
    console.log('[autologin] success', { login: data.login })
    return true
  } catch (e) {
    console.warn('[autologin] signin failed', e?.response?.status)
    return false
  }
}

onBeforeMount(async () => {
  const checkMobile = () => { globalStore.isMobile = window.innerWidth <= 768 }
  checkMobile()
  window.addEventListener('resize', checkMobile)

  // Демо-сборка: логин не спрашиваем, сразу открываем экран выбора роли.
  if (isDemo()) {
    applyDemoSession(loginInfo)
    router.push('/RoleSelect')
    return
  }

  // Автовход по ?autologin=base64(login:password) — только если параметр пришёл в URL
  const autoLogged = await tryAutoLoginFromUrl()

  const token = localStorage.getItem('token')
  if (!autoLogged && token) {
    loginInfo.isAuth = true
    loginInfo.userLogin = localStorage.getItem('login')
    loginInfo.userName = localStorage.getItem('name')
    const storedReporter = localStorage.getItem('isReporter')
    if (storedReporter === 'group-reporter' || storedReporter === 'division-reporter') {
      loginInfo.isReporter = storedReporter
    } else {
      loginInfo.isReporter = false
    }
    try {
      const storedRoles = JSON.parse(localStorage.getItem('userRoles') || '[]')
      loginInfo.roles = Array.isArray(storedRoles) ? storedRoles : []
    } catch { loginInfo.roles = [] }
    setAuthorizationHeader(token)
  }
  window.addEventListener('message', (event) => {
    if (event.data === 'closeFrame') {
      globalStore.currentCourse = null
      globalStore.closeScenario()
    }
    if (event.data?.type === 'SCENARIO_PLAYER_READY') {
      sendTokenToScenario('SCENARIO_PLAYER_READY')
    }
    if (event.data?.type === 'AUTOPLAY_COMPLETE') {
      if (globalStore.scenarioIsOpen) globalStore.closeScenario()
    }
  })
})

const showDisplay = () => globalStore.isMobile || loginInfo.isAuth
</script>

<style lang="scss">
@import "@/styles/tokens.css";

*, *::before, *::after { box-sizing: border-box; }

.app-root {
  width: 100%;
  min-height: 100vh;
  font-family: var(--font-ui);
}

/* ─── Main shell: sidebar + content ─── */
.app-shell {
  display: flex;
  width: 100%;
  min-height: 100vh;
  background: var(--canvas);
}

.app-content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: var(--canvas);
}

.app-main {
  flex: 1;
  min-height: 0;
  background: var(--canvas);
}

/* ─── Scenario overlay ─── */
.scenario-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: #000;
}

.scenario-frame {
  width: 100%;
  height: 100vh;
  border: none;
  display: block;
}

.scenario-close-btn {
  position: absolute;
  top: 18px;
  right: 18px;
  z-index: 10;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: none;
  background: #DC2626;
  color: #fff;
  font-size: 16px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s;

  &:hover { background: #B91C1C; }
}

/* ─── Element Plus overrides (minimal) ─── */
.el-message-box {
  font-family: var(--font-ui);
  border-radius: var(--radius-md);
}
</style>
