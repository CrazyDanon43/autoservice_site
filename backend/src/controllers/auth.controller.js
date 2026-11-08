import bcrypt from 'bcryptjs';
import { pool } from '../db/pool.js';
import { signToken, publicUser } from '../services/token.service.js';
import { HttpError } from '../utils/httpError.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function register(req, res, next) {
  try {
    const { fullName, email, phone, password } = req.body || {};
    if (!fullName || !fullName.trim()) throw new HttpError(400, 'Укажите ФИО');
    if (!email || !EMAIL_RE.test(email)) throw new HttpError(400, 'Некорректный email');
    if (!password || password.length < 6) throw new HttpError(400, 'Пароль должен содержать минимум 6 символов');

    const normalizedEmail = email.toLowerCase();
    const exists = await pool.query('SELECT id FROM users WHERE email = $1', [normalizedEmail]);
    if (exists.rows.length > 0) throw new HttpError(409, 'Пользователь с таким email уже существует');

    const hash = bcrypt.hashSync(password, 10);
    const { rows } = await pool.query(
      'INSERT INTO users (full_name, email, phone, password_hash, role) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [fullName.trim(), normalizedEmail, phone || null, hash, 'client']
    );
    const user = rows[0];
    res.status(201).json({ token: signToken(user), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) throw new HttpError(400, 'Укажите email и пароль');

    const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [email.toLowerCase()]);
    const user = rows[0];
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      throw new HttpError(401, 'Неверный email или пароль');
    }
    if (!user.is_active) throw new HttpError(403, 'Аккаунт заблокирован');

    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
}
