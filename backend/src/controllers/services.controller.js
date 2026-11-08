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
