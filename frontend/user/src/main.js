import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'
import axios from 'axios'
import 'ant-design-vue/dist/reset.css'
import { Tool } from '@/util/tool'

const app = createApp(App)
app.use(store).use(router).mount('#app')

axios.defaults.baseURL = import.meta.env.VITE_SERVER
/**
 * axios拦截器
 */
axios.interceptors.request.use(
  function (config) {
    console.log('请求参数：', config)
    //请求头增加token
    const token = store.state.user.token
    if (Tool.isNotEmpty(token)) {
      config.headers.token = token
      console.log('前端请求增加token:', token)
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

axios.interceptors.response.use(
  function (response) {
    console.log('返回结果：', response)
    return response
  },
  (error) => {
    console.log('返回错误：', error)
    return Promise.reject(error)
  }
)
