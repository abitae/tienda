# Backend Tienda Virtual (API)

Backend profesional para tienda virtual con multitenancy lógico (múltiples empresas y sucursales), autenticación API con Laravel Sanctum, roles y permisos con Spatie, y módulos de empresas, sucursales y usuarios.

## Requisitos

- PHP 8.3+ (o 8.2+)
- Composer
- MySQL 8.x
- Extensiones PHP: BCMath, Ctype, Fileinfo, JSON, Mbstring, OpenSSL, PDO, Tokenizer, XML

## Instalación

```bash
composer install
cp .env.example .env
php artisan key:generate
```

## Configuración

En `.env` configurar:

```env
APP_URL=http://localhost:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=tienda
DB_USERNAME=root
DB_PASSWORD=
```

Para API con SPA en otro dominio, revisar `config/sanctum.php` (stateful domains) y CORS si aplica.

## Base de datos

```bash
php artisan migrate --force
php artisan db:seed
```

## Ejecución

```bash
php artisan serve
```

API base: `http://localhost:8000/api/v1`

**Referencia completa de endpoints:** [docs/API_V1_ENDPOINTS.md](docs/API_V1_ENDPOINTS.md)

## Estructura del proyecto (Fases 1 a 5)

```
app/
  Enums/                  # OrderStatus, PaymentStatus, CartStatus, CouponType, PaymentMethod, etc.
  Http/
    Controllers/Api/V1/   # Auth, Company, Branch, User, Category, Tag, Product, ProductImage, ProductStock,
                         # StockMovement, BranchProduct, Customer, Address, Cart, Coupon, Order, Payment,
                         # Report, Dashboard, ActivityLog
    Requests/             # Form Requests por módulo (validaciones con scope company)
    Resources/            # API Resources para todos los recursos
  Models/                 # Company, Branch, User, Category, Tag, Product, ProductImage, ProductStock,
                         # StockMovement, Customer, Address, Cart, CartItem, Coupon, Order, OrderItem, Payment, ActivityLog
  Policies/               # Policies por modelo + gates viewReports, viewDashboard
  Services/               # Auth, Company, Branch, User, Category, Tag, Product, ProductImage, Inventory,
                         # Customer, Address, Cart, Coupon, Order, Payment, ActivityLog, Report, Dashboard
  Support/
    ApiResponse.php       # Respuestas JSON estandarizadas
    CompanyContext.php    # resolveCompanyId para multitenancy
    UniqueSlug.php
  Traits/
    BelongsToCompany.php  # scopeForUser, scopeForCompany
routes/
  api.php                 # Prefijo v1, middleware auth:sanctum
database/
  migrations/             # companies, branches, users, categories, tags, products, product_stocks, stock_movements,
                         # customers, addresses, coupons, carts, cart_items, orders, order_items, payments, activity_logs
  seeders/                # RoleAndPermission, Company, Branch, User, Category, Tag, Product
```

## Credenciales demo

| Usuario              | Email                  | Password  | Rol           |
|----------------------|------------------------|-----------|---------------|
| Admin empresa demo   | admin@demo.com         | password  | admin_company |
| Superadministrador   | superadmin@demo.com    | password  | superadmin    |

- **admin_company**: pertenece a la empresa "Tienda Demo SAC" y sucursal principal; puede gestionar su empresa, sucursales y usuarios.
- **superadmin**: sin empresa; puede listar/crear empresas y acceder a todo.

## Módulos

**Fase 1 – Auth y organización**
- **Auth**: login (token), logout, me (perfil con company/branch y roles).
- **Companies**: listado, crear (solo superadmin), ver, actualizar.
- **Branches**: CRUD por empresa.
- **Users**: CRUD por empresa; roles (Spatie); company_id/branch_id inferidos.

**Fase 2 – Catálogo e inventario**
- **Categories**: CRUD, jerarquía padre/hijo, slug único por empresa, `?tree=1`, `?active_only=1`.
- **Tags**: CRUD, slug único por empresa.
- **Products**: CRUD, categoría, tags, slug y SKU únicos por empresa; filtros y búsqueda.
- **Product images**: POST/PUT/DELETE bajo `products/{product}/images`.
- **Product stock**: CRUD por sucursal; ajuste (in/out/adjustment); stock por branch+product.
- **Stock movements**: listado con filtros branch_id, product_id.
- **Branch products**: `GET branches/{branch}/products`.

**Fase 3 – Clientes, direcciones y carrito**
- **Customers**: CRUD, búsqueda (nombre, documento, email, teléfono), filtro activo; relación opcional con User.
- **Addresses**: CRUD; tipos shipping/billing/personal; dirección por defecto por tipo y propietario (customer/user).
- **Cart**: `GET carts/current`, `POST carts/items`, `PUT carts/items/{id}`, `DELETE carts/items/{id}`, `DELETE carts/clear`; recálculo de totales; cupón aplicable; validación de stock por sucursal.
- **CartItem**: cantidad, precios (sale_price si aplica), impuestos; lógica en CartService.

**Fase 4 – Pedidos, pagos y cupones**
- **Orders**: CRUD parcial; listado con filtros (status, payment_status, fulfillment_status, branch, customer, fechas); `POST orders` (desde carrito); `POST orders/{id}/cancel`; order_number único por empresa; snapshot en OrderItem; descuento de stock (TYPE_SALE) y devolución al cancelar (TYPE_RETURN).
- **OrderItem**: solo lectura desde pedido; snapshot de producto al crear pedido.
- **Payments**: registrar pagos (GET/POST payments, GET payments/{id}); métodos cash, card, transfer, yape, plin, qr, online_gateway; recálculo de payment_status del pedido; transacción DB.
- **Coupons**: CRUD; tipos fixed/percentage; vigencia, usage_limit, min_order_amount, max_discount_amount; `POST coupons/validate` (no incrementa used_count); used_count solo al concretar pedido.

