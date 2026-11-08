import styles from './Field.module.css';

export default function Select({ label, error, id, className, children, ...rest }) {
  return (
    <label className={styles.field}>
      {label && <span className={styles.label}>{label}</span>}
      <select
        id={id}
        className={[styles.control, error && styles.invalid, className].filter(Boolean).join(' ')}
        {...rest}
      >
        {children}
      </select>
      {error && <span className={styles.error}>{error}</span>}
    </label>
  );
}
