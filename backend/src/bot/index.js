import { InlineKeyboard } from 'grammy';
import { bot } from './client.js';
import { pool } from '../db/pool.js';
import { createAppointment } from '../services/appointment.service.js';
import { getFreeSlots, isWeekdayOpen } from '../services/slot.service.js';
import { APPOINTMENT_SELECT, fetchAppointment, mapAppointment } from '../services/appointment.query.js';
import { linkTelegram, notifyCancelled, notifyCreated } from '../services/telegram.service.js';
import { answerApproval } from '../services/comment.service.js';

const bookingState = new Map();

function dateISO(daysFromNow) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + day;
}

function nextOpenDates(count) {
  const dates = [];
  let i = 1;
  while (dates.length < count && i < 60) {
    const d = dateISO(i);
    if (isWeekdayOpen(d)) dates.push(d);
    i += 1;
  }
  return dates;
}

async function linkedUserId(chatId) {
  const { rows } = await pool.query('SELECT user_id FROM telegram_links WHERE chat_id = $1', [chatId]);
  return rows.length ? rows[0].user_id : null;
}

async function showServices(ctx) {
  const { rows } = await pool.query('SELECT id, name, price_rub FROM services WHERE is_active = TRUE ORDER BY category, name');
  if (rows.length === 0) return ctx.reply('Нет доступных услуг.');
  const kb = new InlineKeyboard();
  for (const r of rows) {
    kb.text(r.name + ' — ' + r.price_rub + ' ₽', 'svc:' + r.id).row();
  }
  await ctx.reply('Выберите услугу:', { reply_markup: kb });
}

async function showDates(ctx) {
  const kb = new InlineKeyboard();
  for (const d of nextOpenDates(5)) {
    const parts = d.split('-');
    kb.text(parts[2] + '.' + parts[1], 'day:' + d).row();
  }
  await ctx.reply('Выберите дату:', { reply_markup: kb });
}

async function showSlots(ctx, state) {
  const serviceRes = await pool.query('SELECT * FROM services WHERE id = $1', [state.serviceId]);
  if (serviceRes.rows.length === 0) return ctx.reply('Услуга не найдена.');
  const service = serviceRes.rows[0];

  const mastersRes = await pool.query("SELECT id FROM users WHERE role = 'master' AND is_active = TRUE");
  const masters = mastersRes.rows;
  const apptRes = await pool.query(
    "SELECT master_id, start_time, end_time FROM appointments WHERE slot_date = $1::date AND status <> 'cancelled'",
    [state.date]
  );
  const appointments = apptRes.rows.map((r) => ({ masterId: r.master_id, startTime: r.start_time, endTime: r.end_time }));

  const slots = getFreeSlots({ dateISO: state.date, durationMinutes: service.duration_minutes, masters, appointments });
  const free = slots.filter((s) => s.free);
  if (free.length === 0) {
    return ctx.reply('На эту дату нет свободного времени. Начните заново командой /book.');
  }

  const kb = new InlineKeyboard();
  for (const s of free) {
    kb.text(s.start, 'slot:' + s.start).row();
  }
  await ctx.reply('Выберите время:', { reply_markup: kb });
}

async function confirmSlot(ctx, state, time) {
  const created = await createAppointment({
    clientId: state.userId,
    serviceId: state.serviceId,
    masterId: null,
    date: state.date,
    startTime: time,
    carModel: null,
    notes: null,
  });
  const appointment = await fetchAppointment(created.id);
  await notifyCreated(appointment);
  await ctx.reply(
    'Запись создана: ' +
      appointment.serviceName +
      ', ' +
      appointment.slotDate.split('-').reverse().join('.') +
      ' в ' +
      String(appointment.startTime).slice(0, 5) +
      '. Мастер: ' +
      (appointment.masterName || 'будет назначен') +
      '.'
  );
}

async function doCancel(ctx, id) {
  const userId = await linkedUserId(ctx.chat.id);
  const appointment = await fetchAppointment(id);
  if (!appointment) return ctx.reply('Запись не найдена.');
  if (appointment.clientId !== userId) return ctx.reply('Это не ваша запись.');
  if (!(appointment.status === 'pending' || appointment.status === 'confirmed')) {
    return ctx.reply('Эту запись нельзя отменить.');
  }
  await pool.query("UPDATE appointments SET status = 'cancelled', updated_at = now() WHERE id = $1", [id]);
  const updated = await fetchAppointment(id);
  await notifyCancelled(updated);
  await ctx.reply('Запись отменена: ' + updated.serviceName + '.');
}

