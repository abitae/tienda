# API v1 – Referencia de endpoints REST

Base URL: `/api/v1`  
Autenticación: Bearer token (Laravel Sanctum), salvo donde se indique.

Formato de respuesta estándar:
```json
{
  "success": true,
  "message": "OK",
  "data": {},
  "errors": []
}
```

---

## Auth (público / protegido)

| Método | Ruta | Descripción | Auth |
|--------|------|-------------|------|
| POST | `/auth/login` | Login (email, password). Devuelve token y user. | No |
| POST | `/auth/logout` | Revoca el token actual. | Sí |
| GET | `/auth/me` | Usuario autenticado con company, branch y roles. | Sí |

**Form Request:** `LoginRequest` (email, password).

**Controller:** `AuthController`  
**Service:** `AuthService`  
**Resource:** `UserResource` (en login y me).

---

## Companies (Fase 1)

| Método | Ruta | Descripción | Controller / Request / Resource |
|--------|------|-------------|----------------------------------|
| GET | `/companies` | Listado (por company del usuario; superadmin: todas). Paginado. | CompanyController@index / CompanyResource |
| POST | `/companies` | Crear empresa (solo superadmin). | StoreCompanyRequest / CompanyResource |
| GET | `/companies/{company}` | Detalle de una empresa. | CompanyController@show / CompanyResource |
| PUT | `/companies/{company}` | Actualizar empresa. | UpdateCompanyRequest / CompanyResource |

No hay DELETE (solo soft delete según diseño).

**Form Requests:** `StoreCompanyRequest`, `UpdateCompanyRequest`  
**Controller:** `CompanyController`  
**Service:** `CompanyService`  
**Policy:** `CompanyPolicy`  
**Resource:** `CompanyResource`

---

## Branches (Fase 1)

| Método | Ruta | Descripción | Controller / Request / Resource |
|--------|------|-------------|----------------------------------|
| GET | `/branches` | Listado por empresa del usuario. Paginado. | BranchController@index / BranchResource |
| POST | `/branches` | Crear sucursal. | StoreBranchRequest / BranchResource |
| GET | `/branches/{branch}` | Detalle sucursal. | BranchController@show / BranchResource |
| PUT | `/branches/{branch}` | Actualizar sucursal. | UpdateBranchRequest / BranchResource |
| DELETE | `/branches/{branch}` | Soft delete sucursal. | BranchController@destroy |

**Form Requests:** `StoreBranchRequest`, `UpdateBranchRequest`  
**Controller:** `BranchController`  
**Service:** `BranchService`  
**Policy:** `BranchPolicy`  
**Resource:** `BranchResource`

---

## Users (Fase 1)

| Método | Ruta | Descripción | Controller / Request / Resource |
|--------|------|-------------|----------------------------------|
| GET | `/users` | Listado por empresa. Paginado. | UserController@index / UserResource |
| POST | `/users` | Crear usuario (roles opcionales). | StoreUserRequest / UserResource |
| GET | `/users/{user}` | Detalle usuario. | UserController@show / UserResource |
| PUT | `/users/{user}` | Actualizar usuario. | UpdateUserRequest / UserResource |
| DELETE | `/users/{user}` | Soft delete usuario. | UserController@destroy |

**Form Requests:** `StoreUserRequest`, `UpdateUserRequest`  
**Controller:** `UserController`  
**Service:** `UserService`  
**Policy:** `UserPolicy`  
**Resource:** `UserResource`

---

## Categories (Fase 2)

| Método | Ruta | Descripción | Controller / Request / Resource |
|--------|------|-------------|----------------------------------|
| GET | `/categories` | Listado. Query: `?tree=1`, `?active_only=1`, `?per_page=`. | CategoryController@index / CategoryResource |
| POST | `/categories` | Crear categoría (jerarquía con parent_id). | StoreCategoryRequest / CategoryResource |
| GET | `/categories/{category}` | Detalle con parent y children. | CategoryController@show / CategoryResource |
| PUT | `/categories/{category}` | Actualizar categoría. | UpdateCategoryRequest / CategoryResource |
| DELETE | `/categories/{category}` | Soft delete. | CategoryController@destroy |

**Form Requests:** `StoreCategoryRequest`, `UpdateCategoryRequest`  
**Controller:** `CategoryController`  
**Service:** `CategoryService`  
**Policy:** `CategoryPolicy`  
**Resource:** `CategoryResource`

---

## Tags (Fase 2)

| Método | Ruta | Descripción | Controller / Request / Resource |
|--------|------|-------------|----------------------------------|
| GET | `/tags` | Listado. Paginado. | TagController@index / TagResource |
| POST | `/tags` | Crear tag. | StoreTagRequest / TagResource |
| GET | `/tags/{tag}` | Detalle. | TagController@show / TagResource |
| PUT | `/tags/{tag}` | Actualizar tag. | UpdateTagRequest / TagResource |
| DELETE | `/tags/{tag}` | Soft delete. | TagController@destroy |

**Form Requests:** `StoreTagRequest`, `UpdateTagRequest`  
**Controller:** `TagController`  
**Service:** `TagService`  
**Policy:** `TagPolicy`  
**Resource:** `TagResource`

