import styles from './ui.module.css';

export default function Select({ label, error, id, className, children, ...rest }) {
  return (
    <label className={styles.fdfield}>
      {label && <span className={styles.fdlabel}>{label}</span>}
      <select
        id={id}
        className={[styles.fdcontrol, error && styles.fdinvalid, className].filter(Boolean).join(' ')}
        {...rest}
      >
        {children}
      </select>
      {error && <span className={styles.fderror}>{error}</span>}
    </label>
  );
}
