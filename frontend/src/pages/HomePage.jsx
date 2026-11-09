import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import useFetch from '../hooks/useFetch.js';
import { servicesApi } from '../api/api.js';
import Button from '../components/ui/Button.jsx';
import ServiceCard from '../components/features/ServiceCard.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import styles from './pages.module.css';

export default function HomePage() {
  const { isAuthenticated, user } = useAuth();
  const { data: services } = useFetch(() => servicesApi.list(), []);
  const featured = (services || []).slice(0, 4);
  const bookingLink = isAuthenticated && user && user.role === 'client' ? '/booking' : '/services';

  return (
    <section>
      <div className={styles.hmhero}>
        <div className="container">
          <div className={styles.hmheroInner}>
            <div className={styles.hmheroText}>
              <p className={styles.hmkicker}>Автосервис · онлайн-запись</p>
              <h1>DanonService</h1>
              <p>Онлайн-запись в автосервис. Выберите услугу и свободное время — остальное сделаем мы.</p>
              <div className={styles.hmactions}>
                <Link to={bookingLink} className={styles.hmheroBtnPrimary}>
                  Записаться
                </Link>
                <Link to="/services" className={styles.hmheroBtnGhost}>
                  Каталог услуг
                </Link>
              </div>
            </div>
            <div className={styles.hmheroStats}>
              <div className={styles.hmstat}>
                <span className={styles.hmstatValue}>9:00–18:00</span>
                <span className={styles.hmstatLabel}>часы работы</span>
              </div>
              <div className={styles.hmstat}>
                <span className={styles.hmstatValue}>пн–сб</span>
                <span className={styles.hmstatLabel}>рабочие дни</span>
              </div>
              <div className={styles.hmstat}>
                <span className={styles.hmstatValue}>10+</span>
                <span className={styles.hmstatLabel}>услуг</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        <section className={styles.hmblock}>
          <div className={styles.hmblockHead}>
            <h2>Популярные услуги</h2>
            <Button to="/services" variant="ghost" size="sm">
              Все услуги
            </Button>
          </div>
          {featured.length === 0 ? (
            <Spinner />
          ) : (
            <div className={styles.hmgrid}>
              {featured.map((s) => (
                <ServiceCard key={s.id} service={s} />
              ))}
            </div>
          )}
        </section>

        <section className={styles.hmblock}>
          <h2>Как это работает</h2>
          <ol className={styles.hmlist}>
            <li>Выберите услугу и свободное время.</li>
            <li>Укажите автомобиль и подтвердите запись.</li>
            <li>Получайте уведомления о статусе в Telegram.</li>
          </ol>
        </section>

        <section className={styles.hmblock}>
          <h2>Контакты</h2>
          <ul className={styles.hmcontactsList}>
            <li>Адрес: г. Москва, ул. Автозаводская, 12</li>
            <li>Телефон: +7 (495) 000-00-00</li>
            <li>Часы работы: пн–сб, 09:00–18:00</li>
          </ul>
        </section>
      </div>
    </section>
  );
}
