import crypto from 'node:crypto';
import { pool } from '../db/pool.js';
import { bot } from '../bot/client.js';

const CODE_TTL_MINUTES = 15;

export async function generateLinkCode(userId) {
  const code = crypto.randomBytes(3).toString('hex').toUpperCase();
  const expiresAt = new Date(Date.now() + CODE_TTL_MINUTES * 60 * 1000);
  await pool.query('INSERT INTO telegram_codes (user_id, code, expires_at) VALUES ($1, $2, $3)', [userId, code, expiresAt]);
  return { code, expiresInMinutes: CODE_TTL_MINUTES };
}

export async function linkTelegram({ code, chatId }) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query(
      'SELECT * FROM telegram_codes WHERE code = $1 AND used_at IS NULL AND expires_at > now() FOR UPDATE',
      [code]
    );
    if (rows.length === 0) {
      await client.query('ROLLBACK');
      return { ok: false, message: 'Код не найден или истёк' };
    }
    const codeRow = rows[0];
    await client.query('UPDATE telegram_codes SET used_at = now() WHERE id = $1', [codeRow.id]);
    await client.query('DELETE FROM telegram_links WHERE chat_id = $1', [chatId]);
    await client.query(
      'INSERT INTO telegram_links (user_id, chat_id) VALUES ($1, $2) ON CONFLICT (user_id) DO UPDATE SET chat_id = EXCLUDED.chat_id',
      [codeRow.user_id, chatId]
    );
    await client.query('COMMIT');
    const userRes = await pool.query('SELECT full_name, role FROM users WHERE id = $1', [codeRow.user_id]);
    return { ok: true, user: userRes.rows[0] };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function getLinkedChatId(userId) {
  const { rows } = await pool.query('SELECT chat_id::text AS chat_id FROM telegram_links WHERE user_id = $1', [userId]);
  return rows.length ? rows[0].chat_id : null;
}

export async function isLinked(userId) {
  return Boolean(await getLinkedChatId(userId));
}

export async function sendToUser(userId, text) {
  if (!bot) return;
  const chatId = await getLinkedChatId(userId);
  if (!chatId) return;
  try {
    await bot.api.sendMessage(chatId, text);
  } catch (err) {
    console.error('Telegram send error:', err.message);
  }
}

export async function sendToRole(role, text) {
  if (!bot) return;
  const { rows } = await pool.query(
    'SELECT tl.chat_id::text AS chat_id FROM telegram_links tl JOIN users u ON u.id = tl.user_id WHERE u.role = $1 AND u.is_active = TRUE',
    [role]
  );
  for (const r of rows) {
    try {
      await bot.api.sendMessage(r.chat_id, text);
    } catch (err) {
      console.error('Telegram send error:', err.message);
    }
  }
}

export async function sendToMaster(masterId, text) {
  if (!masterId) return;
  await sendToUser(masterId, text);
}

function slotLabel(appointment) {
  const date = String(appointment.slotDate || '').split('-').reverse().join('.');
  const time = String(appointment.startTime || '').slice(0, 5);
  return date + ' в ' + time;
}

function clientLine(appointment) {
  return appointment.serviceName + ', ' + slotLabel(appointment);
}

export async function notifyCreated(appointment) {
  await sendToUser(
    appointment.clientId,
    'Ваша запись создана: ' + clientLine(appointment) + '. Статус: ожидает подтверждения.'
  );
  const staffText =
    'Новая запись: ' +
    clientLine(appointment) +
    '.\nКлиент: ' +
    appointment.clientName +
    '\nМастер: ' +
    (appointment.masterName || 'не назначен') +
    (appointment.carModel ? '\nАвтомобиль: ' + appointment.carModel : '');
  await sendToMaster(appointment.masterId, staffText);
  await sendToRole('admin', staffText);
}

export async function notifyStatusChanged(appointment) {
  const labels = { confirmed: 'подтверждена', in_progress: 'в работе', completed: 'выполнена', cancelled: 'отменена' };
  const label = labels[appointment.status] || appointment.status;
  await sendToUser(appointment.clientId, 'Статус записи ' + clientLine(appointment) + ': ' + label + '.');
}

export async function notifyCancelled(appointment) {
  await notifyStatusChanged(appointment);
  const staffText = 'Запись отменена: ' + clientLine(appointment) + '. Клиент: ' + appointment.clientName + '.';
  await sendToMaster(appointment.masterId, staffText);
  await sendToRole('admin', staffText);
}

export async function notifyAssigned(appointment) {
  if (appointment.masterId) {
    await sendToUser(
      appointment.masterId,
      'Вам назначена запись: ' +
        clientLine(appointment) +
        '.\nКлиент: ' +
        appointment.clientName +
        (appointment.carModel ? '\nАвтомобиль: ' + appointment.carModel : '')
    );
  }
  await sendToUser(appointment.clientId, 'Вам назначен мастер по записи ' + clientLine(appointment) + '.');
}
