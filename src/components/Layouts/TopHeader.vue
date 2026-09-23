<template lang="pug">
.top-header
  .top-header__left
    el-image.top-header__logo(:src="mProLogo")
    .top-header__brand Обучающая платформа
  .top-header__actions(v-if="!globalStore.isMobile")
    el-popover(
      placement="bottom-start"
      :width="283"
      trigger="hover"
      content="Если вы забыли пароль или у вас возникли технические проблемы, напишите на адрес support@med-game.ru"
    )
      template(#reference)
        button.help-btn(type="button")
          span.help-btn__icon ?
          span.help-btn__label Помощь
    .user-pill(v-if="loginInfo.isAuth")
      el-avatar.user-pill__avatar(:icon="UserFilled" :size="34")
      span.user-pill__name {{ loginInfo.userLogin }}
      button.user-pill__logout(type="button" @click="logOut") Выход
  RouterLink.top-header__mobile-link(:to="'/UserInfo'" v-if="globalStore.isMobile")
    el-avatar.top-header__mobile-avatar(:icon="UserFilled" :size="34")
</template>

<script setup>
import { useRouter } from 'vue-router'
import { UserFilled } from '@element-plus/icons-vue'
import mProLogo from "@/assets/images/mPro_logo.svg";
import {useGlobalStore} from '@/stores/globalStore'
import {useLoginInfo} from '@/stores/logInfo'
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
@import "@/styles/tokens.css";

/* ─── Header layout ─── */
.top-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
  padding: 0 28px;
  gap: 16px;
}

.top-header__left {
  display: flex;
  align-items: center;
  gap: 16px;
  min-width: 0;
}

.top-header__logo {
  width: 42px;
  height: 42px;
  flex-shrink: 0;
}

.top-header__brand {
  font-family: var(--font-display);
  font-size: 21px;
  font-weight: 700;
  /* Не основной текст: заголовок шапки не должен перетягивать внимание с контента. */
  color: var(--color-muted-600);
  letter-spacing: var(--letter-spacing-tight);
  line-height: 1.2;
  white-space: nowrap;
}

/* ─── Right actions ─── */
.top-header__actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

/* ─── Help button ─── */
.help-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: var(--radius-full);
  border: 1px solid var(--border);
  background: transparent;
  color: var(--mute);
  font-family: var(--font-ui);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--motion-fast);
  white-space: nowrap;
}

.help-btn:hover {
  background: var(--color-primary-50);
  border-color: var(--primary);
  color: var(--primary);
}

.help-btn__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: var(--color-muted-100);
  font-weight: 700;
  font-size: 12px;
  color: var(--color-muted-600);
  transition: all var(--motion-fast);
}

.help-btn:hover .help-btn__icon {
  background: var(--color-primary-100);
  color: var(--primary);
}

.help-btn__label {
  font-family: var(--font-ui);
}

/* ─── User pill ─── */
.user-pill {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 5px 5px 5px 5px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-full);
}

.user-pill__avatar {
  flex-shrink: 0;
  color: var(--primary) !important;
  background: var(--card) !important;
  border: 1.5px solid var(--border) !important;
}

.user-pill__name {
  font-family: var(--font-ui);
  font-size: 13px;
  font-weight: 500;
  color: var(--color-muted-700);
  white-space: nowrap;
  padding: 0 2px;
  max-width: 160px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-pill__logout {
  padding: 7px 16px;
  border-radius: var(--radius-full);
  border: none;
  background: var(--primary);
  color: white;
  font-family: var(--font-ui);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: var(--letter-spacing-wide);
  cursor: pointer;
  transition: background var(--motion-fast);
  white-space: nowrap;
}

.user-pill__logout:hover {
  background: var(--color-primary-700);
}

/* ─── Mobile avatar ─── */
.top-header__mobile-link {
  flex-shrink: 0;
}

.top-header__mobile-avatar {
  color: var(--primary) !important;
  background: var(--surface) !important;
  border: 1.5px solid var(--border) !important;
}

/* ─── Responsive ─── */
@media (max-width: 768px) {
  .top-header {
    padding: 0 16px;
  }

  .top-header__brand {
    font-size: 16px;
    font-weight: 600;
  }
}

@media (max-width: 400px) {
  .top-header__brand {
    display: none;
  }

  .top-header__left {
    gap: 8px;
  }
}
</style>
