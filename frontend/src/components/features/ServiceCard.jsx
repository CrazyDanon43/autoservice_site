import { memo } from 'react';
import { Link } from 'react-router-dom';
import { formatPrice } from '../../utils/format.js';
import styles from './ServiceCard.module.css';

function ServiceCard({ service }) {
  return (
    <Link to={'/services/' + service.id} className={styles.card}>
      <div className={styles.head}>
        <h3 className={styles.name}>{service.name}</h3>
        <span className={styles.price}>{formatPrice(service.price_rub)}</span>
      </div>
      <p className={styles.category}>{service.category}</p>
      <p className={styles.description}>{service.description}</p>
      <span className={styles.duration}>{service.duration_minutes} мин</span>
    </Link>
  );
}

// МЕТРИКА: memo убирает повторный рендер карточек при обновлении фильтра.
export default memo(ServiceCard);
