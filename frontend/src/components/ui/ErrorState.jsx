import Button from './Button.jsx';
import styles from './ui.module.css';

export default function ErrorState({ message = 'Не удалось загрузить данные', onRetry }) {
  return (
    <div className={styles.ststate}>
      <p className={styles.sttitle}>Произошла ошибка</p>
      <p className={styles.sttext}>{message}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          Повторить
        </Button>
      )}
    </div>
  );
}
