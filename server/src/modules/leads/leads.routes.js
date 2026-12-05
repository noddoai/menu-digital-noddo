import { Router } from 'express';
import { authenticateToken } from '../../middlewares/auth.middleware.js';
import { getLeads, postLead } from './leads.controller.js';

const router = Router();

router.post('/public/leads', postLead);
router.get('/admin/leads', authenticateToken, getLeads);

export default router;
