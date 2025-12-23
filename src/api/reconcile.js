import request from '@/utils/request'

export function getVendorReconcile(vendorGuid) {
  return request({
    url: `/reconcile/vendor/${vendorGuid}`,
    method: 'get'
  })
}



