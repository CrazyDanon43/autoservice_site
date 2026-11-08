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
