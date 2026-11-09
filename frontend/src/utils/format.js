const ruNumber = new Intl.NumberFormat('ru-RU');

export function formatPrice(rub) {
  return ruNumber.format(rub) + ' ₽';
}

export function formatDate(iso) {
  return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso));
}

export function formatDateTime(iso) {
  const d = new Date(iso);
  const date = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' }).format(d);
  const time = new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit' }).format(d);
  return date + ', ' + time;
}

export function formatTime(iso) {
  return new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
}

export function formatTimeString(time) {
  return String(time || '').slice(0, 5);
}

export function formatDateShort(iso) {
  return new Intl.DateTimeFormat('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(iso));
}

export function weekdayLabel(dateISO) {
  return new Intl.DateTimeFormat('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(dateISO + 'T00:00:00'));
}

export function addDays(dateISO, days) {
  const d = new Date(dateISO + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function todayISO() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

const STATUS_META = {
  pending: { label: 'Ожидает подтверждения', tone: 'neutral' },
  confirmed: { label: 'Подтверждена', tone: 'accent' },
  in_progress: { label: 'В работе', tone: 'progress' },
  completed: { label: 'Выполнена', tone: 'success' },
  cancelled: { label: 'Отменена', tone: 'danger' },
};

export function statusMeta(status) {
  return STATUS_META[status] || { label: status, tone: 'neutral' };
}

const ROLE_LABELS = {
  client: 'Клиент',
  master: 'Мастер',
  manager: 'Менеджер',
  admin: 'Администратор',
};

export function roleLabel(role) {
  return ROLE_LABELS[role] || role;
}
