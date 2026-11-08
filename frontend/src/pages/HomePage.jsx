import Button from '../components/ui/Button.jsx';
import styles from './HomePage.module.css';

export default function HomePage() {
  return (
    <section>
      <div className={styles.hero}>
        <div className="container">
          <h1>Онлайн-запись в автосервис</h1>
          <p>Выберите услугу, удобную дату и свободное время. Запись без звонка, уведомления о статусе приходят в Telegram.</p>
          <div className={styles.actions}>
            <Button to="/services">Выбрать услугу</Button>
            <Button to="/booking" variant="secondary">
              Записаться
            </Button>
          </div>
        </div>
      </div>
      <div className="container">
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
