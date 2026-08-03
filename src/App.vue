<template lang="pug">
div.wrapper
  LoginModal(v-if="!loginInfo.isAuth")
  //- Ролевые кабинеты рисуют собственный shell — рендерим их вне el-container,
  //- чтобы скролл жил внутри кабинета, а не на window.
  Router-view(v-if="isCabinetRoute && loginInfo.isAuth")
  el-container(v-if="showDisplay() && !isCabinetRoute")
    el-header(class="header" v-if="!globalStore.scenarioIsOpen")
      TopHeader(@click="closeScenarioDisplay")
    CompanyInfo(v-if="!globalStore.scenarioIsOpen && loginInfo.isAuth")
    el-container
      LeftMenu(@click="closeScenarioDisplay" v-if="!globalStore.scenarioIsOpen && !globalStore.isMobile")
      el-main
        el-button(v-if="globalStore.scenarioIsOpen" class="close-button" :icon="Close" @click="closeScenarioDisplay" circle)
            
        iframe(v-if="globalStore.scenarioIsOpen" ref="iframeRef" :src="globalStore.scenarioLink" class="scenario_display")

        Router-view(v-if="!globalStore.scenarioIsOpen")
  
</template>

<script setup>
import { RouterView, useRouter, useRoute } from 'vue-router'
import { computed } from 'vue'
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
import { isDemo, applyDemoSession } from '@/demo'

const globalStore = useGlobalStore()
const loginInfo = useLoginInfo()
const iframeStore = useIframeStore()
const router = useRouter()

const iframeRef = ref(null)

// Ролевые кабинеты (RoleSelect, /Cabinet/*) рисуют собственный shell
// (сайдбар + рабочая область) — старые шапку/меню на них прячем.
const route = useRoute()
const isCabinetRoute = computed(() => Boolean(route.meta && route.meta.cabinet))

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
  // innerWidth бывает 0 на момент onBeforeMount (внутри iframe, при холодной
  // загрузке) — тогда 0 <= 600 давало ложный мобильный режим на десктопе.
  // Поэтому ширина учитывается только когда она реально измерена.
  const uaMobile = /iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent)
  const width = window.innerWidth || screen.width || 0
  if (uaMobile || (width > 0 && width <= 600)) {
    globalStore.isMobile = true
  }

  // Демо-сборка: логин не спрашиваем, сразу открываем экран выбора роли.
  if (isDemo()) {
    applyDemoSession(loginInfo)
    router.push('/RoleSelect')
    return
  }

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
    try {
      const storedRoles = JSON.parse(localStorage.getItem('userRoles') || '[]')
      loginInfo.roles = Array.isArray(storedRoles) ? storedRoles : []
    } catch { loginInfo.roles = [] }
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

.main {
  margin-top: 12px;
}
.header {
  background: #f0f6ff;
  // height: 103px !important;
  height: 10vh !important;
}
.el-message-box {
  font-family: sans-serif;
}
.scenario_display {
  width: calc(100vw );
  height: calc(100vh - 4px);
}
iframe{
  border: none;
}
.close-button {
  position: absolute;
  z-index: 2;
  top: 25px;
  right: 25px;
  background-color: red !important;
}

.close-button .el-icon {
  color: white;
  font-size: 20px;
}
.title {
  margin-top: 16px;
  &__font {
    font-size: 24px !important;
    font-style: normal;
    font-weight: 700;
    line-height: 29px;
  }
}
.avatar {
  margin-top: 10px;
}
.el-text {
  color: #2c3e50;
}
.exit {
  margin-top: 4px;
  margin-left: 12px;
}
.el-main {
  padding: 0px !important;
}
</style>