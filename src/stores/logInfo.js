import { ref } from 'vue'
import { defineStore } from 'pinia'
import { ElMessage, ElMessageBox  } from 'element-plus';
import {useGlobalStore} from '@/stores/globalStore'

export const useLoginInfo = defineStore('loginInfo', () => {

  const serverURL = "https://dev2.med-game.ru/api/v1"
  const authServer = "https://dev2.med-game.ru"

  // const serverURL = "https://tech2.med-game.ru/api/v1"
  // const authServer = "https://tech2.med-game.ru"

  const globalStore = useGlobalStore();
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
    userLogin.value = ""
    userName.value = ""
    isReporter.value = false

    globalStore.allCourses = null
    globalStore.currentCourse = null
    globalStore.currentModuleTests = null
    globalStore.testTitles = []
    globalStore.scenarioLink = ""
    globalStore.testStatuses = null
    globalStore.scenarioIsOpen = false
    globalStore.currentCourseId = null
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
