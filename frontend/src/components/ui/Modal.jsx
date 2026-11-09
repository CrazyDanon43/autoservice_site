import styles from './ui.module.css';

export default function Modal({ open, title, onClose, children }) {
  if (!open) return null;
  return (
    <div className={styles.mdoverlay} onClick={onClose}>
      <div className={styles.mddialog} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className={styles.mdheader}>
          <h3 className={styles.mdtitle}>{title}</h3>
          <button type="button" className={styles.mdclose} onClick={onClose} aria-label="Закрыть">
            ×
          </button>
        </div>
        <div className={styles.mdbody}>{children}</div>
      </div>
    </div>
  );
}
