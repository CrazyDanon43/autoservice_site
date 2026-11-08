import { request } from './client.js';

export const telegramApi = {
  linkCode: (token) => request('/telegram/link-code', { method: 'POST', token }),
  status: (token) => request('/telegram/status', { token }),
};
