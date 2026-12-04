import { generateQrPayload } from './qr.service.js';

export async function getQrCode(req, res) {
  const host = req.headers.host || 'localhost:3000';
  const payload = await generateQrPayload(req.user.tenantId, host);
  return res.json(payload);
}
