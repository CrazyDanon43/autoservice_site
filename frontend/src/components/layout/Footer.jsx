import styles from './layout.module.css';

export default function Footer() {
  return (
    <footer className={styles.ftfooter}>
      <div className={[styles.ftinner, 'container'].join(' ')}>
        <p className={styles.ftbrand}>DanonService</p>
        <p className={styles.fttext}>г. Москва, ул. Автозаводская, 12 · +7 (495) 000-00-00</p>
        <p className={styles.fttext}>Пн–Сб, 09:00–18:00</p>
      </div>
    </footer>
  );
}
