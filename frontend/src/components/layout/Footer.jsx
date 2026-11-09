import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={[styles.inner, 'container'].join(' ')}>
        <p className={styles.brand}>DanonService</p>
        <p className={styles.text}>г. Москва, ул. Автозаводская, 12 · +7 (495) 000-00-00</p>
        <p className={styles.text}>Пн–Сб, 09:00–18:00</p>
      </div>
    </footer>
  );
}
