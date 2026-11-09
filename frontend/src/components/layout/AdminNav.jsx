import { NavLink } from 'react-router-dom';
import styles from './layout.module.css';

function tabClass({ isActive }) {
  return isActive ? styles.admtabActive : styles.admtab;
}

export default function AdminNav() {
  return (
    <nav className={styles.admtabs} aria-label="Разделы админки">
      <NavLink to="/admin" end className={tabClass}>
        Записи
      </NavLink>
      <NavLink to="/admin/staff" className={tabClass}>
        Сотрудники
      </NavLink>
      <NavLink to="/admin/services" className={tabClass}>
        Услуги
      </NavLink>
    </nav>
  );
}
