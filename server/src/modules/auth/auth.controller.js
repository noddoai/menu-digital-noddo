import {
  ACCESS_COOKIE_NAME,
  ACCESS_COOKIE_OPTIONS,
  CLEAR_ACCESS_COOKIE_OPTIONS
} from '../../config/env.js';
import { loginUser } from './auth.service.js';

export async function login(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email y contraseña requeridos' });
  }

  const result = await loginUser(email, password);
  if (!result) {
    return res.status(401).json({ error: 'Credenciales inválidas' });
  }

  res.cookie(ACCESS_COOKIE_NAME, result.token, ACCESS_COOKIE_OPTIONS);
  return res.json({ success: true, user: result.user });
}

export function logout(req, res) {
  res.clearCookie(ACCESS_COOKIE_NAME, CLEAR_ACCESS_COOKIE_OPTIONS);
  return res.json({ success: true });
}

export function me(req, res) {
  res.json({ user: req.user });
}
