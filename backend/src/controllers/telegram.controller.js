import { generateLinkCode, isLinked } from '../services/telegram.service.js';

export async function createLinkCode(req, res, next) {
  try {
    const result = await generateLinkCode(req.user.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function status(req, res, next) {
  try {
    const linked = await isLinked(req.user.id);
    res.json({ linked });
  } catch (err) {
    next(err);
  }
}
