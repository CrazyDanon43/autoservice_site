import { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import useFetch from '../../hooks/useFetch.js';
import { appointmentsApi } from '../../api/api.js';
import Button from '../ui/Button.jsx';
import Textarea from '../ui/Textarea.jsx';
import Spinner from '../ui/Spinner.jsx';
import EmptyState from '../ui/EmptyState.jsx';
import { formatDateTime, roleLabel } from '../../utils/format.js';
import styles from './features.module.css';

export default function CommentsPanel({ appointmentId, clientId, canAdd }) {
  const { user, token } = useAuth();
  const { data: comments, loading, error, refetch } = useFetch(
    () => appointmentsApi.comments(appointmentId, token),
    [appointmentId, token]
  );
  const [text, setText] = useState('');
  const [needsApproval, setNeedsApproval] = useState(false);
  const [extraPrice, setExtraPrice] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [answering, setAnswering] = useState(null);
  const [answerError, setAnswerError] = useState('');

  const canApprove = Boolean(user && user.role === 'client' && user.id === clientId);

  async function handleAdd(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setSaving(true);
    setSaveError('');
    try {
      await appointmentsApi.addComment(
        appointmentId,
        {
          text: text.trim(),
          needsApproval,
          extraPrice: needsApproval && extraPrice !== '' ? Number(extraPrice) : null,
        },
        token
      );
      setText('');
      setNeedsApproval(false);
      setExtraPrice('');
      await refetch();
    } catch (err) {
      setSaveError(err.message || 'Не удалось добавить комментарий');
    } finally {
      setSaving(false);
    }
  }

  async function handleAnswer(commentId, status) {
    setAnswerError('');
    setAnswering(commentId);
    try {
      await appointmentsApi.answerApproval(appointmentId, commentId, status, token);
      await refetch();
    } catch (err) {
      setAnswerError(err.message || 'Не удалось обработать ответ');
    } finally {
      setAnswering(null);
    }
  }

  function approvalBadge(c) {
    if (!c.needs_approval) return null;
    if (c.approval_status === 'approved') return <span className={[styles.cpbadge, styles.cpbadgeOk].join(' ')}>Согласовано</span>;
    if (c.approval_status === 'declined') return <span className={[styles.cpbadge, styles.cpbadgeNo].join(' ')}>Отклонено</span>;
    return <span className={[styles.cpbadge, styles.cpbadgeWait].join(' ')}>Требует согласования</span>;
  }

  return (
    <div className={styles.cppanel}>
      {loading ? (
        <Spinner />
      ) : error ? (
        <p className={styles.cperror}>{error}</p>
      ) : !comments || comments.length === 0 ? (
        <EmptyState title="Комментариев пока нет" />
      ) : (
        <ul className={styles.cplist}>
          {comments.map((c) => (
            <li key={c.id} className={styles.cpitem}>
              <div className={styles.cpmeta}>
                <span className={styles.cpauthor}>
                  {c.author_name} · {roleLabel(c.author_role)}
                </span>
                <span className={styles.cptime}>{formatDateTime(c.created_at)}</span>
              </div>
              <p className={styles.cptext}>{c.text}</p>
              {c.extra_price_rub ? <p className={styles.cpextra}>Доп. работы: {c.extra_price_rub} ₽</p> : null}
              {c.needs_approval && (
                <div className={styles.cpapprovalRow}>
                  {approvalBadge(c)}
                  {canApprove && !c.approval_status && (
                    <div className={styles.cpapprovalActions}>
                      <Button size="sm" loading={answering === c.id} onClick={() => handleAnswer(c.id, 'approved')}>
                        Согласен
                      </Button>
                      <Button size="sm" variant="danger" loading={answering === c.id} onClick={() => handleAnswer(c.id, 'declined')}>
                        Отказаться
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {answerError && <p className={styles.cperror}>{answerError}</p>}

      {canAdd && (
        <form onSubmit={handleAdd} className={styles.cpform}>
          <Textarea rows={2} placeholder="Добавить комментарий…" value={text} onChange={(e) => setText(e.target.value)} />
          <label className={styles.cpcheckbox}>
            <input type="checkbox" checked={needsApproval} onChange={(e) => setNeedsApproval(e.target.checked)} />
            <span>Требует согласования клиента (доп. работы)</span>
          </label>
          {needsApproval && (
            <input
              type="number"
              min="0"
              className={styles.cppriceInput}
              placeholder="Доп. цена, ₽ (необязательно)"
              value={extraPrice}
              onChange={(e) => setExtraPrice(e.target.value)}
            />
          )}
          {saveError && <p className={styles.cperror}>{saveError}</p>}
          <Button type="submit" size="sm" loading={saving}>
            Отправить
          </Button>
        </form>
      )}
    </div>
  );
}
