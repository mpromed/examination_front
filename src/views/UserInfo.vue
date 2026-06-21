<template lang="pug">
.user-page
  .user-page__header
    RouterLink.user-page__back(to="/MobileMenu")
      i.pi.pi-arrow-left
    span.user-page__header-title Профиль

  .user-page__card
    Avatar(
      icon="pi pi-user"
      shape="circle"
      size="xlarge"
      style="background:var(--color-primary-50);color:var(--primary);border:2px solid var(--border)"
    )
    h2.user-page__name {{ loginInfo.userLogin }}
    span.user-page__role Студент

    .user-page__details
      .user-page__detail-row
        i.pi.pi-building
        span.user-page__detail-label Организация
        span.user-page__detail-value {{ globalStore.companyName || '—' }}
      .user-page__detail-row
        i.pi.pi-sitemap
        span.user-page__detail-label Подразделение
        span.user-page__detail-value {{ globalStore.divisionName || '—' }}

  .user-page__actions
    Button(
      label="Помощь"
      icon="pi pi-question-circle"
      outlined
      class="w-full"
      v-tooltip.bottom="'Если вы забыли пароль или у вас возникли технические проблемы, напишите на support@med-game.ru'"
    )
    Button(
      label="Выход"
      icon="pi pi-sign-out"
      severity="danger"
      outlined
      class="w-full"
      @click="logOut"
    )
</template>

<script setup>
import { useGlobalStore } from '@/stores/globalStore'
import { useLoginInfo } from '@/stores/logInfo'
import { useRouter } from 'vue-router'
import Avatar from 'primevue/avatar'
import Button from 'primevue/button'

const globalStore = useGlobalStore()
const loginInfo = useLoginInfo()
const router = useRouter()

const logOut = () => {
  router.push('/')
  loginInfo.clearAuthorization()
  localStorage.removeItem('login')
  localStorage.removeItem('name')
  localStorage.removeItem('token')
}
</script>

<style scoped lang="scss">
.user-page {
  width: 100%;
  min-height: 100vh;
  background: var(--surface);
  display: flex;
  flex-direction: column;
}

.user-page__header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px;
  background: var(--card);
  border-bottom: 1px solid var(--border);
}

.user-page__back {
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: var(--color-primary-50);
  color: var(--primary);
  text-decoration: none;
  font-size: 14px;
}

.user-page__header-title {
  flex: 1;
  text-align: center;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 15px;
  color: var(--text);
  margin-right: 36px;
}

.user-page__card {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  background: var(--card);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  margin: 20px 16px 0;
  padding: 28px 20px;
}

.user-page__name {
  margin: 16px 0 2px;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 18px;
  color: var(--text);
}

.user-page__role {
  font-size: 11px;
  color: var(--mute);
  text-transform: uppercase;
  letter-spacing: .06em;
}

.user-page__details {
  width: 100%;
  margin-top: 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.user-page__detail-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  text-align: left;

  i { color: var(--primary); font-size: 14px; flex-shrink: 0; }
}

.user-page__detail-label {
  font-size: 12px;
  color: var(--mute);
  flex-shrink: 0;
}

.user-page__detail-value {
  margin-left: auto;
  font-size: 13px;
  font-weight: 600;
  color: var(--text);
  text-align: right;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.user-page__actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 20px 16px;
  margin-top: auto;
}

.w-full { width: 100%; }
</style>
