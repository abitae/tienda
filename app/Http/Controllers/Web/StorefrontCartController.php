<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\Branch;
use App\Models\CartItem;
use App\Models\Company;
use App\Models\Customer;
use App\Services\CartService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StorefrontCartController extends Controller
{
    public function __construct(
        private CartService $cartService
    ) {}

    public function show(Request $request): JsonResponse
    {
        $company = $this->resolveCompany();
        $branchId = $request->integer('branch_id') ?: $this->resolveBranchId($company);
        $cart = $this->cartService->getOrCreateStorefrontCart($company, $request->session()->getId(), $branchId, $this->currentCustomer());

        return response()->json(['data' => $this->mapCart($cart)]);
    }

    public function addItem(Request $request): JsonResponse
    {
        $payload = $request->validate([
            'product_id' => ['required', 'integer', 'exists:products,id'],
            'quantity' => ['required', 'integer', 'min:1'],
            'branch_id' => ['nullable', 'integer', 'exists:branches,id'],
        ]);

        $company = $this->resolveCompany();
        $branchId = $payload['branch_id'] ?? $this->resolveBranchId($company);
        $cart = $this->cartService->getOrCreateStorefrontCart($company, $request->session()->getId(), $branchId, $this->currentCustomer());
        $cart = $this->cartService->addItem($cart, (int) $payload['product_id'], (int) $payload['quantity']);

        return response()->json(['data' => $this->mapCart($cart)], 201);
    }

    public function updateItem(Request $request, CartItem $cartItem): JsonResponse
    {
        $payload = $request->validate([
            'quantity' => ['required', 'integer', 'min:0'],
        ]);

        $company = $this->resolveCompany();
        $cart = $this->cartService->getOrCreateStorefrontCart($company, $request->session()->getId(), null, $this->currentCustomer());
        abort_unless($cartItem->cart_id === $cart->id, 404);

        $updatedCart = $this->cartService->updateItem($cartItem, (int) $payload['quantity']);

        return response()->json(['data' => $this->mapCart($updatedCart)]);
    }

    public function removeItem(Request $request, CartItem $cartItem): JsonResponse
    {
        $company = $this->resolveCompany();
        $cart = $this->cartService->getOrCreateStorefrontCart($company, $request->session()->getId(), null, $this->currentCustomer());
        abort_unless($cartItem->cart_id === $cart->id, 404);

        $updatedCart = $this->cartService->removeItem($cartItem);

        return response()->json(['data' => $this->mapCart($updatedCart)]);
    }

    public function clear(Request $request): JsonResponse
    {
        $company = $this->resolveCompany();
        $cart = $this->cartService->getOrCreateStorefrontCart($company, $request->session()->getId(), null, $this->currentCustomer());
        $cart = $this->cartService->clear($cart);

        return response()->json(['data' => $this->mapCart($cart)]);
    }

    private function resolveCompany(): Company
    {
        return Company::query()->active()->orderBy('id')->firstOrFail();
    }

    private function resolveBranchId(Company $company): ?int
    {
        return Branch::query()
            ->where('company_id', $company->id)
            ->active()
            ->orderByDesc('is_main')
            ->orderBy('id')
            ->value('id');
    }

    private function currentCustomer(): ?Customer
    {
        /** @var \App\Models\CustomerAccount|null $account */
        $account = auth('customer')->user();

        return $account?->customer;
    }

    private function mapCart($cart): array
    {
        $cart->loadMissing(['items.product.images', 'items.product.productStocks', 'branch']);

        return [
            'id' => $cart->id,
            'branch_id' => $cart->branch_id,
            'subtotal' => (float) $cart->subtotal,
            'tax_total' => (float) $cart->tax_total,
            'discount_total' => (float) $cart->discount_total,
            'total' => (float) $cart->total,
            'items' => $cart->items->map(function ($item) {
                $image = $item->product?->images->sortBy('sort_order')->firstWhere('is_main', true)
                    ?? $item->product?->images->sortBy('sort_order')->first();

                return [
                    'id' => $item->id,
                    'product_id' => $item->product_id,
                    'name' => $item->product?->name,
                    'slug' => $item->product?->slug,
                    'image' => $image?->image_path
                        ? (str_starts_with($image->image_path, 'http://') || str_starts_with($image->image_path, 'https://') || str_starts_with($image->image_path, '/')
                            ? $image->image_path
                            : asset('storage/'.$image->image_path))
                        : null,
                    'quantity' => $item->quantity,
                    'unit_price' => (float) $item->unit_price,
                    'subtotal' => (float) $item->subtotal,
                    'total' => (float) $item->total,
                    'stock' => $item->product?->productStocks->sum(fn ($stock) => max(0, (int) $stock->stock - (int) $stock->reserved_stock)) ?? null,
                ];
            })->values(),
        ];
    }
}
