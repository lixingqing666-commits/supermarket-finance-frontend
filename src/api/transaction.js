  import request from '../utils/request'

  // 获取凭证列表
  export function getTransactionList(params) {
    return request({
      url: '/transactions',
      method: 'get',
      params
    })
  }

  // 获取凭证详情
  export function getTransactionDetail(txGuid) {
    return request({
      url: `/transactions/${txGuid}`,
      method: 'get'
    })
  }
    export function getTransactionSplits(txGuid) {
    return request({
      url: `/transactions/${txGuid}/splits`,
      method: 'get'
    })
  }

  // 创建凭证
  export function createTransaction(data) {
    return request({
      url: '/transactions',
      method: 'post',
      data
    })
  }

  // 过账
  export function postTransaction(txGuid) {
    return request({
      url: `/transactions/${txGuid}/post`,
      method: 'put'
    })
  }

  // 获取待审核凭证列表
  export function getPendingTransactions(params) {
    return request({
      url: '/transactions/pending',
      method: 'get',
      params
    })
  }

  // 审核通过
  export function approveTransaction(txGuid) {
    return request({
      url: `/transactions/${txGuid}/approve`,
      method: 'put'
    })
  }

  // 拒绝凭证
  export function rejectTransaction(txGuid, reason) {
    return request({
      url: `/transactions/${txGuid}/reject`,
      method: 'put',
      data: { reason }
    })
  }

  // 更新凭证
  export function updateTransaction(txGuid, data) {
    return request({
      url: `/transactions/${txGuid}`,
      method: 'put',
      data
    })
  }

// 仅更新凭证分录
export function updateTransactionSplits(txGuid, splits) {
  return request({
    url: `/transactions/${txGuid}/splits`,
    method: 'put',
    data: splits
  })
}

  // 提交审核
  export function submitForApproval(txGuid) {
    return request({
      url: `/transactions/${txGuid}/submit`,
      method: 'put'
    })
  }

// 批量过账
export function batchPostTransactions(txGuids) {
  return request({
    url: '/transactions/batch-post',
    method: 'put',
    data: txGuids
  })
}

