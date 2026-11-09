import { useMemo, useState } from 'react';
import useFetch from '../hooks/useFetch.js';
import { servicesApi } from '../api/api.js';
import ServiceCard from '../components/features/ServiceCard.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import styles from './pages.module.css';

export default function ServicesPage() {
  const [category, setCategory] = useState('');
  const { data: categories } = useFetch(() => servicesApi.categories(), []);
  const { data: services, loading, error, refetch } = useFetch(() => servicesApi.list(category), [category]);

  // МЕТРИКА: useMemo кэширует список категорий между рендерами.
  const categoryList = useMemo(() => categories || [], [categories]);

  return (
    <section className="container">
      <h1>Каталог услуг</h1>
      {categoryList.length > 0 && (
        <div className={styles.svfilters}>
          <button
            type="button"
            className={[styles.svfilter, category === '' ? styles.svfilterActive : ''].filter(Boolean).join(' ')}
            onClick={() => setCategory('')}
          >
            Все
          </button>
          {categoryList.map((c) => (
            <button
              key={c}
              type="button"
              className={[styles.svfilter, category === c ? styles.svfilterActive : ''].filter(Boolean).join(' ')}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : !services || services.length === 0 ? (
        <EmptyState title="Услуги не найдены" text="Попробуйте изменить фильтр." />
      ) : (
        <div className={styles.svgrid}>
          {services.map((s) => (
            <ServiceCard key={s.id} service={s} />
          ))}
        </div>
      )}
    </section>
  );
}
