import { beforeEach, describe, expect, it, vi } from 'vitest';
import bcrypt from 'bcryptjs';

vi.mock('../src/db/pool.js', () => ({ pool: { query: vi.fn() } }));

import { pool } from '../src/db/pool.js';
import { login, register } from '../src/controllers/auth.controller.js';

function mockRes() {
  const r = {};
  r.status = vi.fn(() => r);
  r.json = vi.fn(() => r);
  return r;
}
const next = vi.fn();

describe('auth.controller', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('регистрирует клиента', async () => {
    pool.query.mockResolvedValueOnce({ rows: [] });
    pool.query.mockResolvedValueOnce({
      rows: [{ id: 1, full_name: 'Иван', email: 'i@x.ru', phone: null, role: 'client', is_active: true }],
    });
    const r = mockRes();
    await register({ body: { fullName: 'Иван', email: 'i@x.ru', password: '123456' } }, r, next);
    expect(r.status).toHaveBeenCalledWith(201);
    const json = r.json.mock.calls[0][0];
    expect(json.user.fullName).toBe('Иван');
    expect(json.token).toBeTruthy();
  });

  it('не даёт зарегистрировать дубликат email', async () => {
    pool.query.mockResolvedValueOnce({ rows: [{ id: 9 }] });
    const r = mockRes();
    await register({ body: { fullName: 'Иван', email: 'i@x.ru', password: '123456' } }, r, next);
    expect(next).toHaveBeenCalled();
    expect(next.mock.calls[0][0].status).toBe(409);
  });

  it('входит с корректными данными', async () => {
    const hash = bcrypt.hashSync('123456', 10);
    pool.query.mockResolvedValueOnce({
      rows: [{ id: 1, full_name: 'Иван', email: 'i@x.ru', phone: null, role: 'client', is_active: true, password_hash: hash }],
    });
    const r = mockRes();
    await login({ body: { email: 'i@x.ru', password: '123456' } }, r, next);
    expect(r.json).toHaveBeenCalled();
    expect(r.json.mock.calls[0][0].user.role).toBe('client');
  });

  it('отклоняет неверный пароль', async () => {
    const hash = bcrypt.hashSync('123456', 10);
    pool.query.mockResolvedValueOnce({
      rows: [{ id: 1, full_name: 'Иван', email: 'i@x.ru', phone: null, role: 'client', is_active: true, password_hash: hash }],
    });
    const r = mockRes();
    await login({ body: { email: 'i@x.ru', password: 'wrong' } }, r, next);
    expect(next).toHaveBeenCalled();
    expect(next.mock.calls[0][0].status).toBe(401);
  });
});
