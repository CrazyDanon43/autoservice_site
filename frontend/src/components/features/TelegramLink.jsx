import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { telegramApi } from '../../api/telegram.js';
import Button from '../ui/Button.jsx';
import styles from './TelegramLink.module.css';

export default function TelegramLink() {
  const { token } = useAuth();
  const [linked, setLinked] = useState(null);
  const [code, setCode] = useState('');
  const [checking, setChecking] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  const checkStatus = useCallback(async () => {
    setChecking(true);
    setError('');
    try {
      const res = await telegramApi.status(token);
      setLinked(res.linked);
      if (res.linked) setCode('');
    } catch (err) {
      setError(err.message || 'Не удалось проверить статус');
    } finally {
      setChecking(false);
    }
  }, [token]);

  useEffect(() => {
    checkStatus();
  }, [checkStatus]);

  async function handleGenerate() {
    setGenerating(true);
    setError('');
    try {
      const res = await telegramApi.linkCode(token);
      setCode(res.code);
    } catch (err) {
      setError(err.message || 'Не удалось сгенерировать код');
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className={styles.card}>
      <h2>Telegram</h2>
      {checking ? (
        <p className={styles.text}>Проверка…</p>
      ) : linked ? (
        <p className={styles.linked}>Аккаунт привязан к Telegram. Уведомления будут приходить в чат.</p>
      ) : (
        <>
          <p className={styles.text}>
            Чтобы получать уведомления и управлять записями, привяжите Telegram. Отправьте боту команду с кодом.
          </p>
          {code ? (
            <div className={styles.codeBox}>
              <span className={styles.code}>/start {code}</span>
              <span className={styles.hint}>Код действует 15 минут. Отправьте его боту в Telegram.</span>
            </div>
          ) : (
            <Button onClick={handleGenerate} loading={generating}>
              Получить код
            </Button>
          )}
          <div className={styles.actions}>
            <Button variant="secondary" size="sm" onClick={checkStatus}>
              Проверить привязку
            </Button>
          </div>
        </>
      )}
      {error && <p className={styles.error}>{error}</p>}
    </div>
  );
}
