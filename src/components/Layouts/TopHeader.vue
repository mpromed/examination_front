<template lang="pug">
el-row(:gutter="24")
    el-col(:xs="6" :sm="8"  :md="3" :lg="2" class="image" :offset="1")
        el-image(class="image_inner" :src="mProLogo")
    el-col(:xs="7" :sm="8"  :md="9" :lg="8" class="title" :offset="1")
        .title__text Обучающая платформа
    el-row(:xs="6" :sm="5"  :md="5" :lg="2" class="help" :offset="1" v-if="!globalStore.isMobile")
        el-popover(
            class="popover"
            placement="bottom-start"
            :width="283"
            trigger="hover"
            content="Если вы забыли пароль или у вас возникли технические проблемы, напишите на адрес support@med-game.ru "
        )
            template(#reference)
                el-button( size="info" color="#F0F6FF" round class="help-btn") 
                    .help-qm ?
                    .help-btn-text Помощь
    el-row(:xs="6" :sm="5" :md="4" :lg="4" class="avatar-exit" :offset="11" v-if="loginInfo.isAuth && !globalStore.isMobile")
        el-button( size="info" color="#0E7C86" round class="exit" @click="router.push('/RoleSelect')") Личный кабинет
        el-avatar(:icon="UserFilled" class="avatar")
        .user-name {{ loginInfo.userLogin }}
        el-button( size="info" color="#274470" round class="exit" @click="logOut") Выход
    RouterLink(:to="'/UserInfo'")
        el-avatar(:icon="UserFilled" class="avatar" v-if="globalStore.isMobile")
</template>

<script setup>
import { useRouter } from 'vue-router'
import { UserFilled } from '@element-plus/icons-vue'
import mProLogo from "@/assets/images/mPro_logo.svg";
import {useGlobalStore} from '@/stores/globalStore'
import {useLoginInfo} from '@/stores/logInfo'
import { ref } from 'vue'

const globalStore = useGlobalStore()
const router = useRouter()

const loginInfo = useLoginInfo()
if(loginInfo.userLogin){
    localStorage.setItem('login', loginInfo.userLogin)
}
if(loginInfo.userName){
    localStorage.setItem('name', loginInfo.userName)
}


const logOut = () => {
    router.push('/')
    loginInfo.clearAuthorization()
    localStorage.removeItem('login')
    localStorage.removeItem('name')
    localStorage.removeItem('token')
    localStorage.removeItem('isReporter')
}
</script>

<style scoped>
.image{
    margin-left: 4.8vw;
}
.image_inner{
    margin-top: 3vh;
}
.el-button.is-round {
    padding: 0.7vh 1vw;
}
.title {
    margin-top: 3.2vh;
    margin-left: 6vw;
}
.title__text{
    color: #274470 !important;
    font-size: 32px;
    font-family: 'Inter', sans-serif;
    font-weight: 600;
}
.avatar-exit {
    display: flex;
    justify-self: end;
    justify-content: space-between;
    min-width: 18vw;
    height: 6vh;
    background: rgb(172, 208, 255);
    border-radius: 25px;
    margin-top: 2vh;
    margin-left: 1vw;
}
.avatar{
    margin-top: 0.75vh;
    margin-bottom: 6px;
    margin-left: 1vw;
    color: #274470;
    background: #f0f6ff;
}
.el-avatar {
    height: 4.5vh;
    width: 4.5vh;
}
.user-name{
    font-family: 'Inter', sans-serif;
    color: #434343;
    margin-top: 2vh;
}
.exit {
    margin-right: 1vw;
    align-self: center;
}
.help{
    align-self: end;
    padding-left: 14vw;
}
.help-btn{
    padding: 2.9vh 2vh !important;
    border-radius: 25px !important;
    border: 1px solid #434343;
}
.help-btn-text{
    margin-left: 1vw;
}
.el-popper{
    font-family: 'Inter', sans-serif !important;
}
</style>
