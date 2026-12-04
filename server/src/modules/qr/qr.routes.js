import { Router } from 'express';
import { authenticateToken } from '../../middlewares/auth.middleware.js';
import { getQrCode } from './qr.controller.js';

const router = Router();

router.get('/admin/qr-code', authenticateToken, getQrCode);

export default router;
