import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { roleLabel } from '../../utils/format.js';
import styles from './Header.module.css';

function navClass({ isActive }) {
  return isActive ? styles.linkActive : styles.link;
}

export default function Header() {
  const { user, isAuthenticated, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const role = user ? user.role : null;

  return (
    <header className={styles.header}>
      <div className={[styles.inner, 'container'].join(' ')}>
        <Link to="/" className={styles.logo}>
          <span className={styles.logoMark}>D</span>
          <span>DanonService</span>
        </Link>
        <nav className={styles.nav}>
          <NavLink to="/" end className={navClass}>
            Главная
          </NavLink>
          <NavLink to="/services" className={navClass}>
            Услуги
          </NavLink>
          {isAuthenticated && role === 'client' && (
            <NavLink to="/booking" className={navClass}>
              Запись
            </NavLink>
          )}
          {isAuthenticated && role === 'client' && (
            <NavLink to="/profile" className={navClass}>
              Кабинет
            </NavLink>
          )}
          {isAuthenticated && (role === 'master' || role === 'admin') && (
            <NavLink to="/master" className={navClass}>
              Рабочий кабинет
            </NavLink>
          )}
          {isAuthenticated && (role === 'manager' || role === 'admin') && (
            <NavLink to="/manager" className={navClass}>
              Менеджер
            </NavLink>
          )}
          {isAuthenticated && role === 'admin' && (
            <NavLink to="/admin" className={navClass}>
              Админка
            </NavLink>
          )}
        </nav>
        <div className={styles.auth}>
          <button type="button" className={styles.themeToggle} onClick={toggle}>
            {theme === 'light' ? 'Тёмная тема' : 'Светлая тема'}
          </button>
          {isAuthenticated ? (
            <>
              <span className={styles.user}>
                {user.fullName} · {roleLabel(role)}
              </span>
              <button type="button" className={styles.logout} onClick={logout}>
                Выйти
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={navClass}>
                Войти
              </NavLink>
              <NavLink to="/register" className={styles.register}>
                Регистрация
              </NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
