import { ref } from 'vue'
import { defineStore } from 'pinia'
import { ElMessage, ElMessageBox  } from 'element-plus';
import { useLoginInfo } from '@/stores/logInfo'

export const useErrorStore = defineStore('errorHandle', () => {

const isError = ref(false)
const error_info = ref()


  const errorHandler = (error) => {
    const loginInfo = useLoginInfo()
    error_info.value = error
    isError.value = true
    loginInfo.isAuth = false
    if (error.response.data.error_code === "F-001") {
      ElMessage.error("Нельзя удалить, так как есть дочерние элементы.")
      isError.value = false
      loginInfo.isAuth = true
    } else {
        switch(error.request.status) {
          case 504:
            error_info.value.errorMessage = 'Ошибка 505, "HTTP-версия не поддерживается". HTTP-версия, используемая в запросе, не поддерживается сервером.'
          break
          case 504:
            error_info.value.errorMessage = 'Ошибка 504, Этот ответ об ошибке предоставляется, когда сервер действует как шлюз и не может получить ответ вовремя.'
          break
          case 503:
            error_info.value.errorMessage = 'Ошибка 503, "Сервис недоступен". Сервер не готов обрабатывать запрос. Зачастую причинами являются отключение сервера или то, что он перегружен.'
          break
          case 502:
            error_info.value.errorMessage = 'Ошибка 502, "Плохой шлюз". Эта ошибка означает что сервер, во время работы в качестве шлюза для получения ответа, нужного для обработки запроса, получил недействительный (недопустимый) ответ.'
          break
          case 501:
            error_info.value.errorMessage = 'Ошибка 501, "Не реализовано". Метод запроса не поддерживается сервером и не может быть обработан.'
          break
          case 500:
            error_info.value.errorMessage = 'Ошибка 500, "Внутренняя ошибка сервера". Сервер столкнулся с ситуацией, которую он не знает как обработать.'
          break
          case 412:
            error_info.value.errorMessage = "Ошибка 412, Вы указали в своих заголовках условия, которые сервер не может выполнить."
          break
          case 410:
            error_info.value.errorMessage = "Ошибка 410, Запрашиваемый контент удалён с сервера."
          break
          case 409:
            error_info.value.errorMessage = "Ошибка 409, Запрос конфликтует с текущим состоянием сервера."
          break
          case 408:
            error_info.value.errorMessage = 'Ошибка 408, "Метод не разрешён". Сервер хотел бы отключить это неиспользуемое соединение.'
          break
          case 405:
            error_info.value.errorMessage = 'Ошибка 405, "Метод не разрешён". Сервер знает о запрашиваемом методе, но он был деактивирован и не может быть использован.'
          break
          case 404:
            error_info.value.errorMessage = "Ошибка 404, страница не найдена"
          break
          case 403:
            error_info.value.errorMessage = "Ошибка 403, У пользователя нет прав доступа к содержимому, поэтому сервер отказывается дать надлежащий ответ."
          break
          case 401:
            error_info.value.errorMessage = "Ошибка 401, пользователь не авторизован"
            localStorage.removeItem('token')
          break
        }
    }
  }

  return { error_info, isError, errorHandler }
})