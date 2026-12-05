import {
  INPUT_LIMITS,
  validateEmail,
  validateTextLength
} from '../../../../app/shared/utils/validators.js';
import { createPublicLead, listAllLeads } from './leads.service.js';

export async function postLead(req, res) {
  const { name, business, contact, email, type, offer } = req.body || {};

  if (!name || !business || !contact || !email) {
    return res.status(400).json({
      error: 'Por favor complete nombre, nombre del local, teléfono/WhatsApp y correo electrónico.'
    });
  }

  const checks = [
    validateTextLength(name, 'El nombre', { min: 1, max: INPUT_LIMITS.NAME_MAX_LEN, required: true }),
    validateTextLength(business, 'El nombre del local', { min: 1, max: INPUT_LIMITS.LEAD_BUSINESS_MAX_LEN, required: true }),
    validateTextLength(contact, 'El teléfono/WhatsApp', { min: 1, max: INPUT_LIMITS.LEAD_CONTACT_MAX_LEN, required: true }),
    validateEmail(email, { required: true }),
    validateTextLength(type, 'El tipo de negocio', { max: INPUT_LIMITS.LEAD_TYPE_MAX_LEN }),
    validateTextLength(offer, 'La oferta', { max: INPUT_LIMITS.LEAD_OFFER_MAX_LEN })
  ];

  const failed = checks.find((c) => !c.valid);
  if (failed) {
    return res.status(400).json({ error: failed.error });
  }

  const cleanLead = await createPublicLead({
    name: checks[0].value,
    business: checks[1].value,
    contact: checks[2].value,
    email: checks[3].value,
    type: checks[4].value || undefined,
    offer: checks[5].value || undefined
  });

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
