<template lang="pug">
.user-wrapper
    .user-container
        .info-container
            .user-info
                .user Пользователь
                .user-login  {{ loginInfo.userLogin }}
                .company {{ globalStore.companyName }}
                .division {{ globalStore.divisionTitle }}
            RouterLink(:to="'/MobileMenu'" class="back-btn")
                el-button(type="plain" :icon="Back" plain)
        el-button(size="info" color="#274470" class="exit-button" @click="logOut") Выход
        el-popover(
            class="popover"
            placement="bottom-start"
            :width="283"
            trigger="hover"
            content="Если вы забыли пароль или у вас возникли технические проблемы, напишите на адрес support@med-game.ru "
        )
            template(#reference)
                el-button(size="info" color="#ffffff" class="help-button") Помощь
    
</template>

<script setup>
import {useGlobalStore} from '@/stores/globalStore'
import {useLoginInfo} from '@/stores/logInfo'
import scenarious from '@/Services/scenarious'
import { ref, onBeforeMount } from 'vue'
import { Back } from '@element-plus/icons-vue'

const globalStore = useGlobalStore()
const loginInfo = useLoginInfo()

const logOut = () => {
    loginInfo.clearAuthorization()
    localStorage.removeItem('login')
    localStorage.removeItem('name')
    localStorage.removeItem('token')
}


onBeforeMount(() => {

})

</script>

<style lang="scss">

</style>