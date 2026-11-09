import { pool } from '../db/pool.js';
import { HttpError } from '../utils/httpError.js';
import { fetchAppointment } from './appointment.query.js';
import { notifyApprovalResult, notifyCommentAdded } from './telegram.service.js';

async function fetchComment(id) {
  const { rows } = await pool.query(
    'SELECT c.id, c.appointment_id, c.text, c.created_at, c.needs_approval, c.approval_status, c.extra_price_rub, c.answered_at, c.author_id, u.full_name AS author_name, u.role AS author_role FROM appointment_comments c JOIN users u ON u.id = c.author_id WHERE c.id = $1',
    [id]
  );
  return rows[0] || null;
}

export async function addComment({ appointment, author, text, needsApproval, extraPrice }) {
  const need = Boolean(needsApproval);
  let extra = null;
  if (need && extraPrice !== null && extraPrice !== undefined && extraPrice !== '') {
    extra = Number(extraPrice);
    if (!Number.isFinite(extra) || extra < 0) throw new HttpError(400, 'Некорректная доп. цена');
  }

  const { rows } = await pool.query(
    'INSERT INTO appointment_comments (appointment_id, author_id, text, needs_approval, extra_price_rub) VALUES ($1, $2, $3, $4, $5) RETURNING id',
    [appointment.id, author.id, text, need, need ? extra : null]
  );
  const comment = await fetchComment(rows[0].id);
  notifyCommentAdded(appointment, comment);
  return comment;
}

export async function answerApproval({ appointmentId, commentId, userId, role, status }) {
  if (!['approved', 'declined'].includes(status)) throw new HttpError(400, 'Некорректный статус');

  const { rows } = await pool.query('SELECT * FROM appointment_comments WHERE id = $1', [commentId]);
  const comment = rows[0];
  if (!comment) throw new HttpError(404, 'Комментарий не найден');
  if (appointmentId && comment.appointment_id !== Number(appointmentId)) {
    throw new HttpError(404, 'Комментарий не найден');
  }
  if (!comment.needs_approval) throw new HttpError(400, 'Комментарий не требует согласования');
  if (comment.approval_status) throw new HttpError(400, 'Решение уже принято');

  const appointment = await fetchAppointment(comment.appointment_id);
  if (!appointment) throw new HttpError(404, 'Запись не найдена');
  if (role === 'client' && appointment.clientId !== userId) throw new HttpError(403, 'Недостаточно прав');
  if (role === 'master') throw new HttpError(403, 'Недостаточно прав');

  await pool.query("UPDATE appointment_comments SET approval_status = $1, answered_at = now() WHERE id = $2", [status, commentId]);

  let updated = appointment;
  if (status === 'approved' && comment.extra_price_rub) {
    const base = appointment.finalPriceRub !== null && appointment.finalPriceRub !== undefined ? appointment.finalPriceRub : appointment.priceRub;
    await pool.query('UPDATE appointments SET final_price_rub = $1, updated_at = now() WHERE id = $2', [base + comment.extra_price_rub, appointment.id]);
    updated = await fetchAppointment(appointment.id);
  }

  const fullComment = await fetchComment(commentId);
  notifyApprovalResult(updated, fullComment, status);
  return { appointment: updated, comment: fullComment, status };
}
