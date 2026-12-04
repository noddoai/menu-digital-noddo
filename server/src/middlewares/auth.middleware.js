import jwt from 'jsonwebtoken';
import { ACCESS_COOKIE_NAME, JWT_SECRET } from '../config/env.js';

export function authenticateToken(req, res, next) {
  const cookieToken = req.cookies?.[ACCESS_COOKIE_NAME];
  const authHeader = req.headers['authorization'];
  const bearerToken = authHeader && authHeader.split(' ')[1];
  const token = cookieToken || bearerToken;

  if (!token) {
    return res.status(401).json({ error: 'Acceso no autorizado: Token ausente' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Token inválido o expirado' });
    req.user = user;
    next();
  });
}
