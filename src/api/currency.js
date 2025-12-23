import request from '@/utils/request';

export function listCurrencies() {
  return request.get('/currencies');
}

export function getCurrency(guid) {
  return request.get(`/currencies/${guid}`);
}

export function createCurrency(data) {
  return request.post('/currencies', data);
}

export function updateCurrency(guid, data) {
  return request.put(`/currencies/${guid}`, data);
}

export function deleteCurrency(guid) {
  return request.delete(`/currencies/${guid}`);
}


