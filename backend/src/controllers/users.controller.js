import bcrypt from 'bcryptjs';
import { pool } from '../db/pool.js';
import { HttpError } from '../utils/httpError.js';

function mapUser(row) {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    isActive: row.is_active,
  };
}

export async function listStaff(req, res, next) {
  try {
    const { rows } = await pool.query(
      "SELECT id, full_name, email, phone, role, is_active FROM users WHERE role IN ('master', 'manager', 'admin') ORDER BY created_at"
    );
    res.json(rows.map(mapUser));
  } catch (err) {
    next(err);
  }
}

export async function createStaff(req, res, next) {
  try {
    const { fullName, email, phone, password, role } = req.body || {};
    if (!fullName || !fullName.trim()) throw new HttpError(400, 'Укажите ФИО');
    if (!email || !email.includes('@')) throw new HttpError(400, 'Некорректный email');
    if (!password || password.length < 6) throw new HttpError(400, 'Пароль должен содержать минимум 6 символов');
    if (!['master', 'manager', 'admin'].includes(role)) throw new HttpError(400, 'Роль должна быть master, manager или admin');

    const normalizedEmail = email.toLowerCase();
    const exists = await pool.query('SELECT id FROM users WHERE email = $1', [normalizedEmail]);
    if (exists.rows.length > 0) throw new HttpError(409, 'Пользователь с таким email уже существует');

    const hash = bcrypt.hashSync(password, 10);
    const { rows } = await pool.query(
      'INSERT INTO users (full_name, email, phone, password_hash, role) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [fullName.trim(), normalizedEmail, phone || null, hash, role]
    );
    res.status(201).json(mapUser(rows[0]));
  } catch (err) {
    next(err);
  }
}

export async function updateStaff(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
    if (rows.length === 0) throw new HttpError(404, 'Сотрудник не найден');
    const existing = rows[0];

    const { fullName, email, phone, role, password } = req.body || {};
    const nextFullName = fullName && fullName.trim() ? fullName.trim() : existing.full_name;
    const nextEmail = email ? email.toLowerCase() : existing.email;
    const nextPhone = phone !== undefined ? phone : existing.phone;
    const nextRole = role && ['master', 'manager', 'admin'].includes(role) ? role : existing.role;
    const nextHash = password && password.length >= 6 ? bcrypt.hashSync(password, 10) : existing.password_hash;

    if (nextEmail !== existing.email) {
      const dup = await pool.query('SELECT id FROM users WHERE email = $1 AND id <> $2', [nextEmail, id]);
      if (dup.rows.length > 0) throw new HttpError(409, 'Пользователь с таким email уже существует');
    }

    const { rows: updated } = await pool.query(
      'UPDATE users SET full_name = $1, email = $2, phone = $3, role = $4, password_hash = $5 WHERE id = $6 RETURNING *',
      [nextFullName, nextEmail, nextPhone, nextRole, nextHash, id]
    );
    res.json(mapUser(updated[0]));
  } catch (err) {
    next(err);
  }
}

export async function toggleStaff(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (id === req.user.id) throw new HttpError(400, 'Нельзя заблокировать самого себя');

    const { rows } = await pool.query('UPDATE users SET is_active = NOT is_active WHERE id = $1 RETURNING *', [id]);
    if (rows.length === 0) throw new HttpError(404, 'Сотрудник не найден');
    res.json(mapUser(rows[0]));
  } catch (err) {
    next(err);
  }
}
