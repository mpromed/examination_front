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
          <el-button class="login-button" @click="logining" color="#224A81">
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

  const router = useRouter()
  
  const loginPassword = ref({login: "", password: ""})
  const loginInfo = useLoginInfo()
  const globalStore = useGlobalStore()
  // console.log(globalStore.isMobile)

  router.push('/')

    const logining = () => {
      axios({
        method: 'post',
        url: `${loginInfo.authServer}/signin`,
        data: loginPassword.value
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
        loginInfo.roles = Array.isArray(roles) ? roles : []
        localStorage.setItem('token', authData.data.data.token.auth_token)

        localStorage.setItem('isReporter', loginInfo.isReporter)
        localStorage.setItem('userRoles', JSON.stringify(loginInfo.roles))
        localStorage.setItem('login', authData.data.data.login)
        localStorage.setItem('name', authData.data.data.name)
        setAuthorizationHeader(authData.data.data.token.auth_token)
        // Вход всегда через экран выбора роли: у кого одна роль — увидит одну
        // карточку «Студент», у преподавателя/куратора — свои кабинеты.
        router.push('/RoleSelect')
      })
      .catch((error) => {
        
        
        ElMessage.error('Неверный логин или пароль.')
        return error
      })  
    }
  
  </script>
  
  <style>
  .login-modal-wrapper{
    display: flex;
    justify-content: center;
    align-items: center;
    position: fixed;
    width: 100%;
    min-height: 100vh;
    z-index: 100;
  }
  .login-container{
    width: 400px;
    height: 240px;
    background-color: #F8F8F8;
    padding: 20px;
  }
  .login-title{
    display: flex;
    justify-content: center;
    align-items: center;
    margin-bottom: 20px;
    font-family: Open Sans;
    font-size: 24px;
    font-weight: 600;
    line-height: 24px;
    text-align: center;
    color: #224A81;
  }
  .login-label>label{
    font-family: Open Sans;
    font-weight: 400;
    color: #224A81;
  }
  .login-button{
    justify-self: center;
    border-radius: 10px;
  }
  .help-text{
    font-family: 'Inter', sans-serif;
    font-weight: 400;
    font-size: 12px;
    line-height: 14px;
    color: #224A81;
  }
  </style>