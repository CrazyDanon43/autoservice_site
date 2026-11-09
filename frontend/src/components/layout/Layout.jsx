import { Outlet } from 'react-router-dom';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import styles from './layout.module.css';

export default function Layout() {
  return (
    <div className={styles.lylayout}>
      <Header />
      <main className={styles.lymain}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
