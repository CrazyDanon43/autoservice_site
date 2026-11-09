import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import useFetch from '../hooks/useFetch.js';
import { servicesApi } from '../api/services.js';
import Button from '../components/ui/Button.jsx';
import ServiceCard from '../components/features/ServiceCard.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import styles from './HomePage.module.css';

export default function HomePage() {
  const { isAuthenticated, user } = useAuth();
  const { data: services } = useFetch(() => servicesApi.list(), []);
  const featured = (services || []).slice(0, 4);
  const bookingLink = isAuthenticated && user && user.role === 'client' ? '/booking' : '/services';

  return (
    <section>
      <div className={styles.hero}>
        <div className="container">
          <div className={styles.heroInner}>
            <div className={styles.heroText}>
              <h1>DanonService</h1>
              <p>Онлайн-запись в автосервис. Выберите услугу и свободное время — остальное сделаем мы.</p>
              <div className={styles.actions}>
                <Link to={bookingLink} className={styles.heroBtnPrimary}>
                  Записаться
                </Link>
                <Link to="/services" className={styles.heroBtnGhost}>
                  Каталог услуг
                </Link>
              </div>
            </div>
            <div className={styles.heroStats}>
              <div className={styles.stat}>
                <span className={styles.statValue}>9:00–18:00</span>
                <span className={styles.statLabel}>часы работы</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statValue}>пн–сб</span>
                <span className={styles.statLabel}>рабочие дни</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statValue}>10+</span>
                <span className={styles.statLabel}>услуг</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        <section className={styles.block}>
          <div className={styles.blockHead}>
            <h2>Популярные услуги</h2>
            <Button to="/services" variant="ghost" size="sm">
              Все услуги
            </Button>
          </div>
          {featured.length === 0 ? (
            <Spinner />
          ) : (
            <div className={styles.grid}>
              {featured.map((s) => (
                <ServiceCard key={s.id} service={s} />
              ))}
            </div>
          )}
        </section>

        <section className={styles.block}>
          <h2>Как это работает</h2>
          <ol className={styles.list}>
            <li>Выберите услугу и свободное время.</li>
            <li>Укажите автомобиль и подтвердите запись.</li>
            <li>Получайте уведомления о статусе в Telegram.</li>
          </ol>
        </section>

        <section className={styles.block}>
          <h2>Контакты</h2>
          <ul className={styles.contactsList}>
            <li>Адрес: г. Москва, ул. Автозаводская, 12</li>
            <li>Телефон: +7 (495) 000-00-00</li>
            <li>Часы работы: пн–сб, 09:00–18:00</li>
          </ul>
        </section>
      </div>
    </section>
  );
}
