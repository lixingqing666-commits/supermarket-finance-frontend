  import request from '@/utils/request'

  export function getBalanceSheet(date) {
    return request({
      url: '/reports/balance-sheet',
      method: 'get',
      params: { date }
    })
  }

  export function getIncomeStatement(startDate, endDate) {
    return request({
      url: '/reports/income-statement',
      method: 'get',
      params: { startDate, endDate }
    })
  }

  export function getCashFlow(startDate, endDate) {
    return request({
      url: '/reports/cash-flow',
      method: 'get',
      params: { startDate, endDate }
    })
  }

  export function getAccountReport(accountGuid, startDate, endDate) {
    return request({
      url: '/reports/account',
      method: 'get',
      params: { accountGuid, startDate, endDate }
    })
  }

  export function getTrialBalance(reportDate) {
    return request({
      url: '/reports/trial-balance',
      method: 'get',
      params: { reportDate }
    })
  }

  export function getGeneralLedger(startDate, endDate) {
    return request({
      url: '/reports/general-ledger',
      method: 'get',
      params: { startDate, endDate }
    })
  }

  export function getAccountBalanceReport(startDate, endDate) {
    return request({
      url: '/reports/account-balance',
      method: 'get',
      params: { startDate, endDate }
    })
  }