import { createRequest } from './request'

// 使用公司服务的request实例
const request = createRequest('firm')

// 获取公司列表
export const getFirmList = () => {
  return request({
    url: '/api/firms/list',
    method: 'get'
  })
}

// 添加公司
export const addFirm = (data) => {
  return request({
    url: '/api/firms/create',
    method: 'post',
    headers: {
      'Content-Type': 'application/json'
    },
    data: {
      firmname: data.firmname,
      marketvalue: data.marketvalue,
      markettime: data.markettime,
      firmintro: data.firmintro
    }
  })
}

// 更新公司信息
export const updateFirm = (data) => {
  return request({
    url: `/api/firms/update/${data.firmid}`,
    method: 'put',
    headers: {
      'Content-Type': 'application/json'
    },
    data: {
      firmname: data.firmname,
      marketvalue: data.marketvalue,
      markettime: data.markettime,
      firmintro: data.firmintro
    }
  })
}

// 删除公司
export const deleteFirm = (firmid) => {
  return request({
    url: `/api/firms/delete/${firmid}`,
    method: 'delete',
    data: { firmid }
  })
}

// 搜索公司
// export const searchFirm = (keyword) => {
//   return request({
//     url: '/api/firms/search',
//     method: 'get',
//     params: { keyword }
//   })
// }