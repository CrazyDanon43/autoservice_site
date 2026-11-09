import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import {
  addComment,
  answerApproval,
  assignMaster,
  cancel,
  create,
  getById,
  listAll,
  listComments,
  listMaster,
  listMine,
  setPrice,
  updateStatus,
} from '../controllers/appointments.controller.js';

const router = Router();

router.use(authenticate);

router.post('/', create);
router.get('/mine', listMine);
router.get('/master', listMaster);
router.get('/', authorize('admin', 'manager'), listAll);
router.get('/:id', getById);
router.get('/:id/comments', listComments);
router.post('/:id/comments', addComment);
router.patch('/:id/comments/:commentId/approval', answerApproval);
router.patch('/:id/price', authorize('admin', 'manager'), setPrice);
router.post('/:id/cancel', cancel);
router.patch('/:id/status', updateStatus);
router.patch('/:id/assign', authorize('admin'), assignMaster);

export default router;
