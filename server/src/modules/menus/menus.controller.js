import {
  INPUT_LIMITS,
  validateHexColor,
  validateTextLength
} from '../../../../app/shared/utils/validators.js';
import { getPublicMenuBySlug, updateTenantTheme } from './menus.service.js';

export async function getPublicMenu(req, res) {
  const { slug } = req.params;
  const result = await getPublicMenuBySlug(slug);

  if (result.notFound) {
    return res.status(404).json({ error: 'Local no encontrado' });
  }

  res.setHeader('Cache-Control', 'no-store');
  return res.json(result);
}

export async function patchTheme(req, res) {
  const body = req.body || {};

  if (body.name !== undefined) {
    const check = validateTextLength(body.name, 'El nombre del comercio', {
      min: 1,
      max: INPUT_LIMITS.NAME_MAX_LEN,
      required: true
    });
    if (!check.valid) return res.status(400).json({ error: check.error });
    body.name = check.value;
  }

  if (body.tagline !== undefined) {
    const check = validateTextLength(body.tagline, 'El slogan', { max: INPUT_LIMITS.TAGLINE_MAX_LEN });
    if (!check.valid) return res.status(400).json({ error: check.error });
    body.tagline = check.value;
  }

  if (body.currencySymbol !== undefined) {
    const check = validateTextLength(body.currencySymbol, 'El símbolo de moneda', {
      min: 1,
      max: INPUT_LIMITS.CURRENCY_SYMBOL_MAX_LEN,
      required: true
    });
    if (!check.valid) return res.status(400).json({ error: check.error });
    body.currencySymbol = check.value;
  }

  if (body.accentColor !== undefined) {
    const check = validateHexColor(body.accentColor);
    if (!check.valid) return res.status(400).json({ error: check.error });
    body.accentColor = check.value;
  }

  const result = await updateTenantTheme(body);
  return res.json(result);
}
