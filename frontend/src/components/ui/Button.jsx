import { Link } from 'react-router-dom';
import styles from './ui.module.css';

export default function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  disabled = false,
  to,
  children,
  ...rest
}) {
  const className = [styles.btbutton, styles['bt' + variant], styles['bt' + size], loading ? styles.btloading : '']
    .filter(Boolean)
    .join(' ');

  if (to) {
    return (
      <Link to={to} className={className} {...rest}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={className} disabled={disabled || loading} {...rest}>
      {loading ? 'Загрузка…' : children}
    </button>
  );
}
