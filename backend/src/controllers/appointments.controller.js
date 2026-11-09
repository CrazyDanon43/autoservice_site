import { pool } from '../db/pool.js';
import { createAppointment } from '../services/appointment.service.js';
import { HttpError } from '../utils/httpError.js';
import {
  APPOINTMENT_SELECT,
  fetchAppointment,
  findRawAppointment,
  mapAppointment,
} from '../services/appointment.query.js';
import {
  notifyAssigned,
  notifyCancelled,
  notifyCreated,
  notifyPriceChanged,
  notifyStatusChanged,
} from '../services/telegram.service.js';
import { addComment as addCommentService, answerApproval as answerApprovalService } from '../services/comment.service.js';

const MASTER_STATUSES = ['pending', 'confirmed', 'in_progress', 'completed'];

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
    const appointment = await fetchAppointment(created.id);
    notifyCreated(appointment);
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
    const appointment = await fetchAppointment(req.params.id);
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
    const appt = await findRawAppointment(req.params.id);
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
    const appointment = await fetchAppointment(appt.id);
    notifyCancelled(appointment);
    res.json(appointment);
  } catch (err) {
    next(err);
  }
}

export async function updateStatus(req, res, next) {
  try {
    const { status } = req.body || {};
    const allowed = ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'];
    if (!allowed.includes(status)) throw new HttpError(400, 'Некорректный статус');

    const appt = await findRawAppointment(req.params.id);
    if (!appt) throw new HttpError(404, 'Запись не найдена');

    const role = req.user.role;
    const isAssigned = appt.master_id === req.user.id;
    if (!(role === 'admin' || (role === 'master' && isAssigned))) {
      throw new HttpError(403, 'Недостаточно прав');
    }
    if (role === 'master' && !MASTER_STATUSES.includes(status)) {
      throw new HttpError(403, 'Мастер не может установить этот статус');
    }

    await pool.query('UPDATE appointments SET status = $1, updated_at = now() WHERE id = $2', [status, appt.id]);
    const appointment = await fetchAppointment(appt.id);
    if (status === 'cancelled') notifyCancelled(appointment);
    else notifyStatusChanged(appointment);
    res.json(appointment);
  } catch (err) {
    next(err);
  }
}

export async function assignMaster(req, res, next) {
  try {
    const appt = await findRawAppointment(req.params.id);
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
      const appointment = await fetchAppointment(updated.rows[0].id);
      notifyAssigned(appointment);
      res.json(appointment);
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

export async function listComments(req, res, next) {
  try {
    const appt = await findRawAppointment(req.params.id);
    if (!appt) throw new HttpError(404, 'Запись не найдена');

    const role = req.user.role;
    if (role === 'client' && appt.client_id !== req.user.id) throw new HttpError(403, 'Недостаточно прав');
    if (role === 'master' && appt.master_id !== req.user.id) throw new HttpError(403, 'Недостаточно прав');

    const { rows } = await pool.query(
      'SELECT c.id, c.appointment_id, c.text, c.created_at, c.needs_approval, c.approval_status, c.extra_price_rub, c.answered_at, u.full_name AS author_name, u.role AS author_role FROM appointment_comments c JOIN users u ON u.id = c.author_id WHERE c.appointment_id = $1 ORDER BY c.created_at ASC',
      [appt.id]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

export async function addComment(req, res, next) {
  try {
    const appt = await findRawAppointment(req.params.id);
    if (!appt) throw new HttpError(404, 'Запись не найдена');

    const role = req.user.role;
    const isAssigned = appt.master_id === req.user.id;
    const canComment = role === 'admin' || role === 'manager' || (role === 'master' && isAssigned);
    if (!canComment) throw new HttpError(403, 'Недостаточно прав');

    const text = ((req.body && req.body.text) || '').trim();
    if (!text) throw new HttpError(400, 'Комментарий не может быть пустым');

    const appointment = await fetchAppointment(appt.id);
    const comment = await addCommentService({
      appointment,
      author: { id: req.user.id, role: req.user.role, fullName: req.user.fullName },
      text,
      needsApproval: Boolean(req.body && req.body.needsApproval),
      extraPrice: req.body ? req.body.extraPrice : null,
    });
    res.status(201).json(comment);
  } catch (err) {
    next(err);
  }
}

export async function answerApproval(req, res, next) {
  try {
    const { status } = req.body || {};
    if (!['approved', 'declined'].includes(status)) throw new HttpError(400, 'Некорректный статус');
    const result = await answerApprovalService({
      appointmentId: req.params.id,
      commentId: req.params.commentId,
      userId: req.user.id,
      role: req.user.role,
      status,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function setPrice(req, res, next) {
  try {
    const appt = await findRawAppointment(req.params.id);
    if (!appt) throw new HttpError(404, 'Запись не найдена');

    const { finalPrice } = req.body || {};
    let value = null;
    if (finalPrice !== null && finalPrice !== undefined && finalPrice !== '') {
      value = Number(finalPrice);
      if (!Number.isFinite(value) || value < 0) throw new HttpError(400, 'Некорректная цена');
    }

    await pool.query('UPDATE appointments SET final_price_rub = $1, updated_at = now() WHERE id = $2', [value, appt.id]);
    const appointment = await fetchAppointment(appt.id);
    notifyPriceChanged(appointment);
    res.json(appointment);
  } catch (err) {
    next(err);
  }
}
