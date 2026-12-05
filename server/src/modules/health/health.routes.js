import { Router } from 'express';
import { getPool } from '../../config/database.js';

const router = Router();

router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), databaseConnected: !!getPool() });
});

export default router;
