import pg from 'pg';
import fs from 'fs';
import path from 'path';
import { DATABASE_URL, ROOT_DIR } from './env.js';
import { MENU_ITEMS } from '../../../app/shared/menuData.js';

const { Pool } = pg;
let pool = null;

if (DATABASE_URL) {
  try {
    const connStr = DATABASE_URL.replace('?sslmode=require', '');
    const testPool = new Pool({
      connectionString: connStr,
      ssl: { rejectUnauthorized: false },
      connectionTimeoutMillis: 8000
    });
    testPool
      .query('SELECT 1')
      .then(() => {
        console.log('✅ Base de Datos PostgreSQL Cloud (Supabase) Conectada');
        pool = testPool;
      })
      .catch((err) => {
        console.log('💡 DB Cloud no disponible (usando Modo Local / Memoria):', err.message);
        pool = null;
      });
  } catch (e) {
    console.log('Fallback a base local de memoria:', e.message);
    pool = null;
  }
}

export function getPool() {
  return pool;
}

const LEADS_FILE_PATH = path.join(ROOT_DIR, 'db', 'leads.json');

export function loadLocalLeads() {
  try {
    if (fs.existsSync(LEADS_FILE_PATH)) {
      const raw = fs.readFileSync(LEADS_FILE_PATH, 'utf8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    console.error('Error leyendo db/leads.json:', err.message);
  }
  return [];
}

export function saveLocalLeads(leadsArray) {
  try {
    const dir = path.dirname(LEADS_FILE_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(LEADS_FILE_PATH, JSON.stringify(leadsArray, null, 2), 'utf8');
  } catch (err) {
    console.error('Error guardando db/leads.json:', err.message);
  }
}

export const memoryDb = {
  tenants: [
    { id: 'tenant-rest-01', name: 'Gourmet Bistro & Grill', slug: 'gourmet-bistro', accentColor: '#207567', currencySymbol: '$', theme: 'restaurant', themeMode: 'dark' },
    { id: 'tenant-cafe-02', name: 'Maison Cafe & Bakery', slug: 'maison-cafe', accentColor: '#7c4a27', currencySymbol: '$', theme: 'bakery_cafe', themeMode: 'light' },
    { id: 'tenant-passport-03', name: "Le Pass'Port Nice", slug: 'le-passport-nice', accentColor: '#80142B', currencySymbol: '€', theme: 'warm_wine', themeMode: 'light' }
  ],
  users: [
    { id: 'u-1', tenantId: 'tenant-rest-01', email: 'admin@gourmetbistro.com', role: 'owner' },
    { id: 'u-2', tenantId: 'tenant-cafe-02', email: 'admin@maisoncafe.com', role: 'owner' },
    { id: 'u-3', tenantId: 'tenant-passport-03', email: 'admin@lepassportnice.com', role: 'owner' },
    { id: 'u-staff-1', tenantId: 'tenant-rest-01', email: 'barra@gourmetbistro.com', role: 'staff', name: 'Lucas Mozo Barra' },
    { id: 'u-staff-2', tenantId: 'tenant-rest-01', email: 'encargada@gourmetbistro.com', role: 'manager', name: 'Sofía Encargada' }
  ],
  items: [...MENU_ITEMS],
  leads: loadLocalLeads()
};
