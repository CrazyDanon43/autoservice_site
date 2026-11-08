import styles from './Field.module.css';

export default function Textarea({ label, error, id, className, ...rest }) {
  return (
    <label className={styles.field}>
      {label && <span className={styles.label}>{label}</span>}
      <textarea
        id={id}
        className={[styles.control, error && styles.invalid, className].filter(Boolean).join(' ')}
        {...rest}
      />
      {error && <span className={styles.error}>{error}</span>}
    </label>
  );
}
