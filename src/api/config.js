// 微服务配置
export const SERVICE_CONFIG = {
  // 用户服务
  user: {
    baseURL: 'http://localhost:8082',
    timeout: 5000
  },
  // 公司服务
  firm: {
    baseURL: 'http://localhost:8081',
    timeout: 5000
  },
  // 订单服务
  order: {
    baseURL: 'http://localhost:8083',
    timeout: 5000
  },
  // 支付服务
  payment: {
    baseURL: 'http://localhost:8084',
    timeout: 5000
  }
}

// 获取服务配置
export const getServiceConfig = (serviceName) => {
  return SERVICE_CONFIG[serviceName] || SERVICE_CONFIG.firm
}
