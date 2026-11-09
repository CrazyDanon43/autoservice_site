import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import useFetch from '../hooks/useFetch.js';
import { appointmentsApi } from '../api/api.js';
import { usersApi } from '../api/api.js';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import Select from '../components/ui/Select.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Pagination from '../components/ui/Pagination.jsx';
import { formatDate, formatTimeString } from '../utils/format.js';
import AdminNav from '../components/layout/AdminNav.jsx';
import styles from './pages.module.css';

export default function AdminPage() {
  const { token } = useAuth();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const { data, loading, error, refetch } = useFetch(
    () => appointmentsApi.list({ page, limit: 10, status }, token),
    [page, status, token]
  );
  const { data: staff } = useFetch(() => usersApi.listStaff(token), [token]);

  // МЕТРИКА: серверная пагинация + useMemo для списка мастеров.
  const masters = useMemo(() => (staff || []).filter((u) => u.role === 'master' && u.isActive), [staff]);

  const [assignId, setAssignId] = useState(null);
  const [masterId, setMasterId] = useState('');
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);

  const items = data ? data.items : [];
  const pages = data ? data.pages : 1;

  async function runAction(fn) {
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

  function handleAssign(id) {
    runAction(() => appointmentsApi.assign(id, masterId || null, token)).then(() => setAssignId(null));
  }

  function handleCancel(id) {
    runAction(() => appointmentsApi.cancel(id, token));
  }

  return (
    <section className="container">
      <AdminNav />
      <h1>Панель администратора</h1>
      <div className={styles.adtoolbar}>
        <Select
          label="Статус"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className={styles.adstatusSelect}
        >
          <option value="">Все статусы</option>
          <option value="pending">Ожидает подтверждения</option>
          <option value="confirmed">Подтверждена</option>
          <option value="in_progress">В работе</option>
          <option value="completed">Выполнена</option>
          <option value="cancelled">Отменена</option>
        </Select>
      </div>

      {actionError && <p className={styles.aderror}>{actionError}</p>}

      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : items.length === 0 ? (
        <EmptyState title="Записей нет" text="Измените фильтр или дождитесь новых записей." />
      ) : (
        <div className={styles.adtableWrap}>
          <table className={styles.adtable}>
            <thead>
              <tr>
                <th>Дата</th>
                <th>Время</th>
                <th>Клиент</th>
                <th>Услуга</th>
                <th>Мастер</th>
                <th>Статус</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {items.map((a) => (
                <tr key={a.id}>
                  <td>{formatDate(a.slotDate)}</td>
                  <td>{formatTimeString(a.startTime)}</td>
                  <td>{a.clientName}</td>
                  <td>{a.serviceName}</td>
                  <td>{a.masterName || '—'}</td>
                  <td>
                    <Badge status={a.status} />
                  </td>
                  <td className={styles.adcellActions}>
                    <Link to={'/appointments/' + a.id} className={styles.adopen}>
                      Открыть
                    </Link>
                    {assignId === a.id ? (
                      <div className={styles.adassignBox}>
                        <select value={masterId} onChange={(e) => setMasterId(e.target.value)} className={styles.adinlineSelect}>
                          <option value="">Не назначен</option>
                          {masters.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.fullName}
                            </option>
                          ))}
                        </select>
                        <Button size="sm" loading={busy} onClick={() => handleAssign(a.id)}>
                          Сохранить
                        </Button>
                        <Button size="sm" variant="secondary" onClick={() => setAssignId(null)}>
                          Отмена
                        </Button>
                      </div>
                    ) : (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setAssignId(a.id);
                          setMasterId(a.masterId || '');
                        }}
                      >
                        Назначить
                      </Button>
                    )}
                    {(a.status === 'pending' || a.status === 'confirmed') && (
                      <Button size="sm" variant="danger" loading={busy} onClick={() => handleCancel(a.id)}>
                        Отменить
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={page} pages={pages} onChange={setPage} />
    </section>
  );
}
