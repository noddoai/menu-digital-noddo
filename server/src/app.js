import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'path';
import { APP_DIR, CORS_ORIGIN } from './config/env.js';
import healthRoutes from './modules/health/health.routes.js';
import authRoutes from './modules/auth/auth.routes.js';
import menusRoutes from './modules/menus/menus.routes.js';
import itemsRoutes from './modules/items/items.routes.js';
import qrRoutes from './modules/qr/qr.routes.js';
import leadsRoutes from './modules/leads/leads.routes.js';

const app = express();

const corsOrigin = CORS_ORIGIN ? CORS_ORIGIN.split(',').map((o) => o.trim()) : true;
app.use(cors({ origin: corsOrigin, credentials: true }));
app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));

// Servir archivos estáticos del frontend desacoplados por dominio sin caché durante desarrollo
const noCacheStaticOptions = {
  etag: false,
  maxAge: 0,
  setHeaders: (res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
  }
};

app.use('/shared', express.static(path.join(APP_DIR, 'shared'), noCacheStaticOptions));
app.use('/assets', express.static(path.join(APP_DIR, 'assets'), noCacheStaticOptions));
app.use('/admin', express.static(path.join(APP_DIR, 'admin'), noCacheStaticOptions));
app.get('/admin.html', (req, res) => res.redirect(301, '/admin/'));
app.use('/', express.static(path.join(APP_DIR, 'menu'), noCacheStaticOptions));

// Rutas API REST v1 organizadas por feature
app.use('/api/v1', healthRoutes);
app.use('/api/v1', authRoutes);
app.use('/api/v1', menusRoutes);
app.use('/api/v1', itemsRoutes);
app.use('/api/v1', qrRoutes);
app.use('/api/v1', leadsRoutes);

export default app;
