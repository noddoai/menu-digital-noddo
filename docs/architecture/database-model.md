# Modelo de Base de Datos Relacional (`database-model.md`)

Diseño técnico (**el Cómo**) de la persistencia en PostgreSQL + Prisma ORM para Noddo.  
> 100% relacional (sin columnas `JSONB`) y con `ENUM` nativos de PostgreSQL en MAYÚSCULAS para roles y estados fijos.  
> Ver requisitos funcionales y fases en [database-rbac-and-prisma-migration.md](../specs/database-rbac-and-prisma-migration.md).

---

## 1. Tipos `ENUM` (PostgreSQL / Prisma)

```prisma
enum GlobalRole {
  SUPERADMIN
  USER
}

enum OrganizationRole {
  OWNER
  ADMIN
}

enum RestaurantRole {
  MANAGER
  CASHIER
  STAFF
}

enum PlanTier {
  FREE
  PRO
  ENTERPRISE
}

enum ThemeMode {
  DARK
  LIGHT
}

enum MenuLayout {
  VISUAL_CARDS
  COMPACT_LIST
}

enum LeadStatus {
  NEW
  CONTACTED
  TRIAL_ACTIVE
  CONVERTED
  ARCHIVED
}

enum TranslationSource {
  AI
  MANUAL
}
```

---

## 2. Tablas por Dominio (24 modelos)

### A. Organización y Sucursales
1. **`organizations`**: `id` (UUID PK), `name`, `plan_tier` (`PlanTier`), `is_active`, `created_at`, `updated_at`.
2. **`restaurants`** *(reemplaza a `tenants`)*: `id`, `organization_id` (FK), `name`, `slug` (UNIQUE), `currency_symbol`, `currency_code`, `default_locale`, `is_active`, `created_at`, `updated_at`.
3. **`restaurant_settings`** *(1:1 con `restaurants`)*: `id`, `restaurant_id` (FK UNIQUE), `tagline`, `hero_badge`, `logo_url`, `accent_color`, `theme_mode` (`ThemeMode`), `font_family`, `menu_layout` (`MenuLayout`), `show_prep_time`, `is_menu_active`, `updated_at`.
4. **`restaurant_locales`**: `id`, `restaurant_id` (FK), `locale`, `is_default`, `UNIQUE(restaurant_id, locale)`.

### B. Identidad, Membresías y Sesiones
4. **`users`**: `id`, `email` (UNIQUE nullable), `username` (UNIQUE nullable), `password_hash` (`bcryptjs`), `full_name`, `global_role` (`GlobalRole`), `is_active`, `last_login_at`, `created_at`, `updated_at`.
5. **`organization_members`**: `id`, `user_id` (FK), `organization_id` (FK), `role` (`OrganizationRole`), `created_at`, `UNIQUE(user_id, organization_id)`.
6. **`restaurant_members`** *(reemplaza a `user_tenants`)*: `id`, `user_id` (FK), `restaurant_id` (FK), `role` (`RestaurantRole`), `created_at`, `UNIQUE(user_id, restaurant_id)`.
7. **`refresh_tokens`** *(Fase 5)*: `id`, `user_id` (FK), `token_hash` (UNIQUE), `expires_at`, `revoked_at`, `created_at`.

### C. Carta, Variaciones y Combos
8. **`menus`**: `id`, `restaurant_id` (FK), `name`, `slug`, `description`, `display_order`, `is_active`, `UNIQUE(restaurant_id, slug)`.
9. **`categories`**: `id`, `restaurant_id` (FK), `menu_id` (FK), `name`, `slug`, `icon`, `display_order`, `is_active`, `UNIQUE(menu_id, slug)`.
10. **`items`**: `id`, `restaurant_id` (FK), `category_id` (FK), `name`, `price`, `formatted_price_override`, `short_description`, `full_story`, `is_available`, `is_chef_special`, `is_featured`, `is_combo`, `has_variations`, `prep_time`, `rating`, `hero_image_url`, `video_loop_url`, `model_3d_url`, `pairing_name`, `pairing_price`, `pairing_reason`, `display_order`, `created_at`, `updated_at`.
11. **`item_variations`**: `id`, `restaurant_id` (FK), `item_id` (FK), `name`, `description`, `price`, `is_available`, `display_order`.
12. **`combo_items`**: `id`, `restaurant_id` (FK), `combo_item_id` (FK `items`), `component_item_id` (FK `items`), `quantity`, `UNIQUE(combo_item_id, component_item_id)`.

### D. Ingredientes, Alérgenos y Etiquetas Dietéticas (Tablas Pares)
13. **`allergens`**: `id`, `code` (UNIQUE: `gluten`, `dairy`, `nuts`, `peanuts`, `shellfish`, `fish`, `eggs`, `soy`), `name`, `icon`.
14. **`dietary_tags`**: `id`, `code` (UNIQUE: `vegan`, `vegetarian`, `gluten_free`, `dairy_free`, `nut_free`), `name`, `icon`.
15. **`ingredients`**: `id`, `restaurant_id` (FK), `name`, `icon`, `description`, `allergen_warning`, `ai_analyzed` (`Boolean`), `created_at`, `updated_at`.
16. **`ingredient_allergens`**: `id`, `ingredient_id` (FK), `allergen_id` (FK), `UNIQUE(ingredient_id, allergen_id)`.
17. **`ingredient_dietary_tags`**: `id`, `ingredient_id` (FK), `dietary_tag_id` (FK), `UNIQUE(ingredient_id, dietary_tag_id)`.
18. **`item_ingredients`**: `id`, `restaurant_id` (FK), `item_id` (FK), `ingredient_id` (FK), `is_removable`, `is_extra`, `extra_cost`, `display_order`, `UNIQUE(item_id, ingredient_id)`.

### E. Traducciones, Marketing, QR y Leads
19. **`category_translations`**: `id`, `category_id` (FK), `locale`, `name` (`VARCHAR(120)`), `source` (`TranslationSource`, default `AI`), `updated_at`, `UNIQUE(category_id, locale)`.
20. **`item_translations`**: `id`, `item_id` (FK), `locale`, `name` (`VARCHAR(120)`), `short_description` (`VARCHAR(300)`), `full_story` (`TEXT`, máx. 2000 chars en app), `source` (`TranslationSource`, default `AI`), `updated_at`, `UNIQUE(item_id, locale)`.
21. **`promotions`**: `id`, `restaurant_id` (FK), `title`, `subtitle`, `badge`, `show_text_overlay`, `image_url`, `button_text`, `target_item_id` (FK nullable), `is_active`, `start_date`, `end_date`, `display_order`.
22. **`qr_codes`**: `id`, `restaurant_id` (FK UNIQUE), `target_url`, `fg_color`, `bg_color`, `logo_embed_url`, `size_px`, `download_count`.
23. **`b2b_leads`**: `id`, `full_name`, `business_name`, `phone_whatsapp`, `email`, `business_type`, `offer_claimed`, `status` (`LeadStatus`), `created_at`.
