import styles from './State.module.css';

export default function EmptyState({ title = 'Здесь пока пусто', text }) {
  return (
    <div className={styles.state}>
      <p className={styles.title}>{title}</p>
      {text && <p className={styles.text}>{text}</p>}
    </div>
  );
}
