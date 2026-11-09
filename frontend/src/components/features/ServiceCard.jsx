import { memo } from 'react';
import { Link } from 'react-router-dom';
import { formatPrice } from '../../utils/format.js';
import styles from './features.module.css';

function ServiceCard({ service }) {
  return (
    <Link to={'/services/' + service.id} className={styles.sccard}>
      <div className={styles.schead}>
        <h3 className={styles.scname}>{service.name}</h3>
        <span className={styles.scprice}>{formatPrice(service.price_rub)}</span>
      </div>
      <p className={styles.sccategory}>{service.category}</p>
      <p className={styles.scdescription}>{service.description}</p>
      <span className={styles.scduration}>{service.duration_minutes} мин</span>
    </Link>
  );
}

// МЕТРИКА: memo убирает повторный рендер карточек при обновлении фильтра.
export default memo(ServiceCard);
