import request from '@/utils/request'

export function getAuditLogs(entityType, entityId) {
  return request({
    url: '/audit/logs',
    method: 'get',
    params: { entityType, entityId }
  })
}




