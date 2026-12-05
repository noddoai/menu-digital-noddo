# Índice de Archivos y Responsabilidades (`file-index.md`)

Guía rápida para desarrolladores y agentes de IA sobre **qué contiene cada archivo del repositorio** y **dónde ir según la tarea**.  
> **Regla obligatoria (`AGENTS.md`):** cada vez que se cree, mueva, elimine o cambie el propósito de un archivo, actualizar este índice en el mismo cambio.

---

## 1. Backend (`server/`) y Base de Datos (`db/`)

| Archivo | Qué contiene / Responsabilidad |
| :--- | :--- |
| `server/server.js` | Punto de entrada: arranca `app.listen(PORT)` importando `src/app.js`. |
| `server/src/app.js` | Configura Express (`cors` con `credentials: true`, `cookie-parser`, `json`), estáticos de `app/` (`/shared`, `/assets`, `/admin`, `/`) y monta `/api/v1`. |
| `server/src/config/env.js` | Variables de entorno (`PORT`, `JWT_SECRET`, `DATABASE_URL`, `CORS_ORIGIN`), opciones de cookie `HttpOnly` (`noddo_access_token`) y rutas `ROOT_DIR` / `APP_DIR`. |
| `server/src/config/database.js` | Pool PostgreSQL (`pg`), `getPool()`, fallback `memoryDb` y lectura/escritura local de leads (`db/leads.json`). |
| `server/src/middlewares/auth.middleware.js` | Middleware `authenticateToken` (verifica JWT desde cookie `HttpOnly` o header `Bearer`). |
| `server/src/modules/health/health.routes.js` | Endpoint `GET /api/v1/health`. |
| `server/src/modules/auth/auth.routes.js` | Rutas `POST /api/v1/auth/login`, `POST /api/v1/auth/logout` y `GET /api/v1/auth/me`. |
| `server/src/modules/auth/auth.controller.js` | Controladores `login` (setea cookie `HttpOnly`), `logout` (`clearCookie`) y `me`. |
| `server/src/modules/auth/auth.service.js` | Lógica de autenticación (`loginUser`) en DB o fallback demo y firma de JWT. |
| `server/src/modules/menus/menus.routes.js` | Rutas `GET /api/v1/public/menus/:slug` y `PATCH /api/v1/admin/theme`. |
| `server/src/modules/menus/menus.controller.js` | Controladores `getPublicMenu` y `patchTheme`. |
| `server/src/modules/menus/menus.service.js` | Armado del menú público por slug y actualización de branding/tema. |
| `server/src/modules/items/items.routes.js` | Rutas CRUD y toggles de `/api/v1/admin/items`. |
| `server/src/modules/items/items.controller.js` | Controladores `listItems`, `createItem`, `patchToggleStock`, `patchToggleFeatured`, `removeItem`. |
| `server/src/modules/items/items.service.js` | Queries DB y fallback en memoria para ítems de catálogo. |
| `server/src/modules/qr/qr.routes.js` | Ruta `GET /api/v1/admin/qr-code`. |
| `server/src/modules/qr/qr.controller.js` | Controlador `getQrCode`. |
| `server/src/modules/qr/qr.service.js` | Generación de URL pública del local y enlaces PNG/SVG del QR. |
| `server/src/modules/leads/leads.routes.js` | Rutas `POST /api/v1/public/leads` y `GET /api/v1/admin/leads`. |
| `server/src/modules/leads/leads.controller.js` | Controladores `postLead` y `getLeads`. |
| `server/src/modules/leads/leads.service.js` | Persistencia de leads B2B en PostgreSQL y respaldo local `db/leads.json`. |
| `db/schema.sql` | DDL PostgreSQL local (`tenants`, `users`, `menus`, `categories`, `items`, `ingredients`, `item_ingredients`, `promotions`, `qr_codes`). |
| `db/seed.sql` | Datos semilla iniciales para PostgreSQL local. |
| `db/supabase_schema.sql` | DDL adaptado a Supabase Cloud. |
| `db/supabase_seed.sql` | Datos semilla adaptados a Supabase Cloud. |

