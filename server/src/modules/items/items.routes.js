import { Router } from 'express';
import { authenticateToken } from '../../middlewares/auth.middleware.js';
import {
  createItem,
  listItems,
  patchToggleFeatured,
  patchToggleStock,
  removeItem
} from './items.controller.js';

const router = Router();

router.get('/admin/items', authenticateToken, listItems);
router.post('/admin/items', authenticateToken, createItem);
router.patch('/admin/items/:id/toggle-stock', authenticateToken, patchToggleStock);
router.patch('/admin/items/:id/toggle-featured', authenticateToken, patchToggleFeatured);
router.delete('/admin/items/:id', authenticateToken, removeItem);

export default router;
