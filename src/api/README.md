# 微服务API配置说明

## 配置结构

```
src/api/
├── config.js          # 微服务配置
├── request.js         # 请求工厂函数
├── firm.js           # 公司服务API
├── user.js           # 用户服务API
└── README.md         # 说明文档
```

## 服务配置

在 `config.js` 中配置各微服务的端口：

```javascript
export const SERVICE_CONFIG = {
  user: { baseURL: 'http://localhost:8081' },    // 用户服务
  firm: { baseURL: 'http://localhost:8082' },    // 公司服务
  order: { baseURL: 'http://localhost:8083' },   // 订单服务
  payment: { baseURL: 'http://localhost:8084' }  // 支付服务
}
```

## 使用方法

### 1. 在API文件中使用对应服务

```javascript
// firm.js - 公司服务
import { createRequest } from './request'
const request = createRequest('firm')

// user.js - 用户服务
import { createRequest } from './request'
const request = createRequest('user')
```

### 2. 直接创建特定服务的request实例

```javascript
import { createRequest } from '@/api/request'

// 创建订单服务的request实例
const orderRequest = createRequest('order')

// 使用
orderRequest.get('/api/orders/list')
```

### 3. 添加新服务

1. 在 `config.js` 中添加服务配置
2. 创建对应的API文件，使用 `createRequest('服务名')`
3. 在 `vite.config.js` 中添加代理配置

## Vite代理配置

开发环境通过Vite代理避免跨域问题：

```javascript
// vite.config.js
server: {
  proxy: {
    '/api/auth': { target: 'http://localhost:8081' },
    '/api/firms': { target: 'http://localhost:8082' },
    '/api/orders': { target: 'http://localhost:8083' },
    '/api/payments': { target: 'http://localhost:8084' }
  }
}
```

## 环境变量支持（可选）

可以进一步使用环境变量管理不同环境的服务地址：

```javascript
// .env.development
VITE_USER_SERVICE_URL=http://localhost:8081
VITE_FIRM_SERVICE_URL=http://localhost:8082

// config.js
export const SERVICE_CONFIG = {
  user: { baseURL: import.meta.env.VITE_USER_SERVICE_URL },
  firm: { baseURL: import.meta.env.VITE_FIRM_SERVICE_URL }
}
```
