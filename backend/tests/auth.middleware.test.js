import { describe, expect, it, vi } from 'vitest';
import jwt from 'jsonwebtoken';
import { config } from '../src/config.js';
import { authenticate, authorize } from '../src/middleware/auth.js';

function mockRes() {
  const r = {};
  r.status = vi.fn(() => r);
  r.json = vi.fn(() => r);
  return r;
}

describe('auth middleware', () => {
  it('возвращает 401 без токена', () => {
    const r = mockRes();
    const next = vi.fn();
    authenticate({ headers: {} }, r, next);
    expect(r.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('возвращает 401 на недействительный токен', () => {
    const r = mockRes();
    const next = vi.fn();
    authenticate({ headers: { authorization: 'Bearer bad' } }, r, next);
    expect(r.status).toHaveBeenCalledWith(401);
  });

  it('устанавливает пользователя при валидном токене', () => {
    const token = jwt.sign({ sub: '5', role: 'admin', fullName: 'Админ' }, config.jwtSecret);
    const req = { headers: { authorization: 'Bearer ' + token } };
    const r = mockRes();
    const next = vi.fn();
    authenticate(req, r, next);
    expect(next).toHaveBeenCalled();
    expect(req.user).toEqual({ id: 5, role: 'admin', fullName: 'Админ' });
  });

  it('authorize блокирует чужую роль', () => {
    const req = { user: { id: 1, role: 'client' } };
    const r = mockRes();
    const next = vi.fn();
    authorize('admin')(req, r, next);
    expect(r.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });
});