---

## 2. Documentación (`docs/`)

| Archivo | Qué contiene / Responsabilidad |
| :--- | :--- |
| `AGENTS.md` | Reglas de oro obligatorias, stack oficial y guía rápida para agentes de IA. |
| `docs/architecture/folder-structure.md` | Mapa de carpetas, principio de aislamiento `menu/` vs `admin/`, contratos `/api/v1/...` y convenciones. |
| `docs/architecture/database-model.md` | Diseño técnico de base de datos relacional (sin JSONB), `ENUM` en mayúsculas y 24 modelos para Prisma/PostgreSQL. |
| `docs/architecture/database-model.dbml` | Exportación DBML del modelo relacional lista para visualizar y compartir en dbdiagram.io. |
| `docs/architecture/file-index.md` | Este inventario archivo por archivo. |
| `docs/specs/database-rbac-and-prisma-migration.md` | Especificación funcional y plan por fases (Organizaciones/Sucursales, RBAC, excepciones custom y migración a Prisma). |
| `docs/specs/input-validation-and-limits.md` | Reglas de validación de precios, longitudes de texto y controles de entrada para backend, frontend y DB futura. |

---

## 3. Frontend Compartido (`app/shared/`)

| Archivo | Qué contiene / Responsabilidad |
| :--- | :--- |
| `app/shared/services/api-client.js` | Cliente HTTP centralizado (`apiRequest`, `apiClient`, `ApiError`). Normaliza URL `/api/v1`, envía cookies `HttpOnly` (`credentials: 'include'`), timeout y errores. |
| `app/shared/db.js` | SDK cliente actual: estado en `localStorage` para modo offline/demo y sincronización/sesión (`/auth/login`, `/auth/me`, `/auth/logout`) usando `apiRequest`. |
| `app/shared/menuData.js` | Perfiles demo (`BUSINESS_PROFILES`) y catálogo inicial (`MENU_ITEMS`). Importado también por `server/server.js` para `memoryDb`. |
| `app/shared/utils/asset-url.js` | Helper `resolveAssetUrl(url)` para normalizar rutas de imágenes locales (`/assets/...`). |
| `app/shared/utils/formatters.js` | Helper `formatPrice(amount, symbol)` para formateo de moneda (`$` y `€`). |
| `app/shared/utils/validators.js` | Constantes `INPUT_LIMITS` y validadores puros (precios, longitudes, tiempo de cocina, porcentajes, email y color hex) compartidos por `app/admin/` y `server/src/`. |
| `app/shared/styles/tokens.css` | Design tokens (`:root`, `[data-theme-mode]`, `[data-theme]`) y `@import` de Google Fonts. |
| `app/shared/styles/base.css` | Reset CSS global, `body`, `.modal-backdrop` / `.sheet-backdrop` y `.toast-notification`. |

---

## 4. Menú Digital para Comensales (`app/menu/`)
*Aislado del panel admin: ningún archivo aquí puede importar o enlazar recursos de `app/admin/`.*

