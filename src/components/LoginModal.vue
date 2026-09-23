<template>
    <div class="login-modal-wrapper">
      <el-form label-width="80px" class="login-container" v-if="!globalStore.isMobile">
        <div class="login-title">Вход</div>
        <el-form-item label="Логин" class="login-label">
          <el-input v-model="loginPassword.login" @keydown.enter="logining"/>
        </el-form-item>
        <el-form-item label="Пароль" class="login-label">
          <el-input type="password" v-model="loginPassword.password" @keydown.enter="logining"/>
        </el-form-item>
        <el-form-item>
          <el-button class="login-button" @click="logining" color="#0E7490">
            Войти
          </el-button>
        </el-form-item>
        <el-form-item>
          <div class="help-text">
            Если вы забыли пароль или у вас возникли технические проблемы, напишите на адрес support@med-game.ru 
          </div>
        </el-form-item>
      </el-form>

      <form class="login-container" v-if="globalStore.isMobile">
        <div class="login-title">Вход</div>

        <div class="form-item login-label">
          <label class="label" for="login">Логин</label>
          <input class="input" type="text" id="login" v-model="loginPassword.login" />
        </div>

        <div class="form-item login-label">
          <label class="label" for="password">Пароль</label>
          <input class="input" type="password" id="password" v-model="loginPassword.password" />
        </div>

        <div class="form-item">
          <button class="login-button" @click="logining">
            Войти
          </button>
        </div>

        <div class="form-item">
          <div class="help-text">
            Если вы забыли пароль или у вас возникли технические проблемы, напишите на адрес support@med-game.ru 
          </div>
        </div>
      </form>

    </div>
    

    
    
  </template>
  
  <script setup>
  import { ref } from 'vue'
  import {useLoginInfo} from '@/stores/logInfo'
  import {useGlobalStore} from '@/stores/globalStore'
  import axios from 'axios'
  import { setAuthorizationHeader } from '@/Api/api.js'
  import { useRouter } from 'vue-router'
  import { ElMessage } from 'element-plus'
  import { cleanCredential } from '@/utils/credentials'

  const router = useRouter()
  
  const loginPassword = ref({login: "", password: ""})
  const loginInfo = useLoginInfo()
  const globalStore = useGlobalStore()
  // console.log(globalStore.isMobile)

  router.push('/')

    const logining = () => {
      // Подчищаем и само поле, чтобы человек видел ровно то, что уходит на сервер.
      loginPassword.value.login = cleanCredential(loginPassword.value.login)
      loginPassword.value.password = cleanCredential(loginPassword.value.password)

      axios({
        method: 'post',
        url: `${loginInfo.authServer}/signin`,
        data: { login: loginPassword.value.login, password: loginPassword.value.password }
      })
      .then((authData) => {
        loginInfo.setAuthorization(
          {
            isAuth: true,
            userLogin: authData.data.data.login,
            userName: authData.data.data.name,
          }
        )

        const roles = authData.data.data.roles;

        if (roles.includes('group-reporter')) {
            loginInfo.isReporter = 'group-reporter';
        } else if (roles.includes('division-reporter')) {
            loginInfo.isReporter = 'division-reporter';
        } else {
            loginInfo.isReporter = null; // или любое другое значение по умолчанию
        }
        // loginInfo.isReporter = authData.data.data.roles.includes('division-reporter') || authData.data.data.roles.includes('group-reporter')
        localStorage.setItem('token', authData.data.data.token.auth_token)

        localStorage.setItem('isReporter', loginInfo.isReporter)
        setAuthorizationHeader(authData.data.data.token.auth_token)
        router.push('/')
        if(globalStore.isMobile) {
          router.push('/MobileMenu')
        }
      })
      .catch((error) => {
        
        
        ElMessage.error('Неверный логин или пароль.')
        return error
      })  
    }
  
  </script>
  
  <style>
  .login-modal-wrapper {
    display: flex;
    justify-content: center;
    align-items: center;
    position: fixed;
    width: 100%;
    min-height: 100vh;
    z-index: 100;
    background: linear-gradient(135deg, #ECFEFF 0%, #F0F9FF 50%, #F8FAFC 100%);
  }

  .login-container {
    width: 400px;
    background-color: #FFFFFF;
    padding: 32px 28px 24px;
    border-radius: 16px;
    box-shadow: 0 4px 24px rgba(15, 23, 42, 0.08), 0 1px 3px rgba(15, 23, 42, 0.04);
    border: 1px solid #E2E8F0;
  }

  .login-title {
    display: flex;
    justify-content: center;
    align-items: center;
    margin-bottom: 24px;
    font-family: 'Plus Jakarta Sans', 'Inter', sans-serif;
    font-size: 24px;
    font-weight: 700;
    line-height: 1.2;
    text-align: center;
    color: #0E7490;
    letter-spacing: -0.02em;
  }

  .login-label > label {
    font-family: 'Inter', sans-serif;
    font-weight: 500;
    color: #334155;
  }

  .login-button {
    justify-self: center;
    border-radius: 10px;
    font-family: 'Inter', sans-serif;
    font-weight: 600;
  }

  .help-text {
    font-family: 'Inter', sans-serif;
    font-weight: 400;
    font-size: 12px;
    line-height: 1.5;
    color: #64748B;
  }
  </style>