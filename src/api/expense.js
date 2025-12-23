import request from '@/utils/request'

export function listClaims(page = 1, size = 10, employeeGuid) {
  return request({
    url: '/expense-claims',
    method: 'get',
    params: { page, size, employeeGuid }
  })
}

export function getClaim(guid) {
  return request.get(`/expense-claims/${guid}`)
}

export function createClaim(data) {
  return request.post('/expense-claims', data)
}

export function updateClaim(guid, data) {
  return request.put(`/expense-claims/${guid}`, data)
}

export function deleteClaim(guid) {
  return request.delete(`/expense-claims/${guid}`)
}

export function submitClaim(guid) {
  return request.post(`/expense-claims/${guid}/submit`)
}

export function approveClaim(guid, approver) {
  return request.post(`/expense-claims/${guid}/approve`, null, { params: { approver } })
}

export function rejectClaim(guid, approver, reason) {
  return request.post(`/expense-claims/${guid}/reject`, null, { params: { approver, reason } })
}


