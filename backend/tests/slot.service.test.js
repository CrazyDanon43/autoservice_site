import { describe, expect, it } from 'vitest';
import {
  generateSlotStarts,
  getFreeSlots,
  isWeekdayOpen,
  overlaps,
  timeToMinutes,
} from '../src/services/slot.service.js';

describe('slot.service', () => {
  it('переводит время в минуты', () => {
    expect(timeToMinutes('09:00')).toBe(540);
    expect(timeToMinutes('10:30')).toBe(630);
  });

  it('генерирует стартовые слоты с учётом длительности', () => {
    const starts = generateSlotStarts(60);
    expect(starts).toContain('09:00');
    expect(starts).toContain('17:00');
    expect(starts).not.toContain('18:00');
    expect(generateSlotStarts(120)).not.toContain('17:00');
  });

  it('определяет пересечения интервалов', () => {
    expect(overlaps(540, 600, 570, 630)).toBe(true);
    expect(overlaps(540, 600, 600, 660)).toBe(false);
  });

  it('считает воскресенье выходным днём', () => {
    expect(isWeekdayOpen('2026-11-08')).toBe(false);
    expect(isWeekdayOpen('2026-11-09')).toBe(true);
  });

  it('возвращает только слоты со свободным мастером', () => {
    const masters = [{ id: 1 }, { id: 2 }];
    const appointments = [{ masterId: 1, startTime: '09:00:00', endTime: '10:00:00' }];
    const slots = getFreeSlots({ dateISO: '2026-11-09', durationMinutes: 60, masters, appointments });
    const nine = slots.find((s) => s.start === '09:00');
    expect(nine.free).toBe(true);
    expect(nine.masterIds).toEqual([2]);
    const ten = slots.find((s) => s.start === '10:00');
    expect(ten.free).toBe(true);
    expect(ten.masterIds).toEqual([1, 2]);
  });
});
