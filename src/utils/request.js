  import axios from 'axios'
  import { ElMessage } from 'element-plus'
  import router from '../router'

  // 创建axios实例
  const request = axios.create({
    baseURL: '/api',
    timeout: 10000
  })

  // 请求拦截器
  request.interceptors.request.use(
    config => {
      // 从localStorage获取token
      const token = localStorage.getItem('token')
      if (token) {
        config.headers['Authorization'] = `Bearer ${token}`
      }
      return config
    },
    error => {
      console.error('请求错误:', error)
      return Promise.reject(error)
    }
  )

  // 响应拦截器
  request.interceptors.response.use(
    response => {
      const res = response.data
      // 有些接口可能返回空 body 或非 JSON（后端异常或无返回），兼容处理：
      if (res == null || typeof res !== 'object') {
        return { code: 200, message: '操作成功', data: res }
      }

      // 如果返回的状态码不是200，说明接口有问题
      if (res.code !== 200) {
        ElMessage.error(res.message || '请求失败')

        // 401: 未登录或token过期
        if (res.code === 401) {
          localStorage.removeItem('token')
          localStorage.removeItem('userInfo')
          router.push('/login')
        }

        return Promise.reject(new Error(res.message || '请求失败'))
      }

      return res
    },
    error => {
      console.error('响应错误:', error)

      if (error.response) {
        const status = error.response.status
        if (status === 401) {
          ElMessage.error('登录已过期，请重新登录')
          localStorage.removeItem('token')
          localStorage.removeItem('userInfo')
          router.push('/login')
        } else if (status === 403) {
          ElMessage.error('没有权限访问')
        } else if (status === 500) {
          ElMessage.error('服务器错误')
        } else {
          ElMessage.error(error.response.data?.message || '请求失败')
        }
      } else {
        ElMessage.error('网络错误，请检查网络连接')
      }

      return Promise.reject(error)
    }
  )

  export default request