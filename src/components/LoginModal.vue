<template>
  <div class="login-wrapper">
    <div class="login-card">
      <div class="login-brand">
        <div class="login-brand-icon">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <rect width="28" height="28" rx="8" fill="#0E7490"/>
            <path d="M14 7v14M7 14h14" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
          </svg>
        </div>
        <span class="login-brand-name">MedGame</span>
      </div>

      <h1 class="login-heading">Добро пожаловать</h1>
      <p class="login-sub">Войдите в образовательную платформу</p>

      <div class="login-form">
        <div class="p-field">
          <label class="p-field-label">Логин</label>
          <InputText
            v-model="loginPassword.login"
            placeholder="Введите логин"
            class="w-full"
            @keydown.enter="logining"
          />
        </div>

        <div class="p-field">
          <label class="p-field-label">Пароль</label>
          <Password
            v-model="loginPassword.password"
            placeholder="Введите пароль"
            :feedback="false"
            toggleMask
            class="w-full"
            inputClass="w-full"
            @keydown.enter="logining"
          />
        </div>

        <Message v-if="errorMsg" severity="error" :closable="false">{{ errorMsg }}</Message>

        <Button
          label="Войти"
          icon="pi pi-sign-in"
          iconPos="right"
          :loading="loading"
          :disabled="loading"
          class="w-full login-submit"
          @click="logining"
        />
      </div>

      <p class="login-help">
        Забыли пароль или возникли проблемы?
        <a href="mailto:support@med-game.ru" class="login-help-link">support@med-game.ru</a>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useLoginInfo } from '@/stores/logInfo'
import { useGlobalStore } from '@/stores/globalStore'
import axios from 'axios'
import { setAuthorizationHeader } from '@/Api/api.js'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import Button from 'primevue/button'
import Message from 'primevue/message'

const router = useRouter()
const loginPassword = ref({ login: '', password: '' })
const loginInfo = useLoginInfo()
const globalStore = useGlobalStore()
const loading = ref(false)
const errorMsg = ref('')

router.push('/')

const logining = () => {
  errorMsg.value = ''
  loading.value = true
  axios({
    method: 'post',
    url: `${loginInfo.authServer}/signin`,
    data: loginPassword.value,
  })
    .then((authData) => {
      loginInfo.setAuthorization({
        isAuth: true,
        userLogin: authData.data.data.login,
        userName: authData.data.data.name,
      })
      const roles = authData.data.data.roles
      if (roles.includes('group-reporter')) {
        loginInfo.isReporter = 'group-reporter'
      } else if (roles.includes('division-reporter')) {
        loginInfo.isReporter = 'division-reporter'
      } else {
        loginInfo.isReporter = false
      }
      loginInfo.roles = Array.isArray(roles) ? roles : []
      localStorage.setItem('token', authData.data.data.token.auth_token)
      localStorage.setItem('login', authData.data.data.login)
      localStorage.setItem('name', authData.data.data.name)
      localStorage.setItem('userRoles', JSON.stringify(loginInfo.roles))
      if (loginInfo.isReporter) {
        localStorage.setItem('isReporter', loginInfo.isReporter)
      } else {
        localStorage.removeItem('isReporter')
      }
      setAuthorizationHeader(authData.data.data.token.auth_token)
      // Вход всегда через экран выбора роли: у кого одна роль — увидит одну
      // карточку «Студент», у преподавателя/куратора — свои кабинеты.
      router.push('/RoleSelect')
    })
    .catch((error) => {
      errorMsg.value = 'Неверный логин или пароль'
      ElMessage.error('Неверный логин или пароль.')
      return error
    })
    .finally(() => {
      loading.value = false
    })
}
</script>

<style scoped>
.login-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  position: fixed;
  inset: 0;
  z-index: 100;
  background: linear-gradient(145deg, #ECFEFF 0%, #F0F9FF 40%, #EFF6FF 100%);
}

.login-card {
  width: 420px;
  max-width: calc(100vw - 32px);
  background: #fff;
  border-radius: 20px;
  padding: 40px 36px 32px;
  box-shadow: 0 20px 60px rgba(14,116,144,.12), 0 4px 16px rgba(15,23,42,.06);
  border: 1px solid #E2E8F0;
}

.login-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 28px;
}

.login-brand-icon { display: flex; align-items: center; }

.login-brand-name {
  font-family: 'Plus Jakarta Sans', 'Inter', sans-serif;
  font-weight: 800;
  font-size: 18px;
  letter-spacing: -0.02em;
  color: #0E7490;
}

.login-heading {
  font-family: 'Plus Jakarta Sans', 'Inter', sans-serif;
  font-size: 26px;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.02em;
  color: #0F172A;
  margin: 0 0 6px;
}

.login-sub {
  font-size: 14px;
  color: #64748B;
  margin: 0 0 28px;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.p-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.p-field-label {
  font-size: 13px;
  font-weight: 500;
  color: #334155;
}

.w-full { width: 100%; }

:deep(.p-inputtext) {
  width: 100%;
  border-radius: 10px;
  border-color: #E2E8F0;
  background: #F8FAFC;
  font-size: 14px;
}

:deep(.p-password) { width: 100%; }
:deep(.p-password-input) { width: 100%; border-radius: 10px; background: #F8FAFC; }

.login-submit {
  height: 46px;
  font-size: 15px;
  font-weight: 600;
  border-radius: 12px;
  margin-top: 4px;
  justify-content: center;
}

.login-help {
  margin: 20px 0 0;
  font-size: 12.5px;
  color: #64748B;
  text-align: center;
  line-height: 1.6;
}

.login-help-link {
  color: #0E7490;
  text-decoration: none;
  font-weight: 500;
}

.login-help-link:hover { text-decoration: underline; }

@media (max-width: 480px) {
  .login-card { padding: 28px 20px 24px; border-radius: 16px; }
  .login-heading { font-size: 22px; }
}
</style>
