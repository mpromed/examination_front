<template>
  <div class="login-modal-wrapper">
    <div class="login-card">
      <!-- Brand mark -->
      <div class="login-brand">
        <div class="login-brand__icon">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <rect width="28" height="28" rx="8" fill="#0E7490"/>
            <path d="M14 7v14M7 14h14" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
          </svg>
        </div>
        <span class="login-brand__name">MedGame</span>
      </div>

      <h1 class="login-heading">Добро пожаловать</h1>
      <p class="login-sub">Войдите в образовательную платформу</p>

      <div class="login-form">
        <div class="field">
          <label class="field__label" for="login-username">Логин</label>
          <input
            class="field__input"
            id="login-username"
            type="text"
            placeholder="Введите логин"
            v-model="loginPassword.login"
            @keydown.enter="logining"
          />
        </div>

        <div class="field">
          <label class="field__label" for="login-password">Пароль</label>
          <div class="field__input-wrap">
            <input
              class="field__input"
              id="login-password"
              :type="showPwd ? 'text' : 'password'"
              placeholder="Введите пароль"
              v-model="loginPassword.password"
              @keydown.enter="logining"
            />
            <button class="field__eye" type="button" @click="showPwd = !showPwd" tabindex="-1">
              <svg v-if="!showPwd" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
              </svg>
              <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/>
                <line x1="1" y1="1" x2="23" y2="23"/>
              </svg>
            </button>
          </div>
        </div>

        <div v-if="errorMsg" class="login-error">{{ errorMsg }}</div>

        <button class="login-btn" @click="logining" :disabled="loading">
          <span v-if="loading" class="login-btn__spinner"></span>
          <span>{{ loading ? 'Вход…' : 'Войти' }}</span>
        </button>
      </div>

      <p class="login-help">
        Забыли пароль или возникли проблемы?
        <a href="mailto:support@med-game.ru" class="login-help__link">support@med-game.ru</a>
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

const router = useRouter()

const loginPassword = ref({ login: '', password: '' })
const loginInfo = useLoginInfo()
const globalStore = useGlobalStore()
const showPwd = ref(false)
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
        loginInfo.isReporter = null
      }

      localStorage.setItem('token', authData.data.data.token.auth_token)
      localStorage.setItem('isReporter', loginInfo.isReporter)
      setAuthorizationHeader(authData.data.data.token.auth_token)
      router.push('/')
      if (globalStore.isMobile) {
        router.push('/MobileMenu')
      }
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
.login-modal-wrapper {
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
  background: #ffffff;
  border-radius: 20px;
  padding: 40px 36px 32px;
  box-shadow: 0 20px 60px rgba(14, 116, 144, 0.12), 0 4px 16px rgba(15, 23, 42, 0.06);
  border: 1px solid #E2E8F0;
}

.login-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 28px;
}

.login-brand__icon {
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-brand__name {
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
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  color: #64748B;
  margin: 0 0 28px;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field__label {
  font-family: 'Inter', sans-serif;
  font-size: 13px;
  font-weight: 500;
  color: #334155;
}

.field__input-wrap {
  position: relative;
}

.field__input {
  width: 100%;
  padding: 11px 14px;
  border: 1.5px solid #E2E8F0;
  border-radius: 10px;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  color: #0F172A;
  background: #F8FAFC;
  outline: none;
  transition: border-color 0.15s, box-shadow 0.15s, background 0.15s;
  box-sizing: border-box;
}

.field__input:focus {
  border-color: #0E7490;
  background: #fff;
  box-shadow: 0 0 0 3px rgba(14, 116, 144, 0.12);
}

.field__input::placeholder {
  color: #94A3B8;
}

.field__input-wrap .field__input {
  padding-right: 42px;
}

.field__eye {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  color: #94A3B8;
  display: flex;
  align-items: center;
  padding: 0;
  transition: color 0.15s;
}

.field__eye:hover {
  color: #0E7490;
}

.login-error {
  padding: 10px 14px;
  background: #FEF2F2;
  border: 1px solid #FECACA;
  border-radius: 8px;
  font-family: 'Inter', sans-serif;
  font-size: 13px;
  color: #DC2626;
}

.login-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 13px 20px;
  background: #0E7490;
  color: #fff;
  border: none;
  border-radius: 12px;
  font-family: 'Inter', sans-serif;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s, transform 0.1s, box-shadow 0.15s;
  box-shadow: 0 4px 14px rgba(14, 116, 144, 0.3);
  margin-top: 4px;
}

.login-btn:hover:not(:disabled) {
  background: #0891B2;
  box-shadow: 0 6px 18px rgba(14, 116, 144, 0.38);
  transform: translateY(-1px);
}

.login-btn:active:not(:disabled) {
  transform: translateY(0);
  box-shadow: 0 2px 8px rgba(14, 116, 144, 0.25);
}

.login-btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.login-btn__spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.4);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
  flex-shrink: 0;
}

.login-help {
  margin: 20px 0 0;
  font-family: 'Inter', sans-serif;
  font-size: 12.5px;
  color: #64748B;
  text-align: center;
  line-height: 1.6;
}

.login-help__link {
  color: #0E7490;
  text-decoration: none;
  font-weight: 500;
}

.login-help__link:hover {
  text-decoration: underline;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 480px) {
  .login-card {
    padding: 28px 20px 24px;
    border-radius: 16px;
  }
  .login-heading { font-size: 22px; }
}
</style>
