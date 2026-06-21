<template lang="pug">
div.app-root
  //- Логин — поверх всего
  LoginModal(v-if="!loginInfo.isAuth")

  //- Сценарий открыт — на весь экран
  .scenario-overlay(v-if="globalStore.scenarioIsOpen")
    button.scenario-close-btn(@click="closeScenarioDisplay")
      i.pi.pi-times
    iframe(ref="iframeRef" :src="globalStore.scenarioLink" class="scenario-frame")

  //- Основной shell
  .app-shell(v-if="showDisplay()" v-show="!globalStore.scenarioIsOpen")
    //- Боковое меню
    LeftMenu(v-if="!globalStore.isMobile")

    //- Правая часть
    .app-content
      TopHeader
      CompanyInfo(v-if="!globalStore.isMobile")
      main.app-main
        RouterView
</template>

<script setup>
import { RouterView } from 'vue-router'
import CompanyInfo from '@/components/Layouts/CompanyInfo.vue'
import LeftMenu from '@/components/Layouts/LeftMenu.vue'
import TopHeader from '@/components/Layouts/TopHeader.vue'
import LoginModal from '@/components/LoginModal.vue'
import { onBeforeMount, ref, watch } from 'vue'
import { setAuthorizationHeader } from './Api/api'
import { useLoginInfo } from '@/stores/logInfo'
import { useGlobalStore } from '@/stores/globalStore'
import { ElMessageBox } from 'element-plus'

const globalStore = useGlobalStore()
const loginInfo = useLoginInfo()
const iframeRef = ref(null)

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

onBeforeMount(async () => {
  const checkMobile = () => { globalStore.isMobile = window.innerWidth <= 768 }
  checkMobile()
  window.addEventListener('resize', checkMobile)
  const token = localStorage.getItem('token')
  if (token) {
    loginInfo.isAuth = true
    loginInfo.userLogin = localStorage.getItem('login')
    loginInfo.userName = localStorage.getItem('name')
    const storedReporter = localStorage.getItem('isReporter')
    if (storedReporter === 'group-reporter' || storedReporter === 'division-reporter') {
      loginInfo.isReporter = storedReporter
    } else {
      loginInfo.isReporter = false
    }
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
