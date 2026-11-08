import { request } from './client.js';

export const usersApi = {
  listStaff: (token) => request('/users/staff', { token }),
  createStaff: (payload, token) => request('/users/staff', { method: 'POST', body: payload, token }),
  updateStaff: (id, payload, token) => request('/users/staff/' + id, { method: 'PATCH', body: payload, token }),
  toggleStaff: (id, token) => request('/users/staff/' + id + '/toggle', { method: 'PATCH', token }),
};
