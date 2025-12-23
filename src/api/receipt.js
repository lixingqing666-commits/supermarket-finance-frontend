  import request from '@/utils/request'

  export function getReceiptList(page, size, poGuid) {
    return request({
      url: '/receipts',
      method: 'get',
      params: { page, size, poGuid }
    })
  }

  export function createReceipt(data) {
    return request({
      url: '/receipts',
      method: 'post',
      data
    })
  }

  export function createReturn(data) {
    return request({
      url: '/receipts/return',
      method: 'post',
      data
    })
  }

  export function getReceiptDetail(receiptGuid) {
    return request({
      url: `/receipts/${receiptGuid}`,
      method: 'get'
    })
  }