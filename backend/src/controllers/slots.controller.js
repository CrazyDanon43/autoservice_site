import { pool } from '../db/pool.js';
import { HttpError } from '../utils/httpError.js';
import { getFreeSlots } from '../services/slot.service.js';

export async function getFreeSlotsHandler(req, res, next) {
  try {
    const { date, serviceId } = req.query;
    if (!date || !serviceId) throw new HttpError(400, 'Укажите дату и услугу');

    const serviceRes = await pool.query('SELECT * FROM services WHERE id = $1 AND is_active = TRUE', [serviceId]);
    if (serviceRes.rows.length === 0) throw new HttpError(404, 'Услуга не найдена');
    const service = serviceRes.rows[0];

    const mastersRes = await pool.query("SELECT id FROM users WHERE role = 'master' AND is_active = TRUE");
    const masters = mastersRes.rows.map((r) => ({ id: r.id }));

    const apptRes = await pool.query(
      "SELECT master_id, start_time, end_time FROM appointments WHERE slot_date = $1::date AND status <> 'cancelled'",
      [date]
    );
    const appointments = apptRes.rows.map((r) => ({
      masterId: r.master_id,
      startTime: r.start_time,
      endTime: r.end_time,
    }));

    const slots = getFreeSlots({
      dateISO: date,
      durationMinutes: service.duration_minutes,
      masters,
      appointments,
    });
    res.json({ date, serviceId: Number(serviceId), slots });
  } catch (err) {
    next(err);
  }
}
