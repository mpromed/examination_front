import axios from 'axios'
import { BASE_URL } from '@/constants'


export const setAuthorizationHeader = (token) => {
  axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
}

export default (url = BASE_URL) => {
  return axios.create({
    baseURL: url
  })
}

