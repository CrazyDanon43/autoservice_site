import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { createLinkCode, status } from '../controllers/telegram.controller.js';

const router = Router();

router.use(authenticate);
router.post('/link-code', createLinkCode);
router.get('/status', status);

export default router;
