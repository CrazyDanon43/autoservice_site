import Button from './Button.jsx';
import styles from './State.module.css';

export default function ErrorState({ message = 'Не удалось загрузить данные', onRetry }) {
  return (
    <div className={styles.state}>
      <p className={styles.title}>Произошла ошибка</p>
      <p className={styles.text}>{message}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          Повторить
        </Button>
      )}
    </div>
  );
}
