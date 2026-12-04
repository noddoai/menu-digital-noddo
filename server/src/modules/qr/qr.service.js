import { getPool, memoryDb } from '../../config/database.js';

export async function generateQrPayload(tenantId, host = 'localhost:3000') {
  let tenantSlug = 'gourmet-bistro';
  const pool = getPool();

  if (pool) {
    try {
      const tRes = await pool.query('SELECT slug FROM tenants WHERE id = $1', [tenantId]);
      if (tRes.rows.length > 0) tenantSlug = tRes.rows[0].slug;
    } catch (err) {
      console.error('Error DB QR Code:', err);
    }
  } else {
    const tenant = memoryDb.tenants.find((t) => t.id === tenantId) || memoryDb.tenants[0];
    if (tenant) tenantSlug = tenant.slug;
  }

  const targetUrl = `http://${host}/index.html?tenant=${tenantSlug}`;

  return {
    tenantId,
    targetUrl,
    downloadUrls: {
      svg: `https://api.qrserver.com/v1/create-qr-code/?size=1024x1024&data=${encodeURIComponent(targetUrl)}&format=svg`,
      png: `https://api.qrserver.com/v1/create-qr-code/?size=1024x1024&data=${encodeURIComponent(targetUrl)}&format=png`
    }
  };
}