| Archivo | Qué contiene / Responsabilidad |
| :--- | :--- |
| `app/menu/index.html` | Portal selector de demostraciones y redirección por `?tenant=...`. |
| `app/menu/restaurant.html` | Carta digital comensal (perfil Restaurante / Dark). |
| `app/menu/cafe.html` | Carta digital comensal (perfil Cafetería / Light). |
| `app/menu/passport.html` | Carta digital comensal (perfil Le Pass'Port Nice). |
| `app/menu/app.js` | Orquestador del menú: carga branding desde `/api/v1/public/menus/:slug`, aplica tema/colores, filtros dietéticos, búsqueda y coordina los componentes. |
| `app/menu/components/dish-media.js` | Helpers `getDishImageUrl` y `dishHasMedia` para resolver fotos/videos de platos. |
| `app/menu/components/promo-banner.js` | Carrusel de banners promocionales (autoplay, flechas y dots). |
| `app/menu/components/featured-carousel.js` | Carrusel horizontal *"Los Más Elegidos"*. |
| `app/menu/components/categories-nav.js` | Barra sticky de categorías y scroll-spy al desplazarse por la carta. |
| `app/menu/components/dish-card.js` | Renderizado de tarjetas de platos en modo visual (`createVisualCard`) y compacto (`createCompactCard`). |
| `app/menu/components/dish-detail-sheet.js` | Modal bottom-sheet de detalle, gesto swipe-to-close y visor WebAR 3D. |
| `app/menu/styles/portal.css` | Estilos exclusivos de `app/menu/index.html`. |
| `app/menu/styles/menu.css` | Estilos exclusivos del menú comensal, cards, carruseles y bottom-sheet. |

---

## 5. Panel de Administración (`app/admin/`)

| Archivo | Qué contiene / Responsabilidad |
| :--- | :--- |
| `app/admin/index.html` | Layout general del panel: login, topbar, KPIs, nav de pestañas, slots de montaje y modales globales. |
| `app/admin/admin.js` | Orquestador del panel: carga parciales HTML (`loadAdminPartials`), gestiona login, menú de usuario, cambio de comercio, RBAC, toast e inicializa pestañas. |
| `app/admin/styles/admin.css` | Estilos exclusivos del panel admin (login, layout, formularios, modales, QR, swatches). |
| `app/admin/components/image-dropzone.js` | Componente reutilizable `setupDropzone` para subida de imágenes por drag & drop o selector. |
| `app/admin/components/phone-preview/phone-preview.html` | Markup del marco iPhone de vista previa en tiempo real. |
| `app/admin/components/phone-preview/phone-preview.js` | Lógica de `reloadPhonePreview` y `setupPhonePreview` sobre el `<iframe>`. |
| `app/admin/utils/form-feedback.js` | Helpers visuales de validación (`.input-invalid` y `.field-error-text`) para todos los formularios del panel admin. |
| `app/admin/tabs/catalog/catalog-tab.html` | Markup de la pestaña *Catálogo & Precios*. |
| `app/admin/tabs/catalog/catalog-tab.js` | Tabla de platos, edición de precio inline, filtros, aumento masivo (%) y modal editor de platos/ingredientes/variantes/combos. |
| `app/admin/tabs/stock/stock-tab.html` | Markup de la pestaña *Disponibles*. |
| `app/admin/tabs/stock/stock-tab.js` | Buscador y grilla de pausa rápida de stock agrupada por categoría. |
| `app/admin/tabs/banners/banners-tab.html` | Markup de la pestaña *Banners Promocionales*. |
| `app/admin/tabs/banners/banners-tab.js` | Listado, toggles, eliminación y modal cropper en canvas de banners. |
| `app/admin/tabs/qr/qr-tab.html` | Markup de la pestaña *Código QR*. |
| `app/admin/tabs/qr/qr-tab.js` | Generación de QR, copia de enlace y descarga PNG/SVG. |
| `app/admin/tabs/settings/settings-tab.html` | Markup contenedor de *Configuración* (nav de subpestañas y slots). |
| `app/admin/tabs/settings/settings-tab.js` | Orquestador de las 4 subpestañas de configuración. |
| `app/admin/tabs/settings/general/general-subtab.html` | Markup de subpestaña *Generales*. |
| `app/admin/tabs/settings/general/general-subtab.js` | Formulario de nombre, eslogan, logo y estado online de la carta. |
| `app/admin/tabs/settings/menu-style/menu-style-subtab.html` | Markup de subpestaña *Configuración del Menú*. |
| `app/admin/tabs/settings/menu-style/menu-style-subtab.js` | Selector de paleta de 20 colores, tema claro/oscuro, tiempo de preparación y moneda. |
| `app/admin/tabs/settings/categories/categories-subtab.html` | Markup de subpestaña *Categorías*. |
| `app/admin/tabs/settings/categories/categories-subtab.js` | Alta, listado y eliminación de categorías del comercio. |
| `app/admin/tabs/settings/staff/staff-subtab.html` | Markup de subpestaña *Personal & Accesos*. |
| `app/admin/tabs/settings/staff/staff-subtab.js` | Alta/baja de empleados, roles y modal de revelación de contraseña. |