**Fase 5 – Reportes, dashboard y auditoría**
- **Reports**: GET `reports/sales`, `reports/orders`, `reports/stock-low`, `reports/top-products`, `reports/top-customers`, `reports/sales-by-branch`; exportaciÃ³n `GET reports/{report}/export/{format}` con `report in [sales, orders, stock-low, top-products, top-customers, sales-by-branch]` y `format in [csv, pdf]`.
- **Dashboard**: GET `dashboard/summary` con `filters`, `overview`, `alerts`, `sales_chart`, `sales_breakdown`, `sales_by_branch`, `top_products` y `recent_orders`.
- **Activity logs**: GET activity-logs (filtros module, action, user_id, date); registro de create/update/delete en Customer, Address, Coupon, Order (create/cancel/update), Payment.

### Reportes y dashboard

- `GET /api/v1/reports/sales`: acepta `from_date`, `to_date`, `branch_id`, `payment_status`, `status`. Devuelve `filters`, `summary` y `data`.
- `GET /api/v1/reports/orders`: acepta `status`, `payment_status`, `fulfillment_status`, `branch_id`, `customer_id`, `from_date`, `to_date`, `per_page`. Devuelve `filters`, `summary`, `data` y `meta`.
- `GET /api/v1/reports/stock-low`: acepta `branch_id`, `per_page`. Devuelve `filters`, `summary`, `data` y `meta`.
- `GET /api/v1/reports/top-products`: acepta `from_date`, `to_date`, `branch_id`, `limit`. Devuelve `filters`, `summary` y `data`.
- `GET /api/v1/reports/top-customers`: acepta `from_date`, `to_date`, `limit`. Devuelve `filters`, `summary` y `data`.
- `GET /api/v1/reports/sales-by-branch`: acepta `from_date`, `to_date`, `branch_id`. Devuelve `filters`, `summary` y `data`.
- `GET /api/v1/reports/{report}/export/{format}`: exporta cualquier reporte habilitado en `csv` o `pdf`, reutilizando los mismos filtros del reporte.
- `GET /api/v1/dashboard/summary`: acepta `from_date`, `to_date`, `branch_id`. Devuelve el resumen operacional consolidado con alertas, chart diario, desglose por estados, ventas por sucursal y pedidos recientes.

## Formato de respuesta API

Todas las respuestas siguen el formato:

```json
{
  "success": true,
  "message": "OK",
  "data": { ... },
  "errors": []
}
```

En errores de validación o negación: `success: false`, `message` descriptivo y `errors` con detalle.

## Ejemplos de consumo

### Login

```bash
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@demo.com","password":"password"}'
```

Respuesta (ejemplo):

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "1|...",
    "token_type": "Bearer",
    "user": { "id": 1, "name": "Admin", "email": "admin@demo.com", ... }
  },
  "errors": []
}
```

### Perfil (autenticado)

```bash
curl -X GET http://localhost:8000/api/v1/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Listar empresas

```bash
curl -X GET "http://localhost:8000/api/v1/companies" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Listar sucursales

```bash
curl -X GET "http://localhost:8000/api/v1/branches" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Listar usuarios

```bash
curl -X GET "http://localhost:8000/api/v1/users" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Multitenancy

- Todo recurso de negocio está aislado por `company_id`. Los listados usan el scope `forUser($user)` (trait BelongsToCompany): superadmin ve todo, resto solo su empresa.
- El `company_id` **nunca** se confía desde el body del request para usuarios no superadmin; se infiere desde `$request->user()` en los Services (helper `CompanyContext::resolveCompanyId`).
- Las validaciones en Form Requests exigen que FKs (category_id, branch_id, product_id, order_id, cart_id, etc.) pertenezcan a la company del usuario.

## Flujo carrito → pedido

1. `GET /api/v1/carts/current` (opcional `?branch_id=`) obtiene o crea el carrito activo.
2. `POST /api/v1/carts/items` con `product_id`, `quantity` (y opcional `branch_id`) añade ítems; se valida stock si el carrito tiene branch_id.
3. Opcional: `POST /api/v1/coupons/validate` y aplicar cupón al carrito (vía lógica de negocio; el cupón se asocia al carrito y se recalcula el total).
4. `POST /api/v1/orders` con body `cart_id` (opcional; si no se envía se usa el carrito actual) y opcionales `shipping_cost`, `notes`, etc. Crea el pedido en transacción: snapshot en order_items, descuento de stock (TYPE_SALE), marcar carrito converted, incrementar used_count del cupón si aplica.
5. `POST /api/v1/payments` con `order_id`, `amount`, `method` registra pagos; el payment_status del pedido se recalcula (pending / partially_paid / paid).

## Consideraciones para producción

- **Queue**: para envío de emails, notificaciones o jobs pesados, configurar `QUEUE_CONNECTION=database` (o redis) y ejecutar `php artisan queue:work`.
- **Cache**: `php artisan config:cache`, `php artisan route:cache` en producción.
- **Storage**: `php artisan storage:link` si se sirven archivos desde `storage/app/public`.
- **Logs**: revisar `storage/logs` y nivel `LOG_LEVEL` en `.env`.
- **Backups**: programar backups de la base de datos y de `storage` si se guardan archivos críticos.
- **Variables de entorno**: no commitar `.env`; documentar `APP_KEY`, `DB_*`, `SANCTUM_STATEFUL_DOMAINS` (si SPA en otro dominio), y cualquier key de servicios externos.
