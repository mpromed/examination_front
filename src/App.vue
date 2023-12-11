<template lang="pug">
div.wrapper
  //- LoginModal(v-if="!loginInfo.isAuth")
  el-container(v-if="loginInfo.isAuth")
    el-header(class="header")
        TopHeader
    el-container
      LeftMenu
      el-main
        Router-view
</template>

<script setup>
import { RouterView } from 'vue-router'
import LeftMenu from '@/components/Layouts/LeftMenu.vue'
import TopHeader from '@/components/Layouts/TopHeader.vue'
import LoginModal from '@/components/LoginModal.vue'
import { onMounted } from 'vue'
import { setAuthorizationHeader } from './Api/api'
import {useLoginInfo} from '@/stores/logInfo'

const loginInfo = useLoginInfo()

onMounted(async () => {
  const token = localStorage.getItem('token')
  if (token) {
    loginInfo.isAuth = true
    loginInfo.userLogin = localStorage.getItem('login')
    loginInfo.userName = localStorage.getItem('name')
    await setAuthorizationHeader(token)
  }
})
</script>

<style lang="scss">
main {
  margin-top: 12px;
}
.header {
  background: #F0F6FF;
  // background: $color;
  height: 103px !important;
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
  padding-top: 0px !important;
}
</style>