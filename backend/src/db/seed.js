import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'node:url';
import { pool } from './pool.js';

const PASSWORD = 'password123';

const usersSeed = [
  { fullName: 'Администратор Системы', email: 'admin@autoservice.ru', phone: '+7 900 000-00-01', role: 'admin' },
  { fullName: 'Менеджер Сервиса', email: 'manager@autoservice.ru', phone: '+7 900 000-00-06', role: 'manager' },
  { fullName: 'Иван Петров', email: 'master@autoservice.ru', phone: '+7 900 000-00-02', role: 'master' },
  { fullName: 'Пётр Соколов', email: 'master2@autoservice.ru', phone: '+7 900 000-00-03', role: 'master' },
  { fullName: 'Алексей Смирнов', email: 'client@autoservice.ru', phone: '+7 900 000-00-04', role: 'client' },
  { fullName: 'Мария Ковалёва', email: 'client2@autoservice.ru', phone: '+7 900 000-00-05', role: 'client' },
];

const servicesSeed = [
  { name: 'Замена масла и масляного фильтра', category: 'Техобслуживание', description: 'Замена моторного масла и фильтра, проверка уровня и герметичности системы.', price_rub: 2500, duration_minutes: 60 },
  { name: 'Диагностика подвески', category: 'Диагностика', description: 'Проверка рычагов, стоек, втулок и шаровых опор на подъёмнике.', price_rub: 1500, duration_minutes: 60 },
  { name: 'Шиномонтаж (4 колеса)', category: 'Шиномонтаж', description: 'Снятие, монтаж и балансировка комплекта из четырёх колёс.', price_rub: 3000, duration_minutes: 60 },
  { name: 'Замена тормозных колодок', category: 'Тормозная система', description: 'Замена передних или задних колодок, проверка тормозных дисков.', price_rub: 3500, duration_minutes: 90 },
  { name: 'Компьютерная диагностика двигателя', category: 'Диагностика', description: 'Считывание ошибок ЭБУ, проверка датчиков и исполнительных механизмов.', price_rub: 2000, duration_minutes: 60 },
  { name: 'Замена свечей зажигания', category: 'Техобслуживание', description: 'Замена комплекта свечей, проверка катушек зажигания.', price_rub: 1800, duration_minutes: 60 },
  { name: 'Сход-развал', category: 'Подвеска', description: 'Регулировка углов установки колёс на стенде.', price_rub: 2200, duration_minutes: 90 },
  { name: 'Замена ремня ГРМ', category: 'Двигатель', description: 'Замена ремня и роликов газораспределительного механизма.', price_rub: 8000, duration_minutes: 120 },
  { name: 'Диагностика кондиционера', category: 'Кондиционер', description: 'Проверка давления фреона, герметичности и работы компрессора.', price_rub: 1200, duration_minutes: 60 },
  { name: 'Замена аккумулятора', category: 'Электрика', description: 'Демонтаж старого и установка нового аккумулятора.', price_rub: 500, duration_minutes: 30 },
];

function dateISO(daysFromNow) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + day;
}

function endTime(startTime, durationMinutes) {
  const parts = startTime.split(':').map(Number);
  const total = parts[0] * 60 + parts[1] + durationMinutes;
  const hh = String(Math.floor(total / 60)).padStart(2, '0');
  const mm = String(total % 60).padStart(2, '0');
  return hh + ':' + mm + ':00';
}

export async function ensureSeedIfEmpty() {
  const countRes = await pool.query('SELECT COUNT(*)::int AS c FROM users');
  if (countRes.rows[0].c > 0) return false;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const passwordHash = bcrypt.hashSync(PASSWORD, 10);

    const insertedUsers = [];
    for (const u of usersSeed) {
      const res = await client.query(
        'INSERT INTO users (full_name, email, phone, password_hash, role) VALUES ($1, $2, $3, $4, $5) RETURNING id',
        [u.fullName, u.email, u.phone, passwordHash, u.role]
      );
      insertedUsers.push({ ...u, id: res.rows[0].id });
    }

    const insertedServices = [];
    for (const s of servicesSeed) {
      const res = await client.query(
        'INSERT INTO services (name, category, description, price_rub, duration_minutes) VALUES ($1, $2, $3, $4, $5) RETURNING id',
        [s.name, s.category, s.description, s.price_rub, s.duration_minutes]
      );
      insertedServices.push({ ...s, id: res.rows[0].id });
    }

    const master1 = insertedUsers.find((u) => u.email === 'master@autoservice.ru');
    const master2 = insertedUsers.find((u) => u.email === 'master2@autoservice.ru');
    const client1 = insertedUsers.find((u) => u.email === 'client@autoservice.ru');
    const client2 = insertedUsers.find((u) => u.email === 'client2@autoservice.ru');

    const byName = (name) => insertedServices.find((s) => s.name === name);

    const appointments = [
      { client: client1, service: byName('Замена масла и масляного фильтра'), master: master1, date: dateISO(1), time: '10:00:00', status: 'confirmed', car: 'Toyota Camry 2020' },
      { client: client2, service: byName('Шиномонтаж (4 колеса)'), master: master2, date: dateISO(1), time: '13:00:00', status: 'pending', car: 'Kia Rio 2019' },
      { client: client1, service: byName('Компьютерная диагностика двигателя'), master: master1, date: dateISO(2), time: '12:00:00', status: 'in_progress', car: 'Toyota Camry 2020' },
      { client: client2, service: byName('Замена тормозных колодок'), master: master2, date: dateISO(3), time: '15:00:00', status: 'pending', car: 'Kia Rio 2019' },
      { client: client1, service: byName('Сход-развал'), master: master1, date: dateISO(-1), time: '11:00:00', status: 'completed', car: 'Toyota Camry 2020' },
      { client: client2, service: byName('Диагностика подвески'), master: master2, date: dateISO(-3), time: '10:00:00', status: 'cancelled', car: 'Kia Rio 2019' },
    ];

    for (const a of appointments) {
      await client.query(
        'INSERT INTO appointments (client_id, service_id, master_id, slot_date, start_time, end_time, status, car_model) VALUES ($1, $2, $3, $4::date, $5::time, $6::time, $7, $8)',
        [a.client.id, a.service.id, a.master.id, a.date, a.time, endTime(a.time, a.service.duration_minutes), a.status, a.car]
      );
    }

    await client.query('COMMIT');
    console.log('База данных заполнена тестовыми данными');
    return true;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  ensureSeedIfEmpty()
    .then((seeded) => {
      if (!seeded) console.log('Данные уже есть, заполнение пропущено');
      process.exit(0);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
