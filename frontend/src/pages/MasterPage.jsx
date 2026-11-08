import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import useFetch from '../hooks/useFetch.js';
import { appointmentsApi } from '../api/appointments.js';
import AppointmentCard from '../components/features/AppointmentCard.jsx';
import Button from '../components/ui/Button.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import styles from './MasterPage.module.css';

const NEXT_STATUS = {
  pending: [{ label: 'Подтвердить', status: 'confirmed' }],
  confirmed: [{ label: 'В работу', status: 'in_progress' }],
  in_progress: [{ label: 'Выполнена', status: 'completed' }],
};

export default function MasterPage() {
  const { token } = useAuth();
  const { data: appointments, loading, error, refetch } = useFetch(() => appointmentsApi.master(token), [token]);
  const [actionError, setActionError] = useState('');
  const [busyId, setBusyId] = useState(null);

  async function setStatus(id, status) {
    setActionError('');
    setBusyId(id);
    try {
      await appointmentsApi.updateStatus(id, status, token);
      await refetch();
    } catch (err) {
      setActionError(err.message || 'Не удалось изменить статус');
    } finally {
      setBusyId(null);
    }
  }

  const actionsFor = (a) => {
    const steps = NEXT_STATUS[a.status] || [];
    if (steps.length === 0) return null;
    return (
      <div className={styles.actions}>
        {steps.map((step) => (
          <Button key={step.status} size="sm" loading={busyId === a.id} onClick={() => setStatus(a.id, step.status)}>
            {step.label}
          </Button>
        ))}
      </div>
    );
  };

  return (
    <section className="container">
      <h1>Рабочий кабинет</h1>
      <h2>Назначенные записи</h2>
      {actionError && <p className={styles.error}>{actionError}</p>}
      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : !appointments || appointments.length === 0 ? (
        <EmptyState title="Нет назначенных записей" text="Когда администратор назначит вас на запись, она появится здесь." />
      ) : (
        <div className={styles.list}>
          {appointments.map((a) => (
            <AppointmentCard key={a.id} appointment={a} showClient actions={actionsFor(a)} />
          ))}
        </div>
      )}
    </section>
  );
}
