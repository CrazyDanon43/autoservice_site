import { describe, expect, it } from 'vitest';
import { formatPrice, formatTimeString, roleLabel, statusMeta } from './format.js';

describe('format utils', () => {
  it('форматирует цену', () => {
    expect(formatPrice(2500).replace(/\s/g, ' ')).toBe('2 500 ₽');
  });

  it('обрезает секунды у времени', () => {
    expect(formatTimeString('10:00:00')).toBe('10:00');
  });

  it('возвращает метку статуса', () => {
    expect(statusMeta('confirmed').label).toBe('Подтверждена');
    expect(statusMeta('completed').tone).toBe('success');
  });

  it('возвращает метку роли', () => {
    expect(roleLabel('admin')).toBe('Администратор');
    expect(roleLabel('unknown')).toBe('unknown');
  });
});
