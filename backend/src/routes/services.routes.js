import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import {
  create,
  getById,
  list,
  listAllAdmin,
  listCategories,
  toggle,
  update,
} from '../controllers/services.controller.js';

const router = Router();

router.get('/categories', listCategories);
router.get('/', list);

router.get('/admin/all', authenticate, authorize('admin'), listAllAdmin);
router.post('/', authenticate, authorize('admin'), create);
router.put('/:id', authenticate, authorize('admin'), update);
router.patch('/:id/toggle', authenticate, authorize('admin'), toggle);

router.get('/:id', getById);

export default router;
