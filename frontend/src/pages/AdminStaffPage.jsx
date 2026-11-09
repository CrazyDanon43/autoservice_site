import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import useFetch from '../hooks/useFetch.js';
import { usersApi } from '../api/api.js';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import Select from '../components/ui/Select.jsx';
import Modal from '../components/ui/Modal.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { roleLabel } from '../utils/format.js';
import AdminNav from '../components/layout/AdminNav.jsx';
import styles from './pages.module.css';

const EMPTY_FORM = { fullName: '', email: '', phone: '', role: 'master', password: '' };

export default function AdminStaffPage() {
  const { token } = useAuth();
  const { data: staff, loading, error, refetch } = useFetch(() => usersApi.listStaff(token), [token]);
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

  function openEdit(u) {
    setEditing(u);
    setForm({ fullName: u.fullName, email: u.email, phone: u.phone || '', role: u.role, password: '' });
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
      if (editing) {
        const payload = { fullName: form.fullName, email: form.email, phone: form.phone, role: form.role };
        if (form.password) payload.password = form.password;
        await usersApi.updateStaff(editing.id, payload, token);
      } else {
        await usersApi.createStaff(form, token);
      }
      setModalOpen(false);
      await refetch();
    } catch (err) {
      setFormError(err.message || 'Не удалось сохранить');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(u) {
    setActionError('');
    try {
      await usersApi.toggleStaff(u.id, token);
      await refetch();
    } catch (err) {
      setActionError(err.message || 'Не удалось изменить доступ');
    }
  }

  return (
    <section className="container">
      <AdminNav />
      <div className={styles.ashead}>
        <h1>Сотрудники</h1>
        <Button onClick={openCreate}>Добавить сотрудника</Button>
      </div>
      {actionError && <p className={styles.aserror}>{actionError}</p>}

      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : !staff || staff.length === 0 ? (
        <EmptyState title="Сотрудников нет" />
      ) : (
        <div className={styles.astableWrap}>
          <table className={styles.astable}>
            <thead>
              <tr>
                <th>ФИО</th>
                <th>Email</th>
                <th>Телефон</th>
                <th>Роль</th>
                <th>Доступ</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {staff.map((u) => (
                <tr key={u.id}>
                  <td>{u.fullName}</td>
                  <td>{u.email}</td>
                  <td>{u.phone || '—'}</td>
                  <td>{roleLabel(u.role)}</td>
                  <td>{u.isActive ? 'Активен' : 'Заблокирован'}</td>
                  <td className={styles.ascellActions}>
                    <Button size="sm" variant="secondary" onClick={() => openEdit(u)}>
                      Изменить
                    </Button>
                    <Button size="sm" variant={u.isActive ? 'danger' : 'secondary'} onClick={() => handleToggle(u)}>
                      {u.isActive ? 'Заблокировать' : 'Разблокировать'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} title={editing ? 'Изменить сотрудника' : 'Новый сотрудник'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className={styles.asform} noValidate>
          <Input label="ФИО" value={form.fullName} onChange={(e) => update('fullName', e.target.value)} />
          <Input label="Email" type="email" value={form.email} onChange={(e) => update('email', e.target.value)} />
          <Input label="Телефон" value={form.phone} onChange={(e) => update('phone', e.target.value)} />
          <Select label="Роль" value={form.role} onChange={(e) => update('role', e.target.value)}>
            <option value="master">Мастер</option>
            <option value="manager">Менеджер</option>
            <option value="admin">Администратор</option>
          </Select>
          <Input
            label={editing ? 'Новый пароль (необязательно)' : 'Пароль'}
            type="password"
            value={form.password}
            onChange={(e) => update('password', e.target.value)}
          />
          {formError && <p className={styles.aserror}>{formError}</p>}
          <Button type="submit" loading={saving}>
            Сохранить
          </Button>
        </form>
      </Modal>
    </section>
  );
}
