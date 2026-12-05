/**
 * Utilidades puras de validación y límites de negocio (compartidas entre Admin y Backend).
 * Sin dependencias de DOM ni de Node para funcionar en navegador y server ES Modules.
 */

export const INPUT_LIMITS = Object.freeze({
  PRICE_MIN: 0,
  PRICE_MAX: 99999999.99,
  BULK_PERCENT_MIN: -99,
  BULK_PERCENT_MAX: 1000,
  PREP_TIME_MAX_LEN: 30,
  PREP_TIME_MAX_MINUTES: 480,
  NAME_MAX_LEN: 120,
  VARIATION_NAME_MAX_LEN: 80,
  SHORT_DESC_MAX_LEN: 300,
  FULL_STORY_MAX_LEN: 2000,
  INGREDIENT_DESC_MAX_LEN: 300,
  ALLERGEN_MAX_LEN: 200,
  TAGLINE_MAX_LEN: 120,
  CURRENCY_SYMBOL_MAX_LEN: 5,
  BANNER_BADGE_MAX_LEN: 40,
  BANNER_TITLE_MAX_LEN: 100,
  BANNER_SUBTITLE_MAX_LEN: 140,
  EMAIL_MAX_LEN: 255,
  PASSWORD_MIN_LEN: 6,
  PASSWORD_MAX_LEN: 100,
  LEAD_BUSINESS_MAX_LEN: 150,
  LEAD_CONTACT_MAX_LEN: 80,
  LEAD_TYPE_MAX_LEN: 100,
  LEAD_OFFER_MAX_LEN: 100
});

const PREP_TIME_REGEX = /^(\d{1,3})(?:\s*-\s*(\d{1,3}))?(?:\s*(min|mins|minuto|minutos|m|h|hs|hora|horas))?$/i;
const HEX_COLOR_REGEX = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateTextLength(value, label, { min = 0, max = INPUT_LIMITS.NAME_MAX_LEN, required = false } = {}) {
  const clean = value === undefined || value === null ? '' : String(value).trim();
  if ((required || min > 0) && clean.length === 0) {
    return { valid: false, value: clean, error: `${label} es obligatorio.` };
  }
  if (clean.length < min) {
    return { valid: false, value: clean, error: `${label} debe tener al menos ${min} caracteres.` };
  }
  if (clean.length > max) {
    return { valid: false, value: clean, error: `${label} no puede superar los ${max} caracteres.` };
  }
  return { valid: true, value: clean, error: null };
}

export function validatePrice(rawValue, label = 'El precio') {
  if (rawValue === '' || rawValue === null || rawValue === undefined) {
    return { valid: false, value: 0, error: `${label} es obligatorio.` };
  }
  const num = typeof rawValue === 'number' ? rawValue : Number(String(rawValue).trim());
  if (!Number.isFinite(num)) {
    return { valid: false, value: 0, error: `${label} debe ser un número válido.` };
  }
  if (num < INPUT_LIMITS.PRICE_MIN) {
    return { valid: false, value: 0, error: `${label} no puede ser negativo.` };
  }
  if (num > INPUT_LIMITS.PRICE_MAX) {
    return {
      valid: false,
      value: 0,
      error: `${label} no puede superar ${INPUT_LIMITS.PRICE_MAX.toLocaleString('es-AR')}.`
    };
  }
  const rounded = Math.round(num * 100) / 100;
  return { valid: true, value: rounded, error: null };
}

export function validatePrepTime(rawValue) {
  const clean = rawValue === undefined || rawValue === null ? '' : String(rawValue).trim();
  if (!clean) {
    return { valid: true, value: '', error: null };
  }
  if (clean.length > INPUT_LIMITS.PREP_TIME_MAX_LEN) {
    return {
      valid: false,
      value: clean,
      error: `El tiempo de cocina no puede superar ${INPUT_LIMITS.PREP_TIME_MAX_LEN} caracteres.`
    };
  }
  if (clean.includes('-') && /^\s*-/.test(clean)) {
    return { valid: false, value: clean, error: 'El tiempo de cocina no puede ser negativo.' };
  }

  const match = clean.match(PREP_TIME_REGEX);
  if (!match) {
    return {
      valid: false,
      value: clean,
      error: 'Formato inválido en tiempo de cocina (ej: "15 min" o "15-20 min", sin valores negativos).'
    };
  }

  const first = Number(match[1]);
  const second = match[2] !== undefined ? Number(match[2]) : null;
  const unit = (match[3] || 'min').toLowerCase();
  const isHours = unit.startsWith('h');
  const maxAllowed = isHours ? 24 : INPUT_LIMITS.PREP_TIME_MAX_MINUTES;

  if (first < 0 || first > maxAllowed) {
    return { valid: false, value: clean, error: `El tiempo de cocina debe estar entre 0 y ${maxAllowed} ${isHours ? 'h' : 'min'}.` };
  }
  if (second !== null) {
    if (second < first) {
      return { valid: false, value: clean, error: 'En rangos de tiempo, el valor máximo debe ser mayor o igual al mínimo.' };
    }
    if (second > maxAllowed) {
      return { valid: false, value: clean, error: `El tiempo de cocina no puede superar ${maxAllowed} ${isHours ? 'h' : 'min'}.` };
    }
  }

  return { valid: true, value: clean, error: null };
}

