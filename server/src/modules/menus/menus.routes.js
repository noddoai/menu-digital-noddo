import { Router } from 'express';
import { getPublicMenu, patchTheme } from './menus.controller.js';

const router = Router();

router.get('/public/menus/:slug', getPublicMenu);
router.patch('/admin/theme', patchTheme);

export default router;
