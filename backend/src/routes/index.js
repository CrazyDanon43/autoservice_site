import { Router } from 'express';
import authRoutes from './auth.routes.js';
import servicesRoutes from './services.routes.js';
import slotsRoutes from './slots.routes.js';
import appointmentsRoutes from './appointments.routes.js';
import usersRoutes from './users.routes.js';
import telegramRoutes from './telegram.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/services', servicesRoutes);
router.use('/slots', slotsRoutes);
router.use('/appointments', appointmentsRoutes);
router.use('/users', usersRoutes);
router.use('/telegram', telegramRoutes);

export default router;