export function validateBulkPercent(rawValue) {
  const num = typeof rawValue === 'number' ? rawValue : Number(String(rawValue ?? '').trim());
  if (!Number.isFinite(num) || num === 0) {
    return { valid: false, value: 0, error: 'Ingrese un porcentaje válido distinto de 0.' };
  }
  if (num < INPUT_LIMITS.BULK_PERCENT_MIN || num > INPUT_LIMITS.BULK_PERCENT_MAX) {
    return {
      valid: false,
      value: 0,
      error: `El porcentaje debe estar entre ${INPUT_LIMITS.BULK_PERCENT_MIN}% y +${INPUT_LIMITS.BULK_PERCENT_MAX}%.`
    };
  }
  return { valid: true, value: num, error: null };
}

export function validateEmail(rawValue, { required = true } = {}) {
  const clean = rawValue === undefined || rawValue === null ? '' : String(rawValue).trim();
  if (!clean) {
    return required
      ? { valid: false, value: '', error: 'El correo electrónico es obligatorio.' }
      : { valid: true, value: '', error: null };
  }
  if (clean.length > INPUT_LIMITS.EMAIL_MAX_LEN || !EMAIL_REGEX.test(clean)) {
    return { valid: false, value: clean, error: 'Ingrese un correo electrónico válido.' };
  }
  return { valid: true, value: clean, error: null };
}

export function validateHexColor(rawValue) {
  const clean = rawValue === undefined || rawValue === null ? '' : String(rawValue).trim();
  if (!HEX_COLOR_REGEX.test(clean)) {
    return { valid: false, value: clean, error: 'El color de acento debe ser un código hexadecimal válido (ej: #207567).' };
  }
  return { valid: true, value: clean, error: null };
}

export function validateDishPayload(payload = {}, { requireShortDescription = true } = {}) {
  const nameCheck = validateTextLength(payload.name, 'El nombre del plato', {
    min: 1,
    max: INPUT_LIMITS.NAME_MAX_LEN,
    required: true
  });
  if (!nameCheck.valid) return { valid: false, field: 'name', error: nameCheck.error };

  const hasVariations = Boolean(payload.hasVariations) && Array.isArray(payload.variations) && payload.variations.length > 0;
  let finalPrice = 0;

  if (!hasVariations) {
    const priceCheck = validatePrice(payload.price ?? 0, 'El precio del plato');
    if (!priceCheck.valid) return { valid: false, field: 'price', error: priceCheck.error };
    finalPrice = priceCheck.value;
  } else {
    const validatedVariations = [];
    for (let i = 0; i < payload.variations.length; i += 1) {
      const variation = payload.variations[i];
      const vName = validateTextLength(variation?.name, 'El nombre de la variación', {
        min: 1,
        max: INPUT_LIMITS.VARIATION_NAME_MAX_LEN,
        required: true
      });
      if (!vName.valid) return { valid: false, field: `variation-${i}-name`, error: vName.error };

      const vPrice = validatePrice(variation?.price, `El precio de "${vName.value}"`);
      if (!vPrice.valid) return { valid: false, field: `variation-${i}-price`, error: vPrice.error };

      validatedVariations.push({ name: vName.value, price: vPrice.value });
    }
    finalPrice = validatedVariations[0].price;
    payload.variations = validatedVariations;
  }

  const prepCheck = validatePrepTime(payload.prepTime);
  if (!prepCheck.valid) return { valid: false, field: 'prepTime', error: prepCheck.error };

  const shortDescCheck = validateTextLength(payload.shortDescription, 'La descripción breve', {
    min: requireShortDescription ? 1 : 0,
    max: INPUT_LIMITS.SHORT_DESC_MAX_LEN,
    required: requireShortDescription
  });
  if (!shortDescCheck.valid) return { valid: false, field: 'shortDescription', error: shortDescCheck.error };

  const fullStoryCheck = validateTextLength(payload.fullStory, 'La historia o notas del chef', {
    min: 0,
    max: INPUT_LIMITS.FULL_STORY_MAX_LEN
  });
  if (!fullStoryCheck.valid) return { valid: false, field: 'fullStory', error: fullStoryCheck.error };

  const ingredients = Array.isArray(payload.layersOrIngredients) ? payload.layersOrIngredients : [];
  const validatedIngredients = [];
  for (let i = 0; i < ingredients.length; i += 1) {
    const ing = ingredients[i];
    const ingName = validateTextLength(ing?.name, 'El nombre del ingrediente', {
      min: 1,
      max: INPUT_LIMITS.NAME_MAX_LEN,
      required: true
    });
    if (!ingName.valid) return { valid: false, field: `ingredient-${i}-name`, error: ingName.error };

    const ingDesc = validateTextLength(ing?.description, 'La descripción del ingrediente', {
      min: 0,
      max: INPUT_LIMITS.INGREDIENT_DESC_MAX_LEN
    });
    if (!ingDesc.valid) return { valid: false, field: `ingredient-${i}-desc`, error: ingDesc.error };

    const ingAllergen = validateTextLength(ing?.allergenWarning, 'La advertencia de alérgenos', {
      min: 0,
      max: INPUT_LIMITS.ALLERGEN_MAX_LEN
    });
    if (!ingAllergen.valid) return { valid: false, field: `ingredient-${i}-allergen`, error: ingAllergen.error };

    validatedIngredients.push({
      ...ing,
      name: ingName.value,
      description: ingDesc.value,
      allergenWarning: ingAllergen.value || null
    });
  }

  return {
    valid: true,
    field: null,
    error: null,
    data: {
      name: nameCheck.value,
      price: finalPrice,
      prepTime: prepCheck.value,
      shortDescription: shortDescCheck.value,
      fullStory: fullStoryCheck.value,
      variations: Array.isArray(payload.variations) ? payload.variations : [],
      layersOrIngredients: validatedIngredients
    }
  };
}
