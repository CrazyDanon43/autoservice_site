import { Link, useParams } from 'react-router-dom';
import useFetch from '../hooks/useFetch.js';
import { servicesApi } from '../api/api.js';
import Button from '../components/ui/Button.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';
import { formatPrice } from '../utils/format.js';
import styles from './pages.module.css';

export default function ServiceDetailPage() {
  const { id } = useParams();
  const { data: service, loading, error, refetch } = useFetch(() => servicesApi.get(id), [id]);

  if (loading) {
    return (
      <section className="container">
        <Spinner />
      </section>
    );
  }
  if (error) {
    return (
      <section className="container">
        <ErrorState message={error} onRetry={refetch} />
      </section>
    );
  }
  if (!service) return null;

  return (
    <section className="container">
      <div className={styles.sdcard}>
        <p className={styles.sdcategory}>{service.category}</p>
        <h1>{service.name}</h1>
        <p className={styles.sdprice}>{formatPrice(service.price_rub)}</p>
        <p className={styles.sdduration}>Длительность: {service.duration_minutes} мин</p>
        <p className={styles.sddescription}>{service.description}</p>
        <div className={styles.sdactions}>
          <Button to={'/booking?serviceId=' + service.id}>Записаться</Button>
          <Link to="/services" className={styles.sdback}>
            К каталогу
          </Link>
        </div>
      </div>
    </section>
  );
}
