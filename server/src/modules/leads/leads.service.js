import { getPool, memoryDb, saveLocalLeads } from '../../config/database.js';

export async function createPublicLead({ name, business, contact, email, type, offer }) {
  const cleanLead = {
    id: `lead-${Date.now()}`,
    fullName: String(name).trim(),
    businessName: String(business).trim(),
    phoneWhatsapp: String(contact).trim(),
    email: String(email).trim(),
    businessType: String(type || 'Restaurante / Bistro').trim(),
    offerClaimed: String(offer || 'Demo de 1 mes 100% gratuita').trim(),
    status: 'new',
    createdAt: new Date().toISOString()
  };

  const pool = getPool();
  if (pool) {
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS b2b_leads (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          full_name VARCHAR(150) NOT NULL,
          business_name VARCHAR(150) NOT NULL,
          phone_whatsapp VARCHAR(80) NOT NULL,
          email VARCHAR(255) NOT NULL,
          business_type VARCHAR(100) DEFAULT 'Restaurante / Bistro',
          offer_claimed VARCHAR(100) DEFAULT 'Demo de 1 mes 100% gratuita',
          status VARCHAR(30) NOT NULL DEFAULT 'new',
          created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
      `);

      const dbRes = await pool.query(
        `INSERT INTO b2b_leads (full_name, business_name, phone_whatsapp, email, business_type, offer_claimed)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
        [
          cleanLead.fullName,
          cleanLead.businessName,
          cleanLead.phoneWhatsapp,
          cleanLead.email,
          cleanLead.businessType,
          cleanLead.offerClaimed
        ]
      );

      cleanLead.dbId = dbRes.rows[0]?.id;
    } catch (err) {
      console.error('Error guardando lead en PostgreSQL (usando respaldo en disco):', err.message);
    }
  }

  memoryDb.leads.unshift(cleanLead);
  saveLocalLeads(memoryDb.leads);
  return cleanLead;
}

export async function listAllLeads() {
  const pool = getPool();

  if (pool) {
    try {
      const dbRes = await pool.query('SELECT * FROM b2b_leads ORDER BY created_at DESC LIMIT 200');
      return dbRes.rows;
    } catch (err) {
      console.error('Error consultando leads en DB:', err.message);
    }
  }

  return memoryDb.leads;
}
