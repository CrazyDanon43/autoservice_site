import { request } from './client.js';

function toQuery(params) {
  const parts = [];
  for (const key of Object.keys(params)) {
    const value = params[key];
    if (value !== undefined && value !== null && value !== '') {
      parts.push(key + '=' + encodeURIComponent(value));
    }
  }
  return parts.join('&');
}

export const appointmentsApi = {
  create: (payload, token) => request('/appointments', { method: 'POST', body: payload, token }),
  mine: (token) => request('/appointments/mine', { token }),
  master: (token) => request('/appointments/master', { token }),
  list: (params, token) => request('/appointments?' + toQuery(params), { token }),
  get: (id, token) => request('/appointments/' + id, { token }),
  cancel: (id, token) => request('/appointments/' + id + '/cancel', { method: 'POST', token }),
  updateStatus: (id, status, token) => request('/appointments/' + id + '/status', { method: 'PATCH', body: { status }, token }),
  assign: (id, masterId, token) => request('/appointments/' + id + '/assign', { method: 'PATCH', body: { masterId }, token }),
  comments: (id, token) => request('/appointments/' + id + '/comments', { token }),
  addComment: (id, payload, token) => request('/appointments/' + id + '/comments', { method: 'POST', body: payload, token }),
  answerApproval: (id, commentId, status, token) =>
    request('/appointments/' + id + '/comments/' + commentId + '/approval', { method: 'PATCH', body: { status }, token }),
  setPrice: (id, finalPrice, token) => request('/appointments/' + id + '/price', { method: 'PATCH', body: { finalPrice }, token }),
};
