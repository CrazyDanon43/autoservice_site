import { memo } from 'react';
import { Link } from 'react-router-dom';
import Badge from '../ui/Badge.jsx';
import { formatDate, formatPrice, formatTimeString } from '../../utils/format.js';
import styles from './AppointmentCard.module.css';

function AppointmentCard({ appointment, showClient = false, showMaster = false, actions }) {
  return (
    <article className={styles.card}>
      <div className={styles.top}>
        <div>
          <h3 className={styles.service}>
            <Link to={'/appointments/' + appointment.id}>{appointment.serviceName}</Link>
          </h3>
          <p className={styles.meta}>
            {formatDate(appointment.slotDate)} в {formatTimeString(appointment.startTime)}
          </p>
        </div>
        <Badge status={appointment.status} />
      </div>
      <p className={styles.meta}>
        {formatPrice(appointment.priceRub)} · {appointment.durationMinutes} мин
      </p>
      {appointment.carModel && <p className={styles.meta}>Автомобиль: {appointment.carModel}</p>}
      {showClient && appointment.clientName && <p className={styles.meta}>Клиент: {appointment.clientName}</p>}
      {showMaster && appointment.masterName && <p className={styles.meta}>Мастер: {appointment.masterName}</p>}
      {actions && <div className={styles.actions}>{actions}</div>}
    </article>
  );
}

// МЕТРИКА: memo убирает повторный рендер карточек в списках записей.
export default memo(AppointmentCard);
