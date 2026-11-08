import { pool } from '../db/pool.js';
import { HttpError } from '../utils/httpError.js';

export async function list(req, res, next) {
  try {
    const category = req.query.category;
    let sql = 'SELECT * FROM services WHERE is_active = TRUE';
    const params = [];
    if (category) {
      params.push(category);
      sql += ' AND category = $' + params.length;
    }
    sql += ' ORDER BY category, name';
    const { rows } = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

export async function listCategories(req, res, next) {
  try {
    const { rows } = await pool.query('SELECT DISTINCT category FROM services WHERE is_active = TRUE ORDER BY category');
    res.json(rows.map((r) => r.category));
  } catch (err) {
    next(err);
  }
}

export async function getById(req, res, next) {
  try {
    const { rows } = await pool.query('SELECT * FROM services WHERE id = $1 AND is_active = TRUE', [req.params.id]);
    if (rows.length === 0) throw new HttpError(404, 'Услуга не найдена');
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}

export async function listAllAdmin(req, res, next) {
  try {
    const { rows } = await pool.query('SELECT * FROM services ORDER BY category, name');
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

export async function create(req, res, next) {
  try {
    const { name, category, description, price_rub, duration_minutes } = req.body || {};
    if (!name || !name.trim()) throw new HttpError(400, 'Укажите название');
    if (!category || !category.trim()) throw new HttpError(400, 'Укажите категорию');
    if (!description || !description.trim()) throw new HttpError(400, 'Укажите описание');
    if (!Number.isInteger(price_rub) || price_rub < 0) throw new HttpError(400, 'Некорректная цена');
    if (!Number.isInteger(duration_minutes) || duration_minutes < 30) throw new HttpError(400, 'Некорректная длительность');

    const { rows } = await pool.query(
      'INSERT INTO services (name, category, description, price_rub, duration_minutes) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [name.trim(), category.trim(), description.trim(), price_rub, duration_minutes]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
}

export async function update(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { rows } = await pool.query('SELECT * FROM services WHERE id = $1', [id]);
    if (rows.length === 0) throw new HttpError(404, 'Услуга не найдена');
    const existing = rows[0];

    const { name, category, description, price_rub, duration_minutes } = req.body || {};
    const next = {
      name: name !== undefined && name.trim() ? name.trim() : existing.name,
      category: category !== undefined && category.trim() ? category.trim() : existing.category,
      description: description !== undefined && description.trim() ? description.trim() : existing.description,
      price_rub: Number.isInteger(price_rub) && price_rub >= 0 ? price_rub : existing.price_rub,
      duration_minutes: Number.isInteger(duration_minutes) && duration_minutes >= 30 ? duration_minutes : existing.duration_minutes,
    };

    const { rows: updated } = await pool.query(
      'UPDATE services SET name = $1, category = $2, description = $3, price_rub = $4, duration_minutes = $5 WHERE id = $6 RETURNING *',
      [next.name, next.category, next.description, next.price_rub, next.duration_minutes, id]
    );
    res.json(updated[0]);
  } catch (err) {
    next(err);
  }
}

export async function toggle(req, res, next) {
  try {
    const { rows } = await pool.query('UPDATE services SET is_active = NOT is_active WHERE id = $1 RETURNING *', [req.params.id]);
    if (rows.length === 0) throw new HttpError(404, 'Услуга не найдена');
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}
