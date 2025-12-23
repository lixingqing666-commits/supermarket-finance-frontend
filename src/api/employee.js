import request from '@/utils/request'

export function listEmployees() {
  return request.get('/employees')
}

export function getEmployee(guid) {
  return request.get(`/employees/${guid}`)
}

export function createEmployee(data) {
  return request.post('/employees', data)
}

export function updateEmployee(guid, data) {
  return request.put(`/employees/${guid}`, data)
}

export function deleteEmployee(guid) {
  return request.delete(`/employees/${guid}`)
}


