import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import useFetch from '../hooks/useFetch.js';
import { servicesApi } from '../api/api.js';
import { slotsApi } from '../api/api.js';
import { appointmentsApi } from '../api/api.js';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import Select from '../components/ui/Select.jsx';
import Textarea from '../components/ui/Textarea.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { addDays, formatPrice, todayISO, weekdayLabel } from '../utils/format.js';
import styles from './pages.module.css';

const DAYS_AHEAD = 7;

export default function BookingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { token } = useAuth();

  const [serviceId, setServiceId] = useState(searchParams.get('serviceId') || '');
  const [date, setDate] = useState('');
  const [slot, setSlot] = useState('');
  const [carModel, setCarModel] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const { data: services, loading: servicesLoading, error: servicesError, refetch: refetchServices } = useFetch(
    () => servicesApi.list(),
    []
  );

  const dates = useMemo(() => {
    const result = [];
    const today = todayISO();
    for (let i = 1; i <= DAYS_AHEAD; i++) result.push(addDays(today, i));
    return result;
  }, []);

  const { data: slotsData, loading: slotsLoading, error: slotsError, refetch: refetchSlots } = useFetch(
    () => (serviceId && date ? slotsApi.getFree(serviceId, date) : Promise.resolve({ slots: [] })),
    [serviceId, date]
  );

  const freeSlots = useMemo(() => {
    const slots = slotsData && slotsData.slots ? slotsData.slots : [];
    return slots.filter((s) => s.free);
  }, [slotsData]);

  function pickService(value) {
    setServiceId(value);
    setDate('');
    setSlot('');
    setSearchParams(value ? { serviceId: value } : {});
  }

  function pickDate(value) {
    setDate(value);
    setSlot('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError('');
    if (!serviceId || !date || !slot) {
      setSubmitError('Выберите услугу, дату и время');
      return;
    }
    setSubmitting(true);
    try {
      const created = await appointmentsApi.create(
        { serviceId: Number(serviceId), date, startTime: slot, carModel, notes },
        token
      );
      navigate('/appointments/' + created.id, { replace: true });
    } catch (err) {
      setSubmitError(err.message || 'Не удалось создать запись');
      setSubmitting(false);
    }
  }

  if (servicesLoading && !services) {
    return (
      <section className="container">
        <Spinner />
      </section>
    );
  }
  if (servicesError && !services) {
    return (
      <section className="container">
        <ErrorState message={servicesError} onRetry={refetchServices} />
      </section>
    );
  }

  return (
    <section className="container">
      <h1>Запись на обслуживание</h1>
      <form onSubmit={handleSubmit} className={styles.bkform} noValidate>
        <Select label="Услуга" value={serviceId} onChange={(e) => pickService(e.target.value)}>
          <option value="">Выберите услугу</option>
          {(services || []).map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} — {formatPrice(s.price_rub)}
            </option>
          ))}
        </Select>

        {serviceId && (
          <fieldset className={styles.bkgroup}>
            <legend className={styles.bklegend}>Дата</legend>
            <div className={styles.bkchips}>
              {dates.map((d) => (
                <button
                  key={d}
                  type="button"
                  className={[styles.bkchip, date === d ? styles.bkchipActive : ''].filter(Boolean).join(' ')}
                  onClick={() => pickDate(d)}
                >
                  {weekdayLabel(d)}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        {serviceId && date && slotsLoading && <Spinner />}
        {serviceId && date && slotsError && <ErrorState message={slotsError} onRetry={refetchSlots} />}
        {serviceId && date && !slotsLoading && !slotsError && (
          freeSlots.length === 0 ? (
            <EmptyState title="Нет свободного времени" text="Попробуйте выбрать другую дату." />
          ) : (
            <fieldset className={styles.bkgroup}>
              <legend className={styles.bklegend}>Время</legend>
              <div className={styles.bkchips}>
                {freeSlots.map((s) => (
                  <button
                    key={s.start}
                    type="button"
                    className={[styles.bkchip, slot === s.start ? styles.bkchipActive : ''].filter(Boolean).join(' ')}
                    onClick={() => setSlot(s.start)}
                  >
                    {s.start}
                  </button>
                ))}
              </div>
            </fieldset>
          )
        )}

        {serviceId && date && slot && (
          <>
            <Input
              label="Автомобиль"
              value={carModel}
              onChange={(e) => setCarModel(e.target.value)}
              placeholder="Например, Toyota Camry 2020"
            />
            <Textarea label="Комментарий" value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />
          </>
        )}

        {submitError && <p className={styles.bkerror}>{submitError}</p>}
        <Button type="submit" loading={submitting} disabled={!serviceId || !date || !slot}>
          Подтвердить запись
        </Button>
      </form>
    </section>
  );
}
