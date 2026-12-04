# Spec: Evolución de Datos, RBAC, Errores y Migración a Prisma

**Estado:** Listo para ejecutar por fases  
**Diseño técnico de tablas y tipos (`ENUM`):** ver [database-model.md](../architecture/database-model.md).  
*(Nota: Módulo de pasarela de pagos/suscripciones en standby para una iteración posterior).*

---

## 1. Qué resuelve esta especificación

1. **Modelo multitenant real (`Organization` + `Restaurant`)**:
   - Una **Organización** (firma gastronómica / cliente B2B) agrupa 1 o muchas **Sucursales (`restaurants`)** independientes, cada una con su propia carta, stock, branding, configuraciones e idiomas.
2. **Control de acceso por roles (RBAC) en dos alcances**:
   - **Plataforma**: `SUPERADMIN` (backoffice interno de Noddo: soporte y `b2b_leads`) vs `USER`.
   - **Organización** (aplica a todas sus sucursales): `OWNER` (control total + alta/baja de sucursales y admins) y `ADMIN` (gestión operativa global sin borrar organización/owner).
   - **Sucursal** (aplica solo a una sucursal): `MANAGER` (gestión completa del local), `CASHIER` (editar precios y stock) y `STAFF` (salón/barra: consulta y toggle de stock).
   - Toda ruta protegida debe autenticar al usuario (`authenticateToken`) y validar permisos + pertenencia a la organización/sucursal solicitada (`authorize`, prevención anti-IDOR).
3. **Alérgenos, etiquetas dietéticas y personalización del comensal**:
   - Persistencia 100% relacional (sin `JSONB`) asociando ingredientes con alérgenos y etiquetas dietéticas compatibles.
   - Al personalizar un plato quitando/agregando ingredientes opcionales, el sistema recalcula dinámicamente qué alérgenos conserva y qué etiquetas dietéticas cumple (ej. pasar a *Apto Vegano* o *Sin Lactosa* si los ingredientes restantes lo cumplen).
4. **Excepciones consistentes y trazabilidad de errores**:
   - Errores de negocio tipados (`AppError` + subclases HTTP) para dar mensajes claros al usuario y registrar en servidor el origen exacto de cada fallo inesperado.

---

## 2. Plan de Implementación por Fases

### Fase 1: Conexión DB Real & Prisma Schema
- **Requisitos:** `.env` en raíz con `DATABASE_URL` y `JWT_SECRET` válidos.
- **Alcance:**
  - Instalar `prisma` y `@prisma/client`.
  - Definir `server/prisma/schema.prisma` siguiendo [database-model.md](../architecture/database-model.md) (con `ENUM` en MAYÚSCULAS) y crear el singleton `server/src/config/prisma.js`.
  - Crear `server/prisma/seed.js` con hashes `bcryptjs` reales, locales demo, catálogo maestro de alérgenos y etiquetas dietéticas.
  - Ejecutar migración inicial y seed en PostgreSQL.
- **Criterio de terminado:** `/api/v1/health` confirma conexión activa vía Prisma y las tablas tienen datos iniciales.

### Fase 2: Excepciones Custom, Trazabilidad & `authorize` (RBAC)
- **Alcance:**
  - Crear `AppError` y subclases HTTP (`BadRequestError`, `UnauthorizedError`, `ForbiddenError`, `NotFoundError`, `ConflictError`) en `server/src/errors/`.
  - Agregar `asyncHandler` y `errorMiddleware` centralizado (traza ruta/usuario/stack en consola, traduce errores de Prisma y JWT, y responde JSON uniforme al usuario).
  - Implementar `authorize(...roles)` y `authorizeGlobal('SUPERADMIN')` en `auth.middleware.js`, contemplando herencia de `OrganizationRole` (`OWNER`/`ADMIN`) sobre sus sucursales y validación anti-IDOR.
  - Proteger `PATCH /api/v1/admin/theme`.
- **Criterio de terminado:** Rutas protegidas responden `401`, `403`, `404` y errores de validación con formato uniforme según el rol del usuario.

### Fase 3: Migración de Módulos del Backend a Prisma + Validaciones
- **Alcance:**
  - Migrar `auth`, `menus`, `items`, `qr` y `leads` a Prisma ORM retirando SQL crudo y `memoryDb`.
  - Agregar validación de entradas en todos los controllers.
  - Habilitar gestión completa de variaciones, combos, categorías, banners, ingredientes y alta/gestión de personal (`MANAGER`, `CASHIER`, `STAFF`) con `bcryptjs`.
  - Restringir `GET /api/v1/admin/leads` exclusivamente a `SUPERADMIN`.
- **Criterio de terminado:** Todos los endpoints `/api/v1/...` persisten 100% en PostgreSQL.

### Fase 4: Frontend 100% conectado a API + Errores en UI
- **Alcance:**
  - Conectar `app/admin/` y `app/menu/` a la API real para catálogo, variaciones, combos, categorías, banners, branding y personal (sin depender de `localStorage` como fuente de verdad).
  - Unificar `restaurant.html`/`cafe.html`/`passport.html` en un único esqueleto dinámico por `:slug`.
  - Mostrar mensajes de `ApiError` en el toast/UI del panel admin ante errores o permisos denegados.

### Fase 5: Evolución (Refresh Tokens, Personalización, IA & Traducciones)
- **Alcance:**
  - `refresh_tokens` con rotación en cookie `HttpOnly` y reintento silencioso en `api-client.js`.
  - Personalización de ingredientes por el comensal con recálculo en vivo de precio, alérgenos y etiquetas dietéticas.
  - Asistente de IA en el panel admin (análisis único sugerido para ingredientes nuevos → confirmación humana → persistencia relacional).
  - Soporte multi-idioma en carta y panel admin mediante `category_translations` e `item_translations`.
