import request from '../utils/request'

// 原来的函数保留也可以
export function getUserList() {
  return request({
    url: '/users',
    method: 'get'
  })
}

// 新增一个 listUsers，给 UserManagement.vue 用
export function listUsers() {
  return request({
    url: '/users',
    method: 'get'
  })
}

// 创建用户
export function createUser(data) {
  return request({
    url: '/users',
    method: 'post',
    data
  })
}

// 启用/禁用用户
export function toggleUserStatus(userId, active) {
  return request({
    url: `/users/${userId}/status`,
    method: 'put',
    data: { active }
  })
}