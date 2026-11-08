import { pool } from '../db/pool.js';
import { HttpError } from '../utils/httpError.js';
import { isWeekdayOpen, timeToMinutes, WORK_END_MINUTES } from './slot.service.js';

function toHHMMSS(time) {
  const parts = String(time).split(':');
  const hh = (parts[0] || '00').padStart(2, '0');
  const mm = (parts[1] || '00').padStart(2, '0');
  return hh + ':' + mm + ':00';
}

function endTimeOf(startTime, durationMinutes) {
  const total = timeToMinutes(startTime) + durationMinutes;
  const hh = String(Math.floor(total / 60)).padStart(2, '0');
  const mm = String(total % 60).padStart(2, '0');
  return hh + ':' + mm + ':00';
}

export async function createAppointment({ clientId, serviceId, masterId, date, startTime, carModel, notes }) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new HttpError(400, 'Некорректная дата');
  if (!/^\d{2}:\d{2}$/.test(startTime)) throw new HttpError(400, 'Некорректное время');
  if (!isWeekdayOpen(date)) throw new HttpError(400, 'В этот день автосервис не работает');

  const serviceRes = await pool.query('SELECT * FROM services WHERE id = $1 AND is_active = TRUE', [serviceId]);
  if (serviceRes.rows.length === 0) throw new HttpError(404, 'Услуга не найдена');
  const service = serviceRes.rows[0];

  const startFull = toHHMMSS(startTime);
  const endFull = endTimeOf(startTime, service.duration_minutes);
  if (timeToMinutes(startFull) + service.duration_minutes > WORK_END_MINUTES) {
    throw new HttpError(400, 'Выбранное время выходит за границы рабочего дня');
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', [date]);

    const mastersRes = await client.query("SELECT id FROM users WHERE role = 'master' AND is_active = TRUE");
    const masters = mastersRes.rows;

    const conflicts = await client.query(
      "SELECT master_id FROM appointments WHERE slot_date = $1::date AND status <> 'cancelled' AND start_time < $3::time AND end_time > $2::time",
      [date, startFull, endFull]
    );
    const busy = new Set(conflicts.rows.map((r) => r.master_id));

    let chosenMasterId = masterId || null;
    if (chosenMasterId) {
      const found = masters.find((x) => x.id === Number(chosenMasterId));
      if (!found) throw new HttpError(400, 'Мастер не найден или неактивен');
      if (busy.has(found.id)) throw new HttpError(409, 'Выбранное время уже занято');
      chosenMasterId = found.id;
    } else {
      const freeMaster = masters.find((x) => !busy.has(x.id));
      if (!freeMaster) throw new HttpError(409, 'На выбранное время нет свободных мастеров');
      chosenMasterId = freeMaster.id;
    }

    const { rows } = await client.query(
      'INSERT INTO appointments (client_id, service_id, master_id, slot_date, start_time, end_time, status, car_model, notes) VALUES ($1, $2, $3, $4::date, $5::time, $6::time, $7, $8, $9) RETURNING *',
      [clientId, serviceId, chosenMasterId, date, startFull, endFull, 'pending', carModel || null, notes || null]
    );
    await client.query('COMMIT');
    return rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
