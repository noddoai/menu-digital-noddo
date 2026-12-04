import { BUSINESS_PROFILES } from '../../../../app/shared/menuData.js';
import { getPool, memoryDb } from '../../config/database.js';

function getProfileDefinition(slug) {
  const profileKey = slug.includes('passport')
    ? 'le-passport-nice'
    : slug.includes('cafe')
      ? 'bakery_cafe'
      : 'restaurant';

  const profileDef =
    profileKey === 'le-passport-nice'
      ? BUSINESS_PROFILES.LE_PASSPORT_NICE
      : profileKey === 'bakery_cafe'
        ? BUSINESS_PROFILES.BAKERY_CAFE
        : BUSINESS_PROFILES.RESTAURANT;

  return { profileKey, profileDef };
}

export async function getPublicMenuBySlug(slug) {
  const { profileKey, profileDef } = getProfileDefinition(slug);
  const pool = getPool();

  if (pool) {
    try {
      const tenantRes = await pool.query('SELECT * FROM tenants WHERE slug = $1 AND is_active = TRUE', [slug]);
      if (tenantRes.rows.length === 0) {
        return { notFound: true };
      }

      const tenant = tenantRes.rows[0];
      const itemsRes = await pool.query(
        'SELECT * FROM items WHERE tenant_id = $1 AND is_available = TRUE ORDER BY display_order ASC',
        [tenant.id]
      );
      const promoRes = await pool.query(
        'SELECT * FROM promotions WHERE tenant_id = $1 AND is_active = TRUE ORDER BY id ASC',
        [tenant.id]
      );

      return {
        tenant: {
          id: tenant.id,
          name: tenant.name,
          slug: tenant.slug,
          tagline: tenant.tagline || profileDef.tagline,
          heroBadge: tenant.hero_badge || profileDef.heroBadge,
          currencySymbol: tenant.currency_symbol || profileDef.currencySymbol,
          accentColor: tenant.accent_color || profileDef.accentColor,
          logoUrl: tenant.logo_url || '',
          theme: profileDef.theme || (profileKey === 'restaurant' ? 'restaurant' : profileKey === 'bakery_cafe' ? 'bakery_cafe' : 'warm_wine'),
          themeMode: profileDef.themeMode || (profileKey === 'restaurant' ? 'dark' : 'light'),
          categories: profileDef.categories || []
        },
        items: itemsRes.rows,
        promoBanners: promoRes.rows.length > 0 ? promoRes.rows : profileDef.promoBanners || [],
        promotion: promoRes.rows[0] || (profileDef.promoBanners && profileDef.promoBanners[0]) || null
      };
    } catch (err) {
      console.error('Error cargando menú público DB:', err);
    }
  }

  const tenant = memoryDb.tenants.find((t) => t.slug === slug || t.slug.includes(slug)) || memoryDb.tenants[0];
  const items = memoryDb.items.filter((i) => i.tenantId === tenant.id || i.businessProfile === profileKey);

  return {
    tenant: {
      ...tenant,
      tagline: tenant.tagline || profileDef.tagline,
      heroBadge: tenant.hero_badge || profileDef.heroBadge,
      theme: tenant.theme || profileDef.theme || (profileKey === 'restaurant' ? 'restaurant' : profileKey === 'bakery_cafe' ? 'bakery_cafe' : 'warm_wine'),
      themeMode: tenant.themeMode || profileDef.themeMode || (profileKey === 'restaurant' ? 'dark' : 'light'),
      categories: profileDef.categories || []
    },
    items,
    promoBanners: profileDef.promoBanners || [],
    promotion: (profileDef.promoBanners && profileDef.promoBanners[0]) || null
  };
}

export async function updateTenantTheme({ profileId, name, tagline, logoUrl, accentColor, currencySymbol }) {
  const slug = profileId === 'bakery_cafe' ? 'maison-cafe' : 'gourmet-bistro';

  const memTenant = memoryDb.tenants.find((t) => t.slug === slug);
  if (memTenant) {
    if (name !== undefined) memTenant.name = name;
    if (tagline !== undefined) memTenant.tagline = tagline;
    if (logoUrl !== undefined) memTenant.logoUrl = logoUrl;
    if (accentColor !== undefined) memTenant.accentColor = accentColor;
    if (currencySymbol !== undefined) memTenant.currencySymbol = currencySymbol;
  }

  const pool = getPool();
  if (pool) {
    try {
      await pool.query(
        `UPDATE tenants
         SET name = COALESCE($1, name),
             tagline = COALESCE($2, tagline),
             logo_url = COALESCE($3, logo_url),
             accent_color = COALESCE($4, accent_color),
             currency_symbol = COALESCE($5, currency_symbol),
             updated_at = CURRENT_TIMESTAMP
         WHERE slug = $6`,
        [
          name !== undefined ? name : null,
          tagline !== undefined ? tagline : null,
          logoUrl !== undefined ? logoUrl : null,
          accentColor !== undefined ? accentColor : null,
          currencySymbol !== undefined ? currencySymbol : null,
          slug
        ]
      );
    } catch (err) {
      console.error('Error DB PATCH theme:', err);
    }
  }

  return { success: true, slug };
}
