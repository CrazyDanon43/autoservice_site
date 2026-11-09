import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { roleLabel } from '../../utils/format.js';
import styles from './layout.module.css';

function navClass({ isActive }) {
  return isActive ? styles.hdlinkActive : styles.hdlink;
}

export default function Header() {
  const { user, isAuthenticated, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const role = user ? user.role : null;

  return (
    <header className={styles.hdheader}>
      <div className={[styles.hdinner, 'container'].join(' ')}>
        <Link to="/" className={styles.hdlogo}>
          <span className={styles.hdlogoMark}>D</span>
          <span>DanonService</span>
        </Link>
        <nav className={styles.hdnav}>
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
        <div className={styles.hdauth}>
          <button type="button" className={styles.hdthemeToggle} onClick={toggle}>
            {theme === 'light' ? 'Тёмная тема' : 'Светлая тема'}
          </button>
          {isAuthenticated ? (
            <>
              <span className={styles.hduser}>
                {user.fullName} · {roleLabel(role)}
              </span>
              <button type="button" className={styles.hdlogout} onClick={logout}>
                Выйти
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={navClass}>
                Войти
              </NavLink>
              <NavLink to="/register" className={styles.hdregister}>
                Регистрация
              </NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
