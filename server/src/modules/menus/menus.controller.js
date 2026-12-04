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
  const result = await updateTenantTheme(req.body || {});
  return res.json(result);
}
