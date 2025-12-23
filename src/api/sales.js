import request from '@/utils/request'

export function getSalesList(params) {
  return request({
    url: '/sales',
    method: 'get',
    params
  })
}

export function importSalesFile(file) {
  const form = new FormData()
  form.append('file', file)
  return request({
    url: '/sales/import',
    method: 'post',
    data: form,
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

export function generateSalesVouchers(params) {
  return request({
    url: '/sales/generate-vouchers',
    method: 'post',
    params
  })
}

export function importSalesPreview(file) {
  const form = new FormData()
  form.append('file', file)
  return request({
    url: '/sales/import/preview',
    method: 'post',
    data: form,
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

export function importSalesConfirm(records, generateVouchers = false) {
  return request({
    url: '/sales/import/confirm',
    method: 'post',
    params: { generateVouchers },
    data: records
  })
}


