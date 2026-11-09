import styles from './ui.module.css';

export default function Textarea({ label, error, id, className, ...rest }) {
  return (
    <label className={styles.fdfield}>
      {label && <span className={styles.fdlabel}>{label}</span>}
      <textarea
        id={id}
        className={[styles.fdcontrol, error && styles.fdinvalid, className].filter(Boolean).join(' ')}
        {...rest}
      />
      {error && <span className={styles.fderror}>{error}</span>}
    </label>
  );
}
