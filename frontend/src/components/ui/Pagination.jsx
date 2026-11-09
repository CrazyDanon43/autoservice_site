import styles from './ui.module.css';

export default function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  return (
    <nav className={styles.pgpagination} aria-label="Пагинация">
      <button
        type="button"
        className={styles.pgbutton}
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        Назад
      </button>
      <span className={styles.pginfo}>
        Страница {page} из {pages}
      </span>
      <button
        type="button"
        className={styles.pgbutton}
        disabled={page >= pages}
        onClick={() => onChange(page + 1)}
      >
        Вперёд
      </button>
    </nav>
  );
}
