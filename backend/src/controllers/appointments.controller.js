import { createAppointment } from '../services/appointment.service.js';
import { HttpError } from '../utils/httpError.js';

export async function create(req, res, next) {
  try {
    if (req.user.role !== 'client' && req.user.role !== 'admin') {
      throw new HttpError(403, 'Создавать записи могут только клиенты');
    }
    const { serviceId, date, startTime, masterId, carModel, notes } = req.body || {};
    if (!serviceId || !date || !startTime) throw new HttpError(400, 'Укажите услугу, дату и время');

    const appointment = await createAppointment({
      clientId: req.user.id,
      serviceId,
      masterId,
      date,
      startTime,
      carModel,
      notes,
    });
    res.status(201).json(appointment);
  } catch (err) {
    next(err);
  }
}
