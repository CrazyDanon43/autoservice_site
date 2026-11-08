import { describe, expect, it } from 'vitest';
import jwt from 'jsonwebtoken';
import { config } from '../src/config.js';
import { publicUser, signToken } from '../src/services/token.service.js';

describe('token.service', () => {
  it('подписывает и проверяет JWT', () => {
    const user = { id: 7, role: 'client', full_name: 'Тест Тестович' };
    const token = signToken(user);
    const payload = jwt.verify(token, config.jwtSecret);
    expect(payload.role).toBe('client');
    expect(payload.sub).toBe('7');
  });

  it('приводит пользователя к публичному виду', () => {
    const pub = publicUser({ id: 1, full_name: 'Иван', email: 'i@x.ru', phone: null, role: 'client', is_active: true });
    expect(pub).toEqual({ id: 1, fullName: 'Иван', email: 'i@x.ru', phone: null, role: 'client', isActive: true });
  });
});
