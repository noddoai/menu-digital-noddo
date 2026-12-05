import { validateDishPayload } from '../../../../app/shared/utils/validators.js';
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
  const body = req.body || {};
  const validation = validateDishPayload(body, { requireShortDescription: false });
  if (!validation.valid) {
    return res.status(400).json({ error: validation.error });
  }

  const sanitizedBody = { ...body, ...validation.data };
  const item = await createItemForTenant(req.user.tenantId, sanitizedBody);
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
