import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import styles from './pages.module.css';

export default function LoginPage() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const from = (location.state && location.state.from) || '/profile';

  function redirectByRole(role) {
    if (role === 'admin') return '/admin';
    if (role === 'master') return '/master';
    if (role === 'manager') return '/manager';
    return from;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      setError('Заполните все поля');
      return;
    }
    try {
      const data = await login({ email, password });
      navigate(redirectByRole(data.user.role), { replace: true });
    } catch (err) {
      setError(err.message || 'Не удалось войти');
    }
  }

  return (
    <section className="container">
      <div className={styles.aucard}>
        <h1>Вход</h1>
        <form onSubmit={handleSubmit} className={styles.auform} noValidate>
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
          <Input
            label="Пароль"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
          {error && <p className={styles.auerror}>{error}</p>}
          <Button type="submit" loading={loading}>
            Войти
          </Button>
        </form>
        <p className={styles.auhint}>
          Нет аккаунта? <Link to="/register">Зарегистрироваться</Link>
        </p>
      </div>
    </section>
  );
}
