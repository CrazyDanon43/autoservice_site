import { describe, expect, it } from 'vitest';
import { mapAppointment } from '../src/services/appointment.query.js';

describe('appointment.query', () => {
  it('маппит строку БД в объект записи', () => {
    const row = {
      id: 1,
      client_id: 2,
      service_id: 3,
      master_id: 4,
      slot_date: '2026-11-09',
      start_time: '10:00:00',
      end_time: '11:00:00',
      status: 'confirmed',
      car_model: 'Toyota',
      notes: null,
      service_name: 'Замена масла',
      price_rub: 2500,
      duration_minutes: 60,
      client_name: 'Иван',
      master_name: 'Пётр',
    };
    expect(mapAppointment(row)).toMatchObject({
      id: 1,
      clientId: 2,
      serviceId: 3,
      masterId: 4,
      slotDate: '2026-11-09',
      startTime: '10:00:00',
      serviceName: 'Замена масла',
      clientName: 'Иван',
      masterName: 'Пётр',
    });
  });
});
