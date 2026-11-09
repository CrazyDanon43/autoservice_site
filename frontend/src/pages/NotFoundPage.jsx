import Button from '../components/ui/Button.jsx';
import styles from './pages.module.css';

export default function NotFoundPage() {
  return (
    <section className="container">
      <div className={styles.nfwrap}>
        <h1>Страница не найдена</h1>
        <p>Запрошенная страница не существует или была перемещена.</p>
        <Button to="/" variant="secondary">
          На главную
        </Button>
      </div>
    </section>
  );
}
