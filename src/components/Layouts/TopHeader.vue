<template lang="pug">
el-row(:gutter="24")
    el-col(:xs="6" :sm="8"  :md="3" :lg="2" class="image" :offset="1")
        el-image(class="image_inner" :src="mProLogo")
    el-col(:xs="10" :sm="8"  :md="9" :lg="8" class="title" :offset="1")
        el-text(class="title__font") Обучающая платформа
    el-row(:xs="10" :sm="5" :md="4" :lg="4" class="avatar-exit" :offset="11")
        el-avatar(:icon="UserFilled" class="avatar")
        .user-name {{ loginInfo.userLogin }}
        el-button(size="info" color="#274470" round class="exit" @click="logOut") Выход
</template>

<script setup>
import { UserFilled } from '@element-plus/icons-vue'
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
    localStorage.removeItem('token')
}
</script>

<style scoped>
.image{
    margin-left: 4.8vw;
}
.image_inner{
    margin-top: 30px;
}
.title {
    margin-top: 38px;
    margin-left: 6vw;
}
.title__font{
    color: #274470 !important;
    font-size: 32px !important;
    font-family: 'Inter', sans-serif;
}
.avatar-exit {
    display: flex;
    justify-self: end;
    justify-content: space-between;
    min-width: 18vw;
    height: 6vh;
    background: rgb(172, 208, 255);
    border-radius: 25px;
    margin-top: 28px;
    margin-left: 24vw !important;
}
.avatar{
    margin-bottom: 6px;
    margin-left: 1vw;
    color: #274470;
    background: #f0f6ff;
}
.user-name{
    font-family: 'Inter', sans-serif;
    color: #434343;
    margin-top: 2vh;
}
.exit {
    margin-right: 1vw;
    margin-top: 12px;
}
</style>
