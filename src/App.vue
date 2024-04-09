<template lang="pug">
div.wrapper
  LoginModal(v-if="!loginInfo.isAuth")
  el-container(v-if="loginInfo.isAuth")
    el-header(class="header" v-if="!globalStore.scenarioIsOpen")
      TopHeader(@click="closeScenarioDisplay")
    CompanyInfo(v-if="!globalStore.scenarioIsOpen")
    el-container
      LeftMenu(@click="closeScenarioDisplay" v-if="!globalStore.scenarioIsOpen")
      el-main
        el-button(v-if="globalStore.scenarioIsOpen" class="close-button" :icon="Close" @click="closeScenarioDisplay" circle)
            
        iframe(v-if="globalStore.scenarioIsOpen" :src="globalStore.scenarioLink" class="scenario_display")
        //- iframe(v-if="false" :src="globalStore.scenarioLink" class="scenario_display")
        Router-view
</template>

<script setup>
import { RouterView } from 'vue-router'
import CompanyInfo from '@/components/Layouts/CompanyInfo.vue'
import LeftMenu from '@/components/Layouts/LeftMenu.vue'
import TopHeader from '@/components/Layouts/TopHeader.vue'
import LoginModal from '@/components/LoginModal.vue'
import { onMounted } from 'vue'
import { setAuthorizationHeader } from './Api/api'
import { useLoginInfo } from '@/stores/logInfo'
import { useGlobalStore } from '@/stores/globalStore'
import { ElMessage, ElMessageBox} from 'element-plus'
import { Close } from '@element-plus/icons-vue'

const globalStore = useGlobalStore()
const loginInfo = useLoginInfo()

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
        globalStore.closeScenario()
      })
      .catch(() => {})
  }
}

onMounted(async () => {
  const token = localStorage.getItem('token')
  if (token) {
    loginInfo.isAuth = true
    loginInfo.userLogin = localStorage.getItem('login')
    loginInfo.userName = localStorage.getItem('name')
    setAuthorizationHeader(token)
  }

  //Прослушка сообщений для того чтобы закрыть фрейм
  window.addEventListener("message", (event) => {
      if (event.data === "closeFrame") {
        globalStore.closeScenario()
      }
    })  
  })

</script>

<style lang="scss">
.main {
  margin-top: 12px;
}
.header {
  background: #f0f6ff;
  height: 103px !important;
}
.el-message-box {
  font-family: sans-serif;
}
.scenario_display {
  width: 100vw;
  height: 100vh;
}
.close-button {
  position: absolute;
  top: 25px;
  right: 25px;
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