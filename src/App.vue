<template lang="pug">
div.wrapper
  LoginModal(v-if="!loginInfo.isAuth")
  el-container(v-if="showDisplay()")
    el-header(class="header" v-if="!globalStore.scenarioIsOpen")
      TopHeader(@click="closeScenarioDisplay")
    CompanyInfo(v-if="!globalStore.scenarioIsOpen && loginInfo.isAuth && !globalStore.isMobile")
    el-container
      LeftMenu(@click="closeScenarioDisplay" v-if="!globalStore.scenarioIsOpen && !globalStore.isMobile")
      el-main
        el-button(v-if="globalStore.scenarioIsOpen" class="close-button" :icon="Close" @click="closeScenarioDisplay" circle)
            
        iframe(v-if="globalStore.scenarioIsOpen" ref="iframeRef" :src="globalStore.scenarioLink" class="scenario_display")

        Router-view(v-if="!globalStore.scenarioIsOpen")
  
</template>

<script setup>
import { RouterView, useRouter } from 'vue-router'
import CompanyInfo from '@/components/Layouts/CompanyInfo.vue'
import LeftMenu from '@/components/Layouts/LeftMenu.vue'
import TopHeader from '@/components/Layouts/TopHeader.vue'
import LoginModal from '@/components/LoginModal.vue'
import { useIframeStore } from '@/stores/iframeStore'
import { onMounted, onBeforeMount, ref, watch } from 'vue'
import { setAuthorizationHeader } from './Api/api'
import { useLoginInfo } from '@/stores/logInfo'
import { useGlobalStore } from '@/stores/globalStore'
import { ElMessage, ElMessageBox} from 'element-plus'
import { Close } from '@element-plus/icons-vue'

const globalStore = useGlobalStore()
const loginInfo = useLoginInfo()
const iframeStore = useIframeStore()
const router = useRouter()

const iframeRef = ref(null)

const closeScenarioDisplay = () => {

  if (globalStore.scenarioIsOpen) {
    ElMessageBox.confirm(
      'Закрыть сценарий ?',
      'Предупреждение',
      {
        confirmButtonText: 'Да',
        cancelButtonText: 'Нет',
        type: 'warning',
      }
    )
      .then(() => {
        globalStore.currentCourse = null
        globalStore.closeScenario()
      })
      .catch((error) => {
        console.error(error)
      })
  }
}

watch(
  () => iframeRef.value,
  (newVal) => {
    if (newVal) {
      iframeRef.value.onload = function () {
        const win = iframeRef.value?.contentWindow
        if (!win) return
        const sendToken = () => {
          const token = localStorage.getItem('token')
          if (!token) return
          win.postMessage({ type: 'token', token }, '*')
        }
        // Первый postMessage может прийти до того, как во фрейме повесится listener (MainGame onBeforeMount).
        // Первый postMessage — сразу; второй через 400ms как страховка,
        // если scenarios_front не успел повесить listener.
        // Последующие retry не нужны: scenarios_front сам запрашивает токен
        // через burstRequestScenarioPlayerTokenFromParent при необходимости.
        sendToken()
        setTimeout(sendToken, 400)
      }
    }
  }
)

onBeforeMount(async () => {
  const checkMobile = () => { globalStore.isMobile = window.innerWidth <= 768 }
  checkMobile()
  window.addEventListener('resize', checkMobile)
  const token = localStorage.getItem('token')
  // console.log(token)
  if (token) {
    loginInfo.isAuth = true
    loginInfo.userLogin = localStorage.getItem('login')
    loginInfo.userName = localStorage.getItem('name')
    loginInfo.isReporter = localStorage.getItem('isReporter')
    if(loginInfo.isReporter == "false" || null){
      loginInfo.isReporter = false
    } 
    setAuthorizationHeader(token)
  }

  //Прослушка сообщений для того чтобы закрыть фрейм
  window.addEventListener("message", (event) => {
      if (event.data === "closeFrame") {
        globalStore.currentCourse = null
        globalStore.closeScenario()
      }
    })  
  })

  const showDisplay = () => {
  return globalStore.isMobile || loginInfo.isAuth;
};
</script>

<style lang="scss">
@import "@/styles/tokens.css";

.header {
  background: var(--card);
  height: 68px !important;
  border-bottom: 1px solid var(--border);
  box-shadow: var(--shadow-xs);
  padding: 0 !important;
}

.el-message-box {
  font-family: var(--font-ui);
  border-radius: var(--radius-md);
}

.scenario_display {
  width: 100vw;
  height: calc(100vh - 4px);
}

iframe {
  border: none;
}

.close-button {
  position: absolute;
  z-index: 2;
  top: 25px;
  right: 25px;
  background-color: var(--danger) !important;
}

.close-button .el-icon {
  color: white;
  font-size: 20px;
}

.el-text {
  color: var(--text);
  font-family: var(--font-ui);
}

.el-main {
  padding: 0px !important;
}
</style>