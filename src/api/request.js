import axios from 'axios'
import qs from 'qs'
import { getServiceConfig } from './config'

// 创建基础request工厂函数
const createRequest = (serviceName = 'firm') => {
  const config = getServiceConfig(serviceName)

  const instance = axios.create({
    baseURL: '', // 使用Vite代理，避免跨域问题
    timeout: config.timeout,
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    }
  })

  // 请求拦截器
  instance.interceptors.request.use(
    config => {
      console.log('请求配置:', config)
      // 只在Content-Type为application/x-www-form-urlencoded时才转换数据格式
      if ((config.method === 'post' || config.method === 'put') &&
          (!config.headers['Content-Type'] || config.headers['Content-Type'] === 'application/x-www-form-urlencoded')) {
        config.data = qs.stringify(config.data)
      }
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
  instance.interceptors.response.use(
    response => {
      console.log('响应数据:', response)
      // 如果响应的数据直接就是我们需要的数据（没有包装在data字段中）
      if (response.data && response.data.code !== undefined) {
        return response.data
      }
      // 如果响应的数据被包装在data字段中
      return response.data
    },
    error => {
      console.error('响应错误:', error)
      if (error.response) {
        // 服务器返回了错误状态码
        console.error('错误状态码:', error.response.status)
        console.error('错误数据:', error.response.data)
        return Promise.reject(error.response.data)
      } else if (error.request) {
        // 请求已发出但没有收到响应
        console.error('请求已发出但没有收到响应:', error.request)
        return Promise.reject(new Error('服务器无响应'))
      } else {
        // 请求配置出错
        console.error('请求配置错误:', error.message)
        return Promise.reject(error)
      }
    }
  )

  return instance
}

// 默认request实例（公司服务）
const request = createRequest('firm')

// 导出工厂函数和默认实例
export { createRequest }
export default request