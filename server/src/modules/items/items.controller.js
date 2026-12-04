import {
  createItemForTenant,
  deleteItemById,
  getItemsByTenant,
  toggleItemFeatured,
  toggleItemStock
} from './items.service.js';

export async function listItems(req, res) {
  const items = await getItemsByTenant(req.user.tenantId);
  return res.json({ items });
}

export async function createItem(req, res) {
  const item = await createItemForTenant(req.user.tenantId, req.body);
  return res.status(201).json({ message: 'Plato guardado exitosamente', item });
}

export async function patchToggleStock(req, res) {
  const result = await toggleItemStock(req.params.id, req.user.tenantId);
  if (!result) return res.status(404).json({ error: 'Plato no encontrado' });
  return res.json(result);
}

export async function patchToggleFeatured(req, res) {
  const result = await toggleItemFeatured(req.params.id, req.user.tenantId);
  if (!result) return res.status(404).json({ error: 'Plato no encontrado' });
  return res.json(result);
}

export async function removeItem(req, res) {
  const result = await deleteItemById(req.params.id, req.user.tenantId);
  return res.json(result);
}
