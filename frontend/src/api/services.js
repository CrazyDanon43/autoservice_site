import { request } from './client.js';

export const servicesApi = {
  list: (category) => {
    const qs = category ? '?category=' + encodeURIComponent(category) : '';
    return request('/services' + qs);
  },
  categories: () => request('/services/categories'),
  get: (id) => request('/services/' + id),
  listAdmin: (token) => request('/services/admin/all', { token }),
  create: (payload, token) => request('/services', { method: 'POST', body: payload, token }),
  update: (id, payload, token) => request('/services/' + id, { method: 'PUT', body: payload, token }),
  toggle: (id, token) => request('/services/' + id + '/toggle', { method: 'PATCH', token }),
};
