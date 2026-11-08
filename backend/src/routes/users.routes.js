import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import { createStaff, listStaff, toggleStaff, updateStaff } from '../controllers/users.controller.js';

const router = Router();

router.use(authenticate, authorize('admin'));

router.get('/staff', listStaff);
router.post('/staff', createStaff);
router.patch('/staff/:id', updateStaff);
router.patch('/staff/:id/toggle', toggleStaff);

export default router;
