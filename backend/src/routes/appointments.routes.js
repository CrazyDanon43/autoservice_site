import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import {
  assignMaster,
  cancel,
  create,
  getById,
  listAll,
  listMaster,
  listMine,
  updateStatus,
} from '../controllers/appointments.controller.js';

const router = Router();

router.use(authenticate);

router.post('/', create);
router.get('/mine', listMine);
router.get('/master', listMaster);
router.get('/', authorize('admin'), listAll);
router.get('/:id', getById);
router.post('/:id/cancel', cancel);
router.patch('/:id/status', updateStatus);
router.patch('/:id/assign', authorize('admin'), assignMaster);

export default router;
