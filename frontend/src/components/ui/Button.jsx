import { Link } from 'react-router-dom';
import styles from './Button.module.css';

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
  const className = [styles.button, styles[variant], styles[size], loading ? styles.loading : '']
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
