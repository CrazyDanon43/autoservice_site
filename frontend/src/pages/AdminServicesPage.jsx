import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import useFetch from '../hooks/useFetch.js';
import { servicesApi } from '../api/api.js';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import Textarea from '../components/ui/Textarea.jsx';
import Modal from '../components/ui/Modal.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { formatPrice } from '../utils/format.js';
import AdminNav from '../components/layout/AdminNav.jsx';
import styles from './pages.module.css';

const EMPTY_FORM = { name: '', category: '', description: '', price_rub: '', duration_minutes: '60' };

function toForm(s) {
  return {
    name: s.name,
    category: s.category,
    description: s.description,
    price_rub: String(s.price_rub),
    duration_minutes: String(s.duration_minutes),
  };
}

export default function AdminServicesPage() {
  const { token } = useAuth();
  const { data: services, loading, error, refetch } = useFetch(() => servicesApi.listAdmin(token), [token]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [actionError, setActionError] = useState('');

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  }

  function openEdit(s) {
    setEditing(s);
    setForm(toForm(s));
    setFormError('');
    setModalOpen(true);
  }

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSave(e) {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        category: form.category,
        description: form.description,
        price_rub: Number(form.price_rub),
        duration_minutes: Number(form.duration_minutes),
      };
      if (editing) {
        await servicesApi.update(editing.id, payload, token);
      } else {
        await servicesApi.create(payload, token);
      }
      setModalOpen(false);
      await refetch();
    } catch (err) {
      setFormError(err.message || 'Не удалось сохранить');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(s) {
    setActionError('');
    try {
      await servicesApi.toggle(s.id, token);
      await refetch();
    } catch (err) {
      setActionError(err.message || 'Не удалось изменить статус');
    }
  }

  return (
    <section className="container">
      <AdminNav />
      <div className={styles.avhead}>
        <h1>Услуги</h1>
        <Button onClick={openCreate}>Добавить услугу</Button>
      </div>
      {actionError && <p className={styles.averror}>{actionError}</p>}

      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : !services || services.length === 0 ? (
        <EmptyState title="Услуг нет" />
      ) : (
        <div className={styles.avtableWrap}>
          <table className={styles.avtable}>
            <thead>
              <tr>
                <th>Название</th>
                <th>Категория</th>
                <th>Цена</th>
                <th>Длительность</th>
                <th>Статус</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {services.map((s) => (
                <tr key={s.id}>
                  <td>{s.name}</td>
                  <td>{s.category}</td>
                  <td>{formatPrice(s.price_rub)}</td>
                  <td>{s.duration_minutes} мин</td>
                  <td>{s.is_active ? 'Активна' : 'Скрыта'}</td>
                  <td className={styles.avcellActions}>
                    <Button size="sm" variant="secondary" onClick={() => openEdit(s)}>
                      Изменить
                    </Button>
                    <Button size="sm" variant={s.is_active ? 'danger' : 'secondary'} onClick={() => handleToggle(s)}>
                      {s.is_active ? 'Скрыть' : 'Показать'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} title={editing ? 'Изменить услугу' : 'Новая услуга'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className={styles.avform} noValidate>
          <Input label="Название" value={form.name} onChange={(e) => update('name', e.target.value)} />
          <Input label="Категория" value={form.category} onChange={(e) => update('category', e.target.value)} />
          <Textarea label="Описание" value={form.description} onChange={(e) => update('description', e.target.value)} rows={3} />
          <Input label="Цена, ₽" type="number" min="0" value={form.price_rub} onChange={(e) => update('price_rub', e.target.value)} />
          <Input label="Длительность, мин" type="number" min="30" value={form.duration_minutes} onChange={(e) => update('duration_minutes', e.target.value)} />
          {formError && <p className={styles.averror}>{formError}</p>}
          <Button type="submit" loading={saving}>
            Сохранить
          </Button>
        </form>
      </Modal>
    </section>
  );
}
