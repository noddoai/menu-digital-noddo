import { Router } from 'express';
import { authenticateToken } from '../../middlewares/auth.middleware.js';
import { login, logout, me } from './auth.controller.js';

const router = Router();

router.post('/auth/login', login);
router.post('/auth/logout', logout);
router.get('/auth/me', authenticateToken, me);

export default router;
