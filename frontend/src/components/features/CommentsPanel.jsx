import { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import useFetch from '../../hooks/useFetch.js';
import { appointmentsApi } from '../../api/appointments.js';
import Button from '../ui/Button.jsx';
import Textarea from '../ui/Textarea.jsx';
import Spinner from '../ui/Spinner.jsx';
import EmptyState from '../ui/EmptyState.jsx';
import { formatDateTime, roleLabel } from '../../utils/format.js';
import styles from './CommentsPanel.module.css';

export default function CommentsPanel({ appointmentId, canAdd }) {
  const { token } = useAuth();
  const { data: comments, loading, error, refetch } = useFetch(
    () => appointmentsApi.comments(appointmentId, token),
    [appointmentId, token]
  );
  const [text, setText] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  async function handleAdd(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setSaving(true);
    setSaveError('');
    try {
      await appointmentsApi.addComment(appointmentId, text.trim(), token);
      setText('');
      await refetch();
    } catch (err) {
      setSaveError(err.message || 'Не удалось добавить комментарий');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={styles.panel}>
      {loading ? (
        <Spinner />
      ) : error ? (
        <p className={styles.error}>{error}</p>
      ) : !comments || comments.length === 0 ? (
        <EmptyState title="Комментариев пока нет" />
      ) : (
        <ul className={styles.list}>
          {comments.map((c) => (
            <li key={c.id} className={styles.item}>
              <div className={styles.meta}>
                <span className={styles.author}>
                  {c.author_name} · {roleLabel(c.author_role)}
                </span>
                <span className={styles.time}>{formatDateTime(c.created_at)}</span>
              </div>
              <p className={styles.text}>{c.text}</p>
            </li>
          ))}
        </ul>
      )}

      {canAdd && (
        <form onSubmit={handleAdd} className={styles.form}>
          <Textarea rows={2} placeholder="Добавить комментарий…" value={text} onChange={(e) => setText(e.target.value)} />
          {saveError && <p className={styles.error}>{saveError}</p>}
          <Button type="submit" size="sm" loading={saving}>
            Отправить
          </Button>
        </form>
      )}
    </div>
  );
}
