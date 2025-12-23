  import request from '../utils/request'

  // 获取科目树
  export function getAccountTree(params) {
    return request({
      url: '/accounts/tree',
      method: 'get',
      params
    })
  }

  // 创建科目
  export function createAccount(data) {
    return request({
      url: '/accounts',
      method: 'post',
      data
    })
  }

  // 更新科目
  export function updateAccount(data) {
    return request({
      url: '/accounts',
      method: 'put',
      data
    })
  }

  // 删除科目
  export function deleteAccount(guid) {
    return request({
      url: `/accounts/${guid}`,
      method: 'delete'
    })
  }
 