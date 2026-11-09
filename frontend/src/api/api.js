const BASE_URL = import.meta.env.VITE_API_URL || '/api';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

const STORAGE_KEY = 'autoservice.auth';

export function getToken() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw).token || null;
  } catch {
    return null;
  }
}

export async function request(path, options) {
  const opts = options || {};
  const method = opts.method || 'GET';
  const headers = { 'Content-Type': 'application/json' };
  if (opts.token) {
    headers.Authorization = 'Bearer ' + opts.token;
  }

  const res = await fetch(BASE_URL + path, {
    method,
    headers,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });

  const text = await res.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!res.ok) {
    const message = (data && data.message) || 'Ошибка запроса (' + res.status + ')';
    throw new ApiError(message, res.status);
  }
  return data;
}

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

export const authApi = {
  login: (credentials) => request('/auth/login', { method: 'POST', body: credentials }),
  register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
};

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

export const slotsApi = {
  getFree: (serviceId, date) =>
    request('/slots?serviceId=' + encodeURIComponent(serviceId) + '&date=' + encodeURIComponent(date)),
};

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

export const usersApi = {
  listStaff: (token) => request('/users/staff', { token }),
  createStaff: (payload, token) => request('/users/staff', { method: 'POST', body: payload, token }),
  updateStaff: (id, payload, token) => request('/users/staff/' + id, { method: 'PATCH', body: payload, token }),
  toggleStaff: (id, token) => request('/users/staff/' + id + '/toggle', { method: 'PATCH', token }),
};

export const telegramApi = {
  linkCode: (token) => request('/telegram/link-code', { method: 'POST', token }),
  status: (token) => request('/telegram/status', { token }),
};
