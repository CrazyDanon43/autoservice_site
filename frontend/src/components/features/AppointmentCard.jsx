import { memo } from 'react';
import { Link } from 'react-router-dom';
import Badge from '../ui/Badge.jsx';
import { formatDate, formatPrice, formatTimeString } from '../../utils/format.js';
import styles from './features.module.css';

function AppointmentCard({ appointment, showClient = false, showMaster = false, actions }) {
  return (
    <article className={styles.accard}>
      <div className={styles.actop}>
        <div>
          <h3 className={styles.acservice}>
            <Link to={'/appointments/' + appointment.id}>{appointment.serviceName}</Link>
          </h3>
          <p className={styles.acmeta}>
            {formatDate(appointment.slotDate)} в {formatTimeString(appointment.startTime)}
          </p>
        </div>
        <Badge status={appointment.status} />
      </div>
      <p className={styles.acmeta}>
        {formatPrice(appointment.priceRub)} · {appointment.durationMinutes} мин
      </p>
      {appointment.carModel && <p className={styles.acmeta}>Автомобиль: {appointment.carModel}</p>}
      {showClient && appointment.clientName && <p className={styles.acmeta}>Клиент: {appointment.clientName}</p>}
      {showMaster && appointment.masterName && <p className={styles.acmeta}>Мастер: {appointment.masterName}</p>}
      {actions && <div className={styles.acactions}>{actions}</div>}
    </article>
  );
}

// МЕТРИКА: memo убирает повторный рендер карточек в списках записей.
export default memo(AppointmentCard);
