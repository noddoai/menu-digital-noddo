import { createPublicLead, listAllLeads } from './leads.service.js';

export async function postLead(req, res) {
  const { name, business, contact, email, type, offer } = req.body || {};

  if (!name || !business || !contact || !email) {
    return res.status(400).json({
      error: 'Por favor complete nombre, nombre del local, teléfono/WhatsApp y correo electrónico.'
    });
  }

  const cleanLead = await createPublicLead({ name, business, contact, email, type, offer });

  return res.status(201).json({
    success: true,
    message: 'Solicitud de demo de 1 mes 100% gratuita registrada exitosamente',
    lead: cleanLead
  });
}

export async function getLeads(req, res) {
  const leads = await listAllLeads();
  return res.json({ leads });
}
