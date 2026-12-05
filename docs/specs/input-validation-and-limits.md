# Especificación de Validación de Entradas y Límites (`input-validation-and-limits.md`)

Reglas de validación de negocio para formularios del panel admin, endpoints REST (`/api/v1/...`) y futuras restricciones en base de datos.  
> Documento separado del diseño de esquema para poder implementar validaciones en backend/frontend antes de aplicar migraciones de DB.

---

## 1. Límites Numéricos y Precios

Aplicables a `items.price`, `item_variations.price`, `item_ingredients.extra_cost` e `items.pairing_price`:

- **Tipo esperado:** número decimal finito (`Number.isFinite`), máximo **2 decimales**.
- **Mínimo:** `0` (no se permiten precios negativos).
- **Máximo:** `99999999.99` (compatible con `DECIMAL(10, 2)` en PostgreSQL; evita desbordamientos o cifras absurdas por error de tipeo).
- **Aumento / descuento masivo (`bulkPercent`):** rango permitido de `-99` a `1000` (excluyendo `0`), clamping resultante en `[0, 99999999.99]`.
- **Tiempo de preparación (`prepTime`):** opcional; máximo `30` caracteres, **sin valores negativos**, aceptando enteros o rangos positivos (`ej: 15 min`, `15-20 min`) dentro de `0` a `480` minutos (o `24` horas).
- **Respuesta ante error en API:** `400 Bad Request` con mensaje claro por campo.

---

## 2. Límites de Longitud de Texto

| Campo | Aplica en | Mínimo | Máximo | Notas |
| :--- | :--- | :---: | :---: | :--- |
| `name` | Platos, Categorías, Menús, Ingredientes, Variaciones, Comercio, Usuarios | 1 | 120 | Aplicar `.trim()` antes de validar |
| `short_description` | Platos y traducciones | 0 | 300 | Obligatorio al crear plato desde UI |
| `full_story` | Platos y traducciones | 0 | 2000 | Opcional |
| `allergen_warning` / `ingredient.description` | Ingredientes | 0 | 200 / 300 | Opcional |
| `prep_time` | Platos | 0 | 30 | Opcional; formato positivo |
| `tagline` / `hero_badge` | Configuración del restaurante | 0 | 120 | Opcional |
| `banner.badge` / `banner.title` / `banner.subtitle` | Banners promocionales | 0 | 40 / 100 / 140 | Opcional |
| `email` | Login, Staff, Perfil, Leads | 3 | 255 | Formato email válido |
| `password` | Cambio de clave y alta de staff | 6 | 100 | — |
| `business` / `contact` | Leads B2B | 1 | 150 / 80 | Obligatorios en landing |

---

## 3. Reglas de Implementación (Sin tocar DB todavía)

1. **Módulo compartido (`app/shared/utils/validators.js`):** fuente única de constantes (`INPUT_LIMITS`) y funciones puras reutilizadas por `app/admin/` y `server/src/`.
2. **Backend (`server/src/modules/`):** validar y normalizar `req.body` antes de ejecutar queries o guardar en `memoryDb`, devolviendo `400` ante datos inválidos.
3. **Frontend (`app/admin/`):** atributos HTML (`maxlength`, `minlength`, `min="0"`, `max="99999999.99"`, `step="any"`) + validación antes de guardar con feedback claro al usuario.
4. **PostgreSQL (futuro, junto con migración Prisma):** respaldar estas reglas con `VARCHAR(n)` y `CHECK (price >= 0 AND price <= 99999999.99)`.
