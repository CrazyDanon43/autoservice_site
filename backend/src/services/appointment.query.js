import { pool } from '../db/pool.js';

export const APPOINTMENT_SELECT = [
  'SELECT a.id, a.client_id, a.service_id, a.master_id,',
  'a.slot_date::text AS slot_date, a.start_time, a.end_time, a.status, a.car_model, a.notes, a.final_price_rub,',
  's.name AS service_name, s.price_rub, s.duration_minutes,',
  'c.full_name AS client_name,',
  'm.full_name AS master_name',
  'FROM appointments a',
  'JOIN services s ON s.id = a.service_id',
  'JOIN users c ON c.id = a.client_id',
  'LEFT JOIN users m ON m.id = a.master_id',
].join(' ');

export function mapAppointment(row) {
  return {
    id: row.id,
    clientId: row.client_id,
    serviceId: row.service_id,
    masterId: row.master_id,
    slotDate: row.slot_date,
    startTime: row.start_time,
    endTime: row.end_time,
    status: row.status,
    carModel: row.car_model,
    notes: row.notes,
    finalPriceRub: row.final_price_rub,
    serviceName: row.service_name,
    priceRub: row.price_rub,
    durationMinutes: row.duration_minutes,
    clientName: row.client_name,
    masterName: row.master_name,
  };
}

export async function fetchAppointment(id) {
  const { rows } = await pool.query(APPOINTMENT_SELECT + ' WHERE a.id = $1', [id]);
  return rows.length ? mapAppointment(rows[0]) : null;
}

export async function findRawAppointment(id) {
  const { rows } = await pool.query(
    "SELECT id, client_id, service_id, master_id, slot_date::text AS slot_date, start_time, end_time, status, car_model, notes, final_price_rub FROM appointments WHERE id = $1",
    [id]
  );
  return rows[0] || null;
}
