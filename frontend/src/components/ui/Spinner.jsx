import styles from './ui.module.css';

export default function Spinner() {
  return (
    <div className={styles.spwrapper}>
      <span className={styles.spspinner} role="status" aria-label="Загрузка" />
    </div>
  );
}
