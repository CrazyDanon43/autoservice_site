import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import useFetch from '../hooks/useFetch.js';
import { appointmentsApi } from '../api/api.js';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import Modal from '../components/ui/Modal.jsx';
import Pagination from '../components/ui/Pagination.jsx';
import Select from '../components/ui/Select.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import CommentsPanel from '../components/features/CommentsPanel.jsx';
import { formatDate, formatPrice, formatTimeString } from '../utils/format.js';
import styles from './pages.module.css';

export default function ManagerPage() {
  const { token } = useAuth();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const { data, loading, error, refetch } = useFetch(
    () => appointmentsApi.list({ page, limit: 10, status }, token),
    [page, status, token]
  );
  const [commentsFor, setCommentsFor] = useState(null);
  const [priceFor, setPriceFor] = useState(null);
  const [priceValue, setPriceValue] = useState('');
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);

  const items = data ? data.items : [];
  const pages = data ? data.pages : 1;

  function startPrice(a) {
    setPriceFor(a);
    const current = a.finalPriceRub !== null && a.finalPriceRub !== undefined ? a.finalPriceRub : a.priceRub;
    setPriceValue(String(current));
    setActionError('');
  }

  async function savePrice() {
    if (!priceFor) return;
    setBusy(true);
    setActionError('');
    try {
      await appointmentsApi.setPrice(priceFor.id, priceValue === '' ? null : Number(priceValue), token);
      setPriceFor(null);
      await refetch();
    } catch (err) {
      setActionError(err.message || 'Не удалось сохранить цену');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="container">
      <h1>Кабинет менеджера</h1>
      <div className={styles.mgtoolbar}>
        <Select
          label="Статус"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className={styles.mgstatusSelect}
        >
          <option value="">Все статусы</option>
          <option value="pending">Ожидает</option>
          <option value="confirmed">Подтверждена</option>
          <option value="in_progress">В работе</option>
          <option value="completed">Выполнена</option>
          <option value="cancelled">Отменена</option>
        </Select>
      </div>
      {actionError && <p className={styles.mgerror}>{actionError}</p>}

      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : items.length === 0 ? (
        <EmptyState title="Записей нет" />
      ) : (
        <div className={styles.mgtableWrap}>
          <table className={styles.mgtable}>
            <thead>
              <tr>
                <th>Дата</th>
                <th>Время</th>
                <th>Клиент</th>
                <th>Услуга</th>
                <th>Мастер</th>
                <th>Статус</th>
                <th>Цена</th>
                <th>Комментарии</th>
              </tr>
            </thead>
            <tbody>
              {items.map((a) => {
                const base = a.priceRub;
                const final = a.finalPriceRub !== null && a.finalPriceRub !== undefined ? a.finalPriceRub : base;
                const edited = a.finalPriceRub !== null && a.finalPriceRub !== undefined;
                return (
                  <tr key={a.id}>
                    <td>{formatDate(a.slotDate)}</td>
                    <td>{formatTimeString(a.startTime)}</td>
                    <td>{a.clientName}</td>
                    <td>{a.serviceName}</td>
                    <td>{a.masterName || '—'}</td>
                    <td>
                      <Badge status={a.status} />
                    </td>
                    <td className={styles.mgpriceCell}>
                      {priceFor && priceFor.id === a.id ? (
                        <div className={styles.mgpriceEdit}>
                          <input
                            type="number"
                            min="0"
                            value={priceValue}
                            onChange={(e) => setPriceValue(e.target.value)}
                            className={styles.mgpriceInput}
                          />
                          <Button size="sm" loading={busy} onClick={savePrice}>
                            Сохранить
                          </Button>
                          <Button size="sm" variant="secondary" onClick={() => setPriceFor(null)}>
                            Отмена
                          </Button>
                        </div>
                      ) : (
                        <div className={styles.mgpriceView}>
                          <span className={styles.mgprice}>{formatPrice(final)}</span>
                          {edited && <span className={styles.mgpriceHint}>изм.</span>}
                          <button type="button" className={styles.mglinkBtn} onClick={() => startPrice(a)}>
                            Изменить
                          </button>
                        </div>
                      )}
                    </td>
                    <td>
                      <button type="button" className={styles.mglinkBtn} onClick={() => setCommentsFor(a)}>
                        Открыть
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={page} pages={pages} onChange={setPage} />

      <Modal
        open={Boolean(commentsFor)}
        title={commentsFor ? 'Комментарии — ' + commentsFor.serviceName : ''}
        onClose={() => setCommentsFor(null)}
      >
        {commentsFor && <CommentsPanel appointmentId={commentsFor.id} clientId={commentsFor.clientId} canAdd />}
      </Modal>
    </section>
  );
}
