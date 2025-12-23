  import request from '@/utils/request'

  export function getPurchaseOrderList(params) {
    return request({
      url: '/purchase-orders',
      method: 'get',
      params
    })
  }

  export function updatePurchaseOrder(poGuid, data) {
    return request({
      url: `/purchase-orders/${poGuid}`,
      method: 'put',
      data
    })
  }

  export function deletePurchaseOrder(poGuid) {
    return request({
      url: `/purchase-orders/${poGuid}`,
      method: 'delete'
    })
  }

  export function createPurchaseOrder(data) {
    return request({
      url: '/purchase-orders',
      method: 'post',
      data
    })
  }

  export function submitPurchaseOrder(poGuid) {
    return request({
      url: `/purchase-orders/${poGuid}/submit`,
      method: 'put'
    })
  }

  export function approvePurchaseOrder(poGuid, data) {
    return request({
      url: `/purchase-orders/${poGuid}/approve`,
      method: 'put',
      data
    })
  }

  export function getApprovedOrders() {
    return request({
      url: '/purchase-orders/approved',
      method: 'get'
    })
  }

  export function getReceivedOrders() {
    return request({
      url: '/purchase-orders/received',
      method: 'get'
    })
  }

  export function getOrderLines(poGuid) {
    return request({
      url: `/purchase-orders/${poGuid}/lines`,
      method: 'get'
    })
  }

  export function getPurchaseOrderDetail(poGuid) {
    return request({
      url: `/purchase-orders/${poGuid}`,
      method: 'get'
    })
  }

  // 采购统计
  export function getStatisticsByVendor(startDate, endDate) {
    return request({
      url: '/purchase-orders/statistics/vendor',
      method: 'get',
      params: { startDate, endDate }
    })
  }

  export function getStatisticsByDate(startDate, endDate) {
    return request({
      url: '/purchase-orders/statistics/date',
      method: 'get',
      params: { startDate, endDate }
    })
  }

  export function getStatisticsByStatus(startDate, endDate) {
    return request({
      url: '/purchase-orders/statistics/status',
      method: 'get',
      params: { startDate, endDate }
    })
  }