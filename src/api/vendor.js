  import request from '../utils/request'

  // 获取供应商列表
  export function getVendorList(params) {
    return request({
      url: '/vendors',
      method: 'get',
      params
    })
  }

  // 创建供应商
  export function createVendor(data) {
    return request({
      url: '/vendors',
      method: 'post',
      data
    })
  }

  // 更新供应商
  export function updateVendor(guid, data) {
    return request({
      url: `/vendors/${guid}`,
      method: 'put',
      data
    })
  }

  // 删除供应商（软删除）
  export function deleteVendor(guid) {
    return request({
      url: `/vendors/${guid}`,
      method: 'delete'
    })
  }

  // 启用/禁用供应商
  export function toggleVendorActive(guid) {
    return request({
      url: `/vendors/${guid}/toggle`,
      method: 'patch'
    })
  }

  // 获取供应商详情
  export function getVendorDetail(guid) {
    return request({
      url: `/vendors/${guid}`,
      method: 'get'
    })
  }