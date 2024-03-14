<template lang="pug">
el-row(:gutter="24")
    el-col(:xs="6" :sm="8"  :md="3" :lg="2" class="image" :offset="0")
        el-image(class="image" :src="mProLogo")
    el-col(:xs="10" :sm="8"  :md="9" :lg="9" class="title" :offset="2")
        el-text(class="title__font") Обучающая платформа
    el-col(:xs="10" :sm="5" :md="4" :lg="3" class="avatar" :offset="11")
        el-avatar(:icon="UserFilled") {{ loginInfo.userLogin }}
        el-button(size="default" round class="exit" @click="logOut") Выход
</template>

<script setup>
import mProLogo from "@/assets/images/mPro_logo.svg";
    import {useLoginInfo} from '@/stores/logInfo'
    import { ref } from 'vue'

    const loginInfo = useLoginInfo()
    if(loginInfo.userLogin){
        localStorage.setItem('login', loginInfo.userLogin)
    }
    if(loginInfo.userName){
        localStorage.setItem('name', loginInfo.userName)
    }

    
    const logOut = () => {
    loginInfo.clearAuthorization()
    localStorage.removeItem('login')
    localStorage.removeItem('name')
    }
</script>

<style scoped>
.image{
  margin-top: 14px;
  margin-left: 0.65vw;
}
.title {
  margin-top: 38px;
}
.title__font{
    color: #274470 !important;
    font-size: 32px !important;
    font-family: 'Inter', sans-serif;
}
.avatar {
    margin-top: 4vh;
    margin-left: 29vw !important;
}
.exit {
    margin-bottom: -0.5vh;
    margin-left: 12px;
}
</style>
