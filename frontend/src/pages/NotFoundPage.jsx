import Button from '../components/ui/Button.jsx';
import styles from './NotFoundPage.module.css';

export default function NotFoundPage() {
  return (
    <section className="container">
      <div className={styles.wrap}>
        <h1>Страница не найдена</h1>
        <p>Запрошенная страница не существует или была перемещена.</p>
        <Button to="/" variant="secondary">
          На главную
        </Button>
      </div>
    </section>
  );
}
