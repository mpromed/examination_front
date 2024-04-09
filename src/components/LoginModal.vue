<template>
    <div class="login-modal-wrapper">
      <el-form label-width="80px" class="login-container">
        <div class="login-title">Вход</div>
        <el-form-item label="Логин" class="login-label">
          <el-input v-model="loginPassword.login" />
        </el-form-item>
        <el-form-item label="Пароль" class="login-label">
          <el-input type="password" v-model="loginPassword.password" />
        </el-form-item>
        <el-form-item>
          <el-button class="login-button" @click="logining" color="#224A81">
            Войти
          </el-button>
        </el-form-item>
        
      </el-form>
    </div>
    
  </template>
  
  <script setup>
  import { ref } from 'vue'
  import {useLoginInfo} from '@/stores/logInfo'
  import axios from 'axios'
  import { setAuthorizationHeader } from '@/Api/api.js'
  
  const loginPassword = ref({login: "", password: ""})
  const loginInfo = useLoginInfo()
  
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
        console.log(authData.data.data.token.auth_token)
        localStorage.setItem('token', authData.data.data.token.auth_token)
        setAuthorizationHeader(authData.data.data.token.auth_token)
      })
      .catch((error) => {
        console.log('Ошибка: не верный пароль.');
        console.log(error)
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
    height: 200px;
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
  </style>