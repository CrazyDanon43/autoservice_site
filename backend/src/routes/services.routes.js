import { Router } from 'express';
import { getById, list, listCategories } from '../controllers/services.controller.js';

const router = Router();

router.get('/categories', listCategories);
router.get('/', list);
router.get('/:id', getById);

export default router;
