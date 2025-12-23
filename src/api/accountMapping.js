import request from '@/utils/request'

export function listAccountMappings(sourceType) {
  return request({
    url: `/account-mappings/${sourceType}`,
    method: 'get'
  })
}

export function createAccountMapping(data) {
  return request({
    url: '/account-mappings',
    method: 'post',
    data
  })
}

export function updateAccountMapping(data) {
  return request({
    url: '/account-mappings',
    method: 'put',
    data
  })
}

export function deleteAccountMapping(guid) {
  return request({
    url: `/account-mappings/${guid}`,
    method: 'delete'
  })
}




