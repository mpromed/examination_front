<template lang="pug">
header.top-header
  .top-header__left
    //- На мобильном — кнопка гамбургера
    Button.top-header__menu-btn(
      v-if="globalStore.isMobile"
      icon="pi pi-bars"
      text
      severity="secondary"
      @click="router.push('/MobileMenu')"
    )
    img.top-header__logo(:src="mProLogo" alt="MedGame" v-if="globalStore.isMobile")

  .top-header__right
    //- Помощь
    Button.help-btn(
      label="Помощь"
      icon="pi pi-question-circle"
      text
      severity="secondary"
      v-tooltip.bottom="'Напишите на support@med-game.ru'"
    )

    //- Разделитель
    Divider(layout="vertical" style="height:24px;margin:0 4px")

    //- Пользователь
    .user-chip(v-if="loginInfo.isAuth")
      Avatar(
        icon="pi pi-user"
        shape="circle"
        size="normal"
        style="background:var(--color-primary-50);color:var(--primary);border:1.5px solid var(--border)"
      )
      .user-chip__info
        span.user-chip__name {{ loginInfo.userLogin }}
        span.user-chip__role Студент
      Button(
        label="Выход"
        icon="pi pi-sign-out"
        text
        severity="secondary"
        size="small"
        @click="logOut"
      )
</template>

<script setup>
import { useRouter } from 'vue-router'
import mProLogo from '@/assets/images/mPro_logo.svg'
import { useGlobalStore } from '@/stores/globalStore'
import { useLoginInfo } from '@/stores/logInfo'
import Button from 'primevue/button'
import Avatar from 'primevue/avatar'
import Divider from 'primevue/divider'

const globalStore = useGlobalStore()
const loginInfo = useLoginInfo()
const router = useRouter()

if (loginInfo.userLogin) localStorage.setItem('login', loginInfo.userLogin)
if (loginInfo.userName) localStorage.setItem('name', loginInfo.userName)

const logOut = () => {
  router.push('/')
  loginInfo.clearAuthorization()
  localStorage.removeItem('login')
  localStorage.removeItem('name')
  localStorage.removeItem('token')
  localStorage.removeItem('isReporter')
}
</script>

<style scoped lang="scss">
.top-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: clamp(58px, 4.5vw, 72px);
  padding: 0 var(--gutter);
  background: #fff;
  border-bottom: 1px solid #E2E8F0;
  gap: 16px;
  flex-shrink: 0;
}

.top-header__left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.top-header__logo {
  height: 28px;
  width: auto;
}

.top-header__right {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-left: auto;
}

.help-btn {
  font-size: 13px !important;
  color: #64748B !important;
}

.user-chip {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 6px 4px 6px;
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  border-radius: 40px;
}

.user-chip__info {
  display: flex;
  flex-direction: column;
  padding: 0 2px;
}

.user-chip__name {
  font-size: 13px;
  font-weight: 600;
  color: #0F172A;
  line-height: 1.3;
  max-width: 140px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.user-chip__role {
  font-size: 10px;
  color: #64748B;
  text-transform: uppercase;
  letter-spacing: .05em;
}

@media (max-width: 768px) {
  .top-header { padding: 0 16px; }
  .help-btn { display: none !important; }
  .user-chip { display: none; }
}
</style>