---

## Products (Fase 2)

| Método | Ruta | Descripción | Controller / Request / Resource |
|--------|------|-------------|----------------------------------|
| GET | `/products` | Listado. Query: `category_id`, `status`, `featured`, `active_only`, `search`, `per_page`. | ProductController@index / ProductResource |
| POST | `/products` | Crear producto (category_id, tag_ids, etc.). | StoreProductRequest / ProductDetailResource |
| GET | `/products/{product}` | Detalle con category, tags, images. | ProductController@show / ProductDetailResource |
| PUT | `/products/{product}` | Actualizar producto. | UpdateProductRequest / ProductDetailResource |
| DELETE | `/products/{product}` | Soft delete. | ProductController@destroy |

**Form Requests:** `StoreProductRequest`, `UpdateProductRequest`  
**Controller:** `ProductController`  
**Service:** `ProductService`  
**Policy:** `ProductPolicy`  
**Resources:** `ProductResource`, `ProductDetailResource`

---

## Product images (Fase 2)

| Método | Ruta | Descripción | Controller / Request / Resource |
|--------|------|-------------|----------------------------------|
| POST | `/products/{product}/images` | Añadir imagen (image_path, alt_text, sort_order, is_main). | StoreProductImageRequest / ProductImageResource |
| PUT | `/products/{product}/images/{image}` | Actualizar imagen. | UpdateProductImageRequest / ProductImageResource |
| DELETE | `/products/{product}/images/{image}` | Eliminar imagen. | ProductImageController@destroy |

**Form Requests:** `StoreProductImageRequest`, `UpdateProductImageRequest`  
**Controller:** `ProductImageController`  
**Service:** `ProductImageService`  
**Policy:** vía `ProductPolicy` (update product)  
**Resource:** `ProductImageResource`

---

## Product stock (Fase 2)

| Método | Ruta | Descripción | Controller / Request / Resource |
|--------|------|-------------|----------------------------------|
| GET | `/product-stocks` | Listado. Query: `?branch_id=`, `?per_page=`. | ProductStockController@index / ProductStockResource |
| POST | `/product-stocks` | Crear registro stock (branch_id, product_id, stock, min_stock, etc.). | StoreProductStockRequest / ProductStockResource |
| GET | `/product-stocks/{product_stock}` | Detalle con product y branch. | ProductStockController@show / ProductStockResource |
| PUT | `/product-stocks/{product_stock}` | Actualizar stock, reserved_stock, min/max, location, is_available. | UpdateProductStockRequest / ProductStockResource |
| DELETE | `/product-stocks/{product_stock}` | Eliminar registro. | ProductStockController@destroy |
| POST | `/product-stocks/{product_stock}/adjust` | Ajuste y movimiento (type: in\|out\|adjustment, quantity, notes). | AdjustProductStockRequest / ProductStockResource |

**Form Requests:** `StoreProductStockRequest`, `UpdateProductStockRequest`, `AdjustProductStockRequest`  
**Controller:** `ProductStockController`  
**Service:** `InventoryService`  
**Policy:** `ProductStockPolicy`  
**Resource:** `ProductStockResource`

---

## Stock movements (Fase 2)

| Método | Ruta | Descripción | Controller / Resource |
|--------|------|-------------|------------------------|
| GET | `/stock-movements` | Listado. Query: `?branch_id=`, `?product_id=`, `?per_page=`. | StockMovementController@index / StockMovementResource |

**Controller:** `StockMovementController`  
**Service:** `InventoryService`  
**Policy:** `StockMovementPolicy` (viewAny)  
**Resource:** `StockMovementResource`

---

## Branch products (Fase 2)

| Método | Ruta | Descripción | Controller / Resource |
|--------|------|-------------|------------------------|
| GET | `/branches/{branch}/products` | Productos con stock en esa sucursal. Paginado. | BranchProductController@index / ProductResource |

**Controller:** `BranchProductController`  
**Service:** `InventoryService`  
**Policy:** vía `BranchPolicy` (view branch)  
**Resource:** `ProductResource`

---

## Resumen por recurso

| Recurso | Index | Store | Show | Update | Destroy | Otros |
|---------|-------|-------|------|--------|---------|-------|
| Auth | - | login | me | - | logout | - |
| Companies | GET | POST | GET | PUT | - | - |
| Branches | GET | POST | GET | PUT | DELETE | GET …/products |
| Users | GET | POST | GET | PUT | DELETE | - |
| Categories | GET | POST | GET | PUT | DELETE | - |
| Tags | GET | POST | GET | PUT | DELETE | - |
| Products | GET | POST | GET | PUT | DELETE | - |
| Product images | - | POST | - | PUT | DELETE | - |
| Product stocks | GET | POST | GET | PUT | DELETE | POST …/adjust |
| Stock movements | GET | - | - | - | - | - |

Todas las rutas anteriores están bajo el prefijo `/api/v1` y, salvo `POST /auth/login`, requieren cabecera `Authorization: Bearer {token}`.
