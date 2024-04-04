import { ref } from 'vue'
import { defineStore } from 'pinia'
import { ElMessage, ElMessageBox  } from 'element-plus';

export const useLoginInfo = defineStore('loginInfo', () => {

  const serverURL = "https://dev1.med-game.ru/api/v1"
  const authServer = "https://dev1.med-game.ru"
  const isAuth = ref(false)
  const userLogin = ref("")
  const userName = ref("")
  const error_info = ref()
  const isError = ref(false)
  const isReporter = ref(false)

  const setAuthorization = (authData) => {
    isAuth.value = authData.isAuth
    userLogin.value = authData.userLogin
    userName.value = authData.userName
  }

  const clearAuthorization = () => {
    isAuth.value = false
    userName.value = ""
  }

  const errorHandler = (error) => {
    error_info.value = error
    isError.value = true
    isAuth.value = false
    switch(error.response.status) {
      case 401:
        localStorage.removeItem('token')
      break
    }
  }

  return { isReporter, error_info, isError, serverURL, authServer, isAuth, userLogin, userName, errorHandler, setAuthorization, clearAuthorization }
})
