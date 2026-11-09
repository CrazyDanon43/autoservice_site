import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import useFetch from '../hooks/useFetch.js';
import { appointmentsApi } from '../api/api.js';
import AppointmentCard from '../components/features/AppointmentCard.jsx';
import TelegramLink from '../components/features/TelegramLink.jsx';
import Button from '../components/ui/Button.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import styles from './pages.module.css';

function canCancel(status) {
  return status === 'pending' || status === 'confirmed';
}

export default function ProfilePage() {
  const { user, token } = useAuth();
  const { data: appointments, loading, error, refetch } = useFetch(() => appointmentsApi.mine(token), [token]);
  const [cancelError, setCancelError] = useState('');
  const [cancelling, setCancelling] = useState(null);

  async function handleCancel(id) {
    setCancelError('');
    setCancelling(id);
    try {
      await appointmentsApi.cancel(id, token);
      await refetch();
    } catch (err) {
      setCancelError(err.message || 'Не удалось отменить запись');
    } finally {
      setCancelling(null);
    }
  }

  return (
    <section className="container">
      <h1>Личный кабинет</h1>
      <div className={styles.pfprofileCard}>
        <p className={styles.pfname}>{user.fullName}</p>
        <p className={styles.pfemail}>{user.email}</p>
        {user.phone && <p className={styles.pfemail}>{user.phone}</p>}
      </div>

      <TelegramLink />

      <h2>Мои записи</h2>
      {cancelError && <p className={styles.pferror}>{cancelError}</p>}
      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : !appointments || appointments.length === 0 ? (
        <EmptyState title="У вас пока нет записей" text="Выберите услугу и запишитесь на удобное время." />
      ) : (
        <div className={styles.pflist}>
          {appointments.map((a) => (
            <AppointmentCard
              key={a.id}
              appointment={a}
              showMaster
              actions={
                canCancel(a.status) ? (
                  <div className={styles.pfactions}>
                    <Button size="sm" variant="danger" loading={cancelling === a.id} onClick={() => handleCancel(a.id)}>
                      Отменить
                    </Button>
                  </div>
                ) : null
              }
            />
          ))}
        </div>
      )}
    </section>
  );
}
