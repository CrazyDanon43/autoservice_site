import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import styles from './pages.module.css';

export default function RegisterPage() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '', confirm: '' });
  const [error, setError] = useState('');

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!form.fullName || !form.email || !form.password) {
      setError('Заполните обязательные поля');
      return;
    }
    if (form.password.length < 6) {
      setError('Пароль должен содержать минимум 6 символов');
      return;
    }
    if (form.password !== form.confirm) {
      setError('Пароли не совпадают');
      return;
    }
    try {
      await register({ fullName: form.fullName, email: form.email, phone: form.phone, password: form.password });
      navigate('/profile', { replace: true });
    } catch (err) {
      setError(err.message || 'Не удалось зарегистрироваться');
    }
  }

  return (
    <section className="container">
      <div className={styles.aucard}>
        <h1>Регистрация</h1>
        <form onSubmit={handleSubmit} className={styles.auform} noValidate>
          <Input
            label="ФИО"
            value={form.fullName}
            onChange={(e) => update('fullName', e.target.value)}
            autoComplete="name"
          />
          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
            autoComplete="email"
          />
          <Input
            label="Телефон"
            type="tel"
            value={form.phone}
            onChange={(e) => update('phone', e.target.value)}
            autoComplete="tel"
          />
          <Input
            label="Пароль"
            type="password"
            value={form.password}
            onChange={(e) => update('password', e.target.value)}
            autoComplete="new-password"
          />
          <Input
            label="Повторите пароль"
            type="password"
            value={form.confirm}
            onChange={(e) => update('confirm', e.target.value)}
            autoComplete="new-password"
          />
          {error && <p className={styles.auerror}>{error}</p>}
          <Button type="submit" loading={loading}>
            Зарегистрироваться
          </Button>
        </form>
        <p className={styles.auhint}>
          Уже есть аккаунт? <Link to="/login">Войти</Link>
        </p>
      </div>
    </section>
  );
}
