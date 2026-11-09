import styles from './ui.module.css';

export default function Card({ className, children, ...rest }) {
  return (
    <div className={[styles.cdcard, className].filter(Boolean).join(' ')} {...rest}>
      {children}
    </div>
  );
}