async function handleApproval(ctx, data) {
  const idx = data.indexOf(':');
  const action = data.slice(0, idx);
  const commentId = Number(data.slice(idx + 1));
  const status = action === 'approve' ? 'approved' : 'declined';

  const userId = await linkedUserId(ctx.chat.id);
  if (!userId) {
    await ctx.reply('Сначала привяжите аккаунт: отправьте /start <код>.');
    return;
  }

  try {
    await answerApproval({ commentId, userId, role: 'client', status });
    await ctx.reply(status === 'approved' ? 'Спасибо, доп. работы согласованы.' : 'Вы отказались от доп. работ.');
  } catch (err) {
    await ctx.reply(err.message || 'Не удалось обработать ответ.');
  }
}

export function startBot() {
  if (!bot) {
    console.log('Telegram-бот отключён: переменная TELEGRAM_BOT_TOKEN не задана');
    return null;
  }

  bot.catch((err) => console.error('Ошибка бота:', err.message));

  bot.command('start', async (ctx) => {
    const code = (ctx.match || '').trim();
    if (code) {
      const res = await linkTelegram({ code, chatId: ctx.chat.id });
      if (res.ok) {
        await ctx.reply('Аккаунт привязан: ' + res.user.full_name + ' (' + res.user.role + ').');
      } else {
        await ctx.reply(res.message);
      }
      return;
    }
    await ctx.reply(
      'Привет. Чтобы привязать аккаунт, отправьте /start и код из личного кабинета.\nКоманды: /book — записаться, /my — мои записи, /cancel — отменить запись.'
    );
  });

  bot.command('my', async (ctx) => {
    const userId = await linkedUserId(ctx.chat.id);
    if (!userId) return ctx.reply('Сначала привяжите аккаунт: отправьте /start <код>.');
    const { rows } = await pool.query(
      APPOINTMENT_SELECT + " WHERE a.client_id = $1 AND a.status IN ('pending', 'confirmed', 'in_progress') ORDER BY a.slot_date ASC, a.start_time ASC",
      [userId]
    );
    if (rows.length === 0) return ctx.reply('У вас нет активных записей.');
    const labels = { pending: 'ожидает подтверждения', confirmed: 'подтверждена', in_progress: 'в работе' };
    const lines = rows.map((r, i) => {
      const a = mapAppointment(r);
      return (
        i + 1 + '. ' + a.serviceName + ' — ' + a.slotDate.split('-').reverse().join('.') + ' в ' + String(a.startTime).slice(0, 5) + ' (' + (labels[a.status] || a.status) + ')'
      );
    });
    await ctx.reply('Ваши записи:\n' + lines.join('\n'));
  });

  bot.command('cancel', async (ctx) => {
    const userId = await linkedUserId(ctx.chat.id);
    if (!userId) return ctx.reply('Сначала привяжите аккаунт: отправьте /start <код>.');
    const { rows } = await pool.query(
      APPOINTMENT_SELECT + " WHERE a.client_id = $1 AND a.status IN ('pending', 'confirmed') ORDER BY a.slot_date ASC, a.start_time ASC",
      [userId]
    );
    if (rows.length === 0) return ctx.reply('Нет записей, которые можно отменить.');
    const kb = new InlineKeyboard();
    for (const r of rows) {
      const a = mapAppointment(r);
      kb.text(a.serviceName + ' ' + a.slotDate.split('-').reverse().join('.') + ' ' + String(a.startTime).slice(0, 5), 'cncl:' + a.id).row();
    }
    await ctx.reply('Какую запись отменить?', { reply_markup: kb });
  });

  bot.command('book', async (ctx) => {
    const userId = await linkedUserId(ctx.chat.id);
    if (!userId) return ctx.reply('Сначала привяжите аккаунт: отправьте /start <код>.');
    bookingState.set(ctx.chat.id, { userId });
    await showServices(ctx);
  });

  bot.on('callback_query:data', async (ctx) => {
    const data = ctx.callbackQuery.data;
    await ctx.answerCallbackQuery();
    const chatId = ctx.chat.id;
    const state = bookingState.get(chatId) || {};

    try {
      if (data.startsWith('approve:') || data.startsWith('decline:')) {
        await handleApproval(ctx, data);
        return;
      }
      if (data.startsWith('svc:')) {
        state.serviceId = Number(data.slice(4));
        bookingState.set(chatId, state);
        await showDates(ctx);
      } else if (data.startsWith('day:')) {
        state.date = data.slice(4);
        bookingState.set(chatId, state);
        await showSlots(ctx, state);
      } else if (data.startsWith('slot:')) {
        await confirmSlot(ctx, state, data.slice(5));
        bookingState.delete(chatId);
      } else if (data.startsWith('cncl:')) {
        await doCancel(ctx, Number(data.slice(5)));
      }
    } catch (err) {
      await ctx.reply('Произошла ошибка: ' + err.message);
    }
  });

  const startWithRetry = (attempt) => {
    bot.start().catch((err) => {
      console.error('Не удалось запустить бота (' + attempt + '):', err.message);
      if (attempt < 12) {
        setTimeout(() => startWithRetry(attempt + 1), 5000);
      }
    });
  };
  startWithRetry(1);
  return bot;
}
