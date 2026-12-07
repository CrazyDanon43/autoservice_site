import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { telegramApi } from '../../api/api.js';
import Button from '../ui/Button.jsx';
import styles from './features.module.css';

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
    <div className={styles.tlcard}>
      <h2>Telegram</h2>
      {checking ? (
        <p className={styles.tltext}>Проверка…</p>
      ) : linked ? (
        <p className={styles.tllinked}>Аккаунт привязан к Telegram. Уведомления будут приходить в чат.</p>
      ) : (
        <>
          <p className={styles.tltext}>
            Чтобы получать уведомления и управлять записями, привяжите Telegram. Отправьте боту команду с кодом.
          </p>
          {code ? (
            <>
              <div className={styles.tlcodeBox}>
                <span className={styles.tlcode}>/start {code}</span>
                <span className={styles.tlhint}>Код действует 15 минут. Откройте бота и нажмите «Start» — код подставится.</span>
              </div>
              <a
                className={styles.tgOpen}
                href={'https://t.me/DanonService_bot?start=' + encodeURIComponent(code)}
                target="_blank"
                rel="noreferrer"
              >
                Открыть бота и привязать
              </a>
            </>
          ) : (
            <>
              <Button onClick={handleGenerate} loading={generating}>
                Получить код
              </Button>
              <a
                className={styles.tgLink}
                href="https://t.me/DanonService_bot"
                target="_blank"
                rel="noreferrer"
              >
                Открыть Telegram-бота
              </a>
            </>
          )}
          <div className={styles.tlactions}>
            <Button variant="secondary" size="sm" onClick={checkStatus}>
              Проверить привязку
            </Button>
          </div>
        </>
      )}
      {error && <p className={styles.tlerror}>{error}</p>}
    </div>
  );
}
