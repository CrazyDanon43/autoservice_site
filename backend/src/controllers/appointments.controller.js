import { pool } from '../db/pool.js';
import { createAppointment } from '../services/appointment.service.js';
import { HttpError } from '../utils/httpError.js';

const APPOINTMENT_SELECT = [
  'SELECT a.id, a.client_id, a.service_id, a.master_id,',
  'a.slot_date::text AS slot_date, a.start_time, a.end_time, a.status, a.car_model, a.notes,',
  's.name AS service_name, s.price_rub, s.duration_minutes,',
  'c.full_name AS client_name,',
  'm.full_name AS master_name',
  'FROM appointments a',
  'JOIN services s ON s.id = a.service_id',
  'JOIN users c ON c.id = a.client_id',
  'LEFT JOIN users m ON m.id = a.master_id',
].join(' ');

function mapAppointment(row) {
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
    serviceName: row.service_name,
    priceRub: row.price_rub,
    durationMinutes: row.duration_minutes,
    clientName: row.client_name,
    masterName: row.master_name,
  };
}

async function fetchMapped(id) {
  const { rows } = await pool.query(APPOINTMENT_SELECT + ' WHERE a.id = $1', [id]);
  return rows.length ? mapAppointment(rows[0]) : null;
}

async function findRaw(id) {
  const { rows } = await pool.query(
    "SELECT id, client_id, service_id, master_id, slot_date::text AS slot_date, start_time, end_time, status, car_model, notes FROM appointments WHERE id = $1",
    [id]
  );
  return rows[0] || null;
}

export async function create(req, res, next) {
  try {
    if (req.user.role !== 'client' && req.user.role !== 'admin') {
      throw new HttpError(403, 'Создавать записи могут только клиенты');
    }
    const { serviceId, date, startTime, masterId, carModel, notes } = req.body || {};
    if (!serviceId || !date || !startTime) throw new HttpError(400, 'Укажите услугу, дату и время');

    const created = await createAppointment({
      clientId: req.user.id,
      serviceId,
      masterId,
      date,
      startTime,
      carModel,
      notes,
    });
    const appointment = await fetchMapped(created.id);
    res.status(201).json(appointment);
  } catch (err) {
    next(err);
  }
}

export async function listMine(req, res, next) {
  try {
    const { rows } = await pool.query(
      APPOINTMENT_SELECT + ' WHERE a.client_id = $1 ORDER BY a.slot_date DESC, a.start_time DESC',
      [req.user.id]
    );
    res.json(rows.map(mapAppointment));
  } catch (err) {
    next(err);
  }
}

export async function listMaster(req, res, next) {
  try {
    const { rows } = await pool.query(
      APPOINTMENT_SELECT + ' WHERE a.master_id = $1 ORDER BY a.slot_date ASC, a.start_time ASC',
      [req.user.id]
    );
    res.json(rows.map(mapAppointment));
  } catch (err) {
    next(err);
  }
}

export async function listAll(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
    const status = req.query.status;

    const where = [];
    const params = [];
    if (status) {
      params.push(status);
      where.push('a.status = $' + params.length);
    }
    const whereSql = where.length ? ' WHERE ' + where.join(' AND ') : '';

    const countRes = await pool.query('SELECT COUNT(*)::int AS c FROM appointments a' + whereSql, params);
    const total = countRes.rows[0].c;

    const offset = (page - 1) * limit;
    const { rows } = await pool.query(
      APPOINTMENT_SELECT +
        whereSql +
        ' ORDER BY a.slot_date DESC, a.start_time DESC LIMIT $' +
        (params.length + 1) +
        ' OFFSET $' +
        (params.length + 2),
      [...params, limit, offset]
    );

    res.json({ items: rows.map(mapAppointment), total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    next(err);
  }
}

export async function getById(req, res, next) {
  try {
    const appointment = await fetchMapped(req.params.id);
    if (!appointment) throw new HttpError(404, 'Запись не найдена');

    const role = req.user.role;
    if (role === 'client' && appointment.clientId !== req.user.id) throw new HttpError(403, 'Недостаточно прав');
    if (role === 'master' && appointment.masterId !== req.user.id) throw new HttpError(403, 'Недостаточно прав');

    res.json(appointment);
  } catch (err) {
    next(err);
  }
}

export async function cancel(req, res, next) {
  try {
    const appt = await findRaw(req.params.id);
    if (!appt) throw new HttpError(404, 'Запись не найдена');

    const role = req.user.role;
    const isOwner = appt.client_id === req.user.id;
    if (!(role === 'admin' || (role === 'client' && isOwner))) {
      throw new HttpError(403, 'Недостаточно прав');
    }
    if (appt.status === 'cancelled' || appt.status === 'completed') {
      throw new HttpError(400, 'Эту запись нельзя отменить');
    }

    await pool.query("UPDATE appointments SET status = 'cancelled', updated_at = now() WHERE id = $1", [appt.id]);
    res.json(await fetchMapped(appt.id));
  } catch (err) {
    next(err);
  }
}

export async function updateStatus(req, res, next) {
  try {
    const { status } = req.body || {};
    const allowed = ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'];
    if (!allowed.includes(status)) throw new HttpError(400, 'Некорректный статус');

    const appt = await findRaw(req.params.id);
    if (!appt) throw new HttpError(404, 'Запись не найдена');

    const role = req.user.role;
    const isAssigned = appt.master_id === req.user.id;
    if (!(role === 'admin' || (role === 'master' && isAssigned))) {
      throw new HttpError(403, 'Недостаточно прав');
    }
    if (role === 'master' && !['confirmed', 'in_progress', 'completed'].includes(status)) {
      throw new HttpError(403, 'Мастер не может установить этот статус');
    }

    await pool.query('UPDATE appointments SET status = $1, updated_at = now() WHERE id = $2', [status, appt.id]);
    res.json(await fetchMapped(appt.id));
  } catch (err) {
    next(err);
  }
}

export async function assignMaster(req, res, next) {
  try {
    const appt = await findRaw(req.params.id);
    if (!appt) throw new HttpError(404, 'Запись не найдена');
    if (appt.status === 'cancelled' || appt.status === 'completed') {
      throw new HttpError(400, 'Этой записи нельзя назначить мастера');
    }

    const { masterId } = req.body || {};
    let targetId = null;
    if (masterId !== null && masterId !== undefined && masterId !== '') {
      const mRes = await pool.query("SELECT id FROM users WHERE id = $1 AND role = 'master' AND is_active = TRUE", [masterId]);
      if (mRes.rows.length === 0) throw new HttpError(400, 'Мастер не найден или неактивен');
      targetId = mRes.rows[0].id;
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', [appt.slot_date]);

      if (targetId) {
        const conflicts = await client.query(
          "SELECT id FROM appointments WHERE slot_date = $1::date AND status <> 'cancelled' AND master_id = $2 AND start_time < $4::time AND end_time > $3::time AND id <> $5",
          [appt.slot_date, targetId, appt.start_time, appt.end_time, appt.id]
        );
        if (conflicts.rows.length > 0) {
          throw new HttpError(409, 'У мастера в это время уже есть запись');
        }
      }

      const updated = await client.query(
        'UPDATE appointments SET master_id = $1, updated_at = now() WHERE id = $2 RETURNING id',
        [targetId, appt.id]
      );
      await client.query('COMMIT');
      res.json(await fetchMapped(updated.rows[0].id));
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  } catch (err) {
    next(err);
  }
}
