import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import useFetch from '../hooks/useFetch.js';
import { appointmentsApi } from '../api/api.js';
import { usersApi } from '../api/api.js';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';
import CommentsPanel from '../components/features/CommentsPanel.jsx';
import { formatDate, formatPrice, formatTimeString } from '../utils/format.js';
import styles from './pages.module.css';

const MASTER_STEPS = {
  pending: [{ label: 'Подтвердить', status: 'confirmed' }],
  confirmed: [{ label: 'В работу', status: 'in_progress' }],
  in_progress: [{ label: 'Выполнена', status: 'completed' }],
};

export default function AppointmentDetailPage() {
  const { id } = useParams();
  const { user, token } = useAuth();
  const { data: appointment, loading, error, refetch } = useFetch(() => appointmentsApi.get(id, token), [id, token]);
  const { data: staff } = useFetch(
    () => (user && (user.role === 'admin' || user.role === 'manager') ? usersApi.listStaff(token) : Promise.resolve([])),
    [user, token]
  );
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);
  const [masterId, setMasterId] = useState('');
  const [priceValue, setPriceValue] = useState('');

  const role = user ? user.role : null;

  async function run(fn) {
    setActionError('');
    setBusy(true);
    try {
      await fn();
      await refetch();
    } catch (err) {
      setActionError(err.message || 'Операция не выполнена');
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <section className="container">
        <Spinner />
      </section>
    );
  }
  if (error) {
    return (
      <section className="container">
        <ErrorState message={error} onRetry={refetch} />
      </section>
    );
  }
  if (!appointment) return null;

  const masters = (staff || []).filter((u) => u.role === 'master' && u.isActive);
  const canCancel = role === 'admin' || (role === 'client' && user && appointment.clientId === user.id);
  const canCancelStatus = appointment.status === 'pending' || appointment.status === 'confirmed';
  const backLink = role === 'admin' ? '/admin' : role === 'master' ? '/master' : role === 'manager' ? '/manager' : '/profile';
  const canComment = role === 'admin' || role === 'manager' || (role === 'master' && user && appointment.masterId === user.id);
  const canPrice = role === 'admin' || role === 'manager';
  const edited = appointment.finalPriceRub !== null && appointment.finalPriceRub !== undefined;
  const effective = edited ? appointment.finalPriceRub : appointment.priceRub;

  return (
    <section className="container">
      <div className={styles.apcard}>
        <div className={styles.aptop}>
          <h1>{appointment.serviceName}</h1>
          <Badge status={appointment.status} />
        </div>

        <dl className={styles.aplist}>
          <div>
            <dt>Дата</dt>
            <dd>{formatDate(appointment.slotDate)}</dd>
          </div>
          <div>
            <dt>Время</dt>
            <dd>
              {formatTimeString(appointment.startTime)} — {formatTimeString(appointment.endTime)}
            </dd>
          </div>
          <div>
            <dt>Стоимость</dt>
            <dd>
              {formatPrice(effective)}
              {edited && <span className={styles.appriceHint}>итоговая</span>}
            </dd>
          </div>
          <div>
            <dt>Клиент</dt>
            <dd>{appointment.clientName}</dd>
          </div>
          <div>
            <dt>Мастер</dt>
            <dd>{appointment.masterName || 'Не назначен'}</dd>
          </div>
          {appointment.carModel && (
            <div>
              <dt>Автомобиль</dt>
              <dd>{appointment.carModel}</dd>
            </div>
          )}
          {appointment.notes && (
            <div>
              <dt>Комментарий</dt>
              <dd>{appointment.notes}</dd>
            </div>
          )}
        </dl>

        {actionError && <p className={styles.aperror}>{actionError}</p>}

        {canPrice && (
          <div className={styles.appriceBlock}>
            <span className={styles.appriceLabel}>Итоговая цена</span>
            <input
              type="number"
              min="0"
              value={priceValue}
              onChange={(e) => setPriceValue(e.target.value)}
              placeholder={String(effective)}
              className={styles.apselect}
            />
            <Button
              size="sm"
              loading={busy}
              onClick={() =>
                run(() => appointmentsApi.setPrice(appointment.id, priceValue === '' ? null : Number(priceValue), token))
              }
            >
              Сохранить цену
            </Button>
            <span className={styles.appriceNote}>Пусто — вернуть базовую цену услуги.</span>
          </div>
        )}

        <div className={styles.apactions}>
          {role === 'master' &&
            user &&
            appointment.masterId === user.id &&
            (MASTER_STEPS[appointment.status] || []).map((s) => (
              <Button
                key={s.status}
                loading={busy}
                onClick={() => run(() => appointmentsApi.updateStatus(appointment.id, s.status, token))}
              >
                {s.label}
              </Button>
            ))}

          {role === 'admin' && (
            <div className={styles.apassign}>
              <select
                value={masterId || appointment.masterId || ''}
                onChange={(e) => setMasterId(e.target.value)}
                className={styles.apselect}
              >
                <option value="">Не назначен</option>
                {masters.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.fullName}
                  </option>
                ))}
              </select>
              <Button loading={busy} onClick={() => run(() => appointmentsApi.assign(appointment.id, masterId || null, token))}>
                Назначить мастера
              </Button>
            </div>
          )}

          {canCancel && canCancelStatus && (
            <Button variant="danger" loading={busy} onClick={() => run(() => appointmentsApi.cancel(appointment.id, token))}>
              Отменить запись
            </Button>
          )}
        </div>

        <div className={styles.apcomments}>
          <h2>Комментарии</h2>
          <CommentsPanel appointmentId={appointment.id} clientId={appointment.clientId} canAdd={canComment} />
        </div>

        <p className={styles.apback}>
          <Link to={backLink}>Назад</Link>
        </p>
      </div>
    </section>
  );
}
