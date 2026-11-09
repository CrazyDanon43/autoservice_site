import { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import useFetch from '../hooks/useFetch.js';
import { appointmentsApi } from '../api/api.js';
import Modal from '../components/ui/Modal.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';
import Badge from '../components/ui/Badge.jsx';
import CommentsPanel from '../components/features/CommentsPanel.jsx';
import { formatDate, formatPrice, formatTimeString } from '../utils/format.js';
import styles from './pages.module.css';

const COLUMNS = [
  { key: 'pending', title: 'Ожидает' },
  { key: 'confirmed', title: 'Подтверждена' },
  { key: 'in_progress', title: 'В работе' },
  { key: 'completed', title: 'Выполнена' },
];

export default function MasterPage() {
  const { token } = useAuth();
  const { data: appointments, loading, error, refetch } = useFetch(() => appointmentsApi.master(token), [token]);
  const [dragId, setDragId] = useState(null);
  const [dropError, setDropError] = useState('');
  const [commentsFor, setCommentsFor] = useState(null);

  const byStatus = useMemo(() => {
    const map = { pending: [], confirmed: [], in_progress: [], completed: [], cancelled: [] };
    (appointments || []).forEach((a) => {
      if (map[a.status]) map[a.status].push(a);
    });
    return map;
  }, [appointments]);

  async function handleDrop(status) {
    if (!dragId) return;
    const id = dragId;
    setDragId(null);
    setDropError('');
    try {
      await appointmentsApi.updateStatus(id, status, token);
      await refetch();
    } catch (err) {
      setDropError(err.message || 'Не удалось изменить статус');
    }
  }

  function priceOf(a) {
    const p = a.finalPriceRub !== null && a.finalPriceRub !== undefined ? a.finalPriceRub : a.priceRub;
    return formatPrice(p);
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

  return (
    <section className="container">
      <div className={styles.mshead}>
        <h1>Рабочая доска</h1>
        <p className={styles.mshint}>Перетаскивайте заказы между колонками, чтобы менять статус.</p>
      </div>
      {dropError && <p className={styles.mserror}>{dropError}</p>}

      <div className={styles.msboard}>
        {COLUMNS.map((col) => (
          <div
            key={col.key}
            className={styles.mscolumn}
            onDragOver={(e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = 'move';
            }}
            onDrop={() => handleDrop(col.key)}
          >
            <div className={styles.mscolumnHead}>
              <h2 className={styles.mscolumnTitle}>{col.title}</h2>
              <span className={styles.mscount}>{byStatus[col.key].length}</span>
            </div>
            <div className={styles.mscolumnBody}>
              {byStatus[col.key].map((a) => (
                <article
                  key={a.id}
                  className={[styles.mscard, dragId === a.id ? styles.mscardDragging : ''].filter(Boolean).join(' ')}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData('text/plain', String(a.id));
                    setDragId(a.id);
                  }}
                  onDragEnd={() => setDragId(null)}
                >
                  <div className={styles.mscardTop}>
                    <h3 className={styles.mscardService}>{a.serviceName}</h3>
                    <Badge status={a.status} />
                  </div>
                  <p className={styles.mscardMeta}>
                    {formatDate(a.slotDate)} · {formatTimeString(a.startTime)}
                  </p>
                  <p className={styles.mscardMeta}>Клиент: {a.clientName}</p>
                  {a.carModel && <p className={styles.mscardMeta}>{a.carModel}</p>}
                  <div className={styles.mscardFoot}>
                    <span className={styles.msprice}>{priceOf(a)}</span>
                    <button type="button" className={styles.mscommentBtn} onClick={() => setCommentsFor(a)}>
                      Комментарии
                    </button>
                  </div>
                </article>
              ))}
              {byStatus[col.key].length === 0 && <p className={styles.msemptyCol}>Пусто</p>}
            </div>
          </div>
        ))}
      </div>

      {byStatus.cancelled.length > 0 && (
        <div className={styles.mscancelled}>
          <h2>Отменённые</h2>
          <div className={styles.mscancelledList}>
            {byStatus.cancelled.map((a) => (
              <article key={a.id} className={styles.mscancelledCard}>
                <div className={styles.mscardTop}>
                  <h3 className={styles.mscardService}>{a.serviceName}</h3>
                  <Badge status="cancelled" />
                </div>
                <p className={styles.mscardMeta}>
                  {formatDate(a.slotDate)} · {formatTimeString(a.startTime)} — {a.clientName}
                </p>
              </article>
            ))}
          </div>
        </div>
      )}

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
