import { getPool, memoryDb } from '../../config/database.js';

export async function getItemsByTenant(tenantId) {
  const pool = getPool();

  if (pool) {
    try {
      const itemsRes = await pool.query('SELECT * FROM items WHERE tenant_id = $1 ORDER BY created_at DESC', [tenantId]);
      return itemsRes.rows;
    } catch (err) {
      console.error('Error DB GET admin items:', err);
    }
  }

  return memoryDb.items.filter((i) => i.tenantId === tenantId);
}

export async function createItemForTenant(tenantId, body) {
  const { name, price, shortDescription, categoryId, isAvailable, isChefSpecial, isFeatured, heroImage } = body;
  const pool = getPool();

  if (pool) {
    try {
      const insertRes = await pool.query(
        `INSERT INTO items (tenant_id, category_id, name, price, short_description, is_available, is_chef_special, is_featured, hero_image_url)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING *`,
        [
          tenantId,
          categoryId || 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380a42',
          name || 'Nuevo Plato',
          price || 0,
          shortDescription || '',
          isAvailable !== undefined ? isAvailable : true,
          isChefSpecial || false,
          isFeatured || false,
          heroImage || null
        ]
      );
      return insertRes.rows[0];
    } catch (err) {
      console.error('Error DB POST admin item:', err);
    }
  }

  const newItem = {
    ...body,
    id: body.id || `item-${Date.now()}`,
    tenantId
  };
  memoryDb.items.unshift(newItem);
  return newItem;
}

export async function toggleItemStock(id, tenantId) {
  const pool = getPool();

  if (pool) {
    try {
      const updateRes = await pool.query(
        'UPDATE items SET is_available = NOT is_available WHERE id = $1 AND tenant_id = $2 RETURNING id, is_available',
        [id, tenantId]
      );
      if (updateRes.rows.length > 0) {
        return { id: updateRes.rows[0].id, isAvailable: updateRes.rows[0].is_available };
      }
    } catch (err) {
      console.error('Error DB Toggle Stock:', err);
    }
  }

  const item = memoryDb.items.find((i) => i.id === id);
  if (item) {
    item.isAvailable = !item.isAvailable;
    return { id, isAvailable: item.isAvailable };
  }
  return null;
}

export async function toggleItemFeatured(id, tenantId) {
  const pool = getPool();

  if (pool) {
    try {
      const updateRes = await pool.query(
        'UPDATE items SET is_featured = NOT is_featured WHERE id = $1 AND tenant_id = $2 RETURNING id, is_featured',
        [id, tenantId]
      );
      if (updateRes.rows.length > 0) {
        return { id: updateRes.rows[0].id, isFeatured: updateRes.rows[0].is_featured };
      }
    } catch (err) {
      console.error('Error DB Toggle Featured:', err);
    }
  }

  const item = memoryDb.items.find((i) => i.id === id);
  if (item) {
    item.isFeatured = !item.isFeatured;
    return { id, isFeatured: item.isFeatured };
  }
  return null;
}

export async function deleteItemById(id, tenantId) {
  const pool = getPool();

  if (pool) {
    try {
      await pool.query('DELETE FROM items WHERE id = $1 AND tenant_id = $2', [id, tenantId]);
      return { message: 'Plato eliminado correctamente', id };
    } catch (err) {
      console.error('Error DB DELETE item:', err);
    }
  }

  memoryDb.items = memoryDb.items.filter((i) => i.id !== id);
  return { message: 'Plato eliminado correctamente', id };
}
