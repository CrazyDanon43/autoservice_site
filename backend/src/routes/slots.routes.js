import { Router } from 'express';
import { getFreeSlotsHandler } from '../controllers/slots.controller.js';

const router = Router();

router.get('/', getFreeSlotsHandler);

export default router;
