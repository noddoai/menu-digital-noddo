import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

export const PORT = process.env.PORT || 3000;
export const NODE_ENV = process.env.NODE_ENV || 'development';
export const IS_PROD = NODE_ENV === 'production';
export const JWT_SECRET = process.env.JWT_SECRET || 'aura_saas_super_secret_key_2026';
export const DATABASE_URL = process.env.DATABASE_URL || '';
export const CORS_ORIGIN = process.env.CORS_ORIGIN || '';

export const ACCESS_COOKIE_NAME = 'noddo_access_token';
export const ACCESS_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: IS_PROD,
  sameSite: 'lax',
  path: '/',
  maxAge: 8 * 60 * 60 * 1000
};
export const CLEAR_ACCESS_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: IS_PROD,
  sameSite: 'lax',
  path: '/'
};

export const ROOT_DIR = process.cwd().endsWith('server') ? path.join(process.cwd(), '..') : process.cwd();
export const APP_DIR = path.join(ROOT_DIR, 'app');
