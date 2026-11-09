import styles from './ui.module.css';

export default function EmptyState({ title = 'Здесь пока пусто', text }) {
  return (
    <div className={styles.ststate}>
      <p className={styles.sttitle}>{title}</p>
      {text && <p className={styles.sttext}>{text}</p>}
    </div>
  );
}
