import styles from './Spinner.module.css';

export default function Spinner() {
  return (
    <div className={styles.wrapper}>
      <span className={styles.spinner} role="status" aria-label="Загрузка" />
    </div>
  );
}
