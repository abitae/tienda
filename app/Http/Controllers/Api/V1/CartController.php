<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Cart\StoreCartItemRequest;
use App\Http\Requests\Cart\UpdateCartItemRequest;
use App\Http\Resources\CartResource;
use App\Models\CartItem;
use App\Services\CartService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CartController extends Controller
{
    public function __construct(
        private CartService $cartService
    ) {}

    public function current(Request $request): JsonResponse
    {
        $cart = $this->cartService->getOrCreateCurrentCart(
            $request->user(),
            $request->header('X-Cart-Session'),
            $request->integer('branch_id') ?: null
        );
        $this->authorize('view', $cart);

        return ApiResponse::success(new CartResource($cart), 'OK', 200);
    }

    public function addItem(StoreCartItemRequest $request): JsonResponse
    {
        $cart = $this->cartService->getOrCreateCurrentCart(
            $request->user(),
            $request->header('X-Cart-Session'),
            $request->input('branch_id')
        );
        $this->authorize('update', $cart);
        $cart = $this->cartService->addItem(
            $cart,
            (int) $request->input('product_id'),
            (int) $request->input('quantity'),
            $request->user()
        );

        return ApiResponse::success(new CartResource($cart), 'Item added', 200);
    }

    public function updateItem(UpdateCartItemRequest $request, CartItem $cart_item): JsonResponse
    {
        $this->authorize('update', $cart_item->cart);
        $cart = $this->cartService->updateItem($cart_item, (int) $request->input('quantity'));

        return ApiResponse::success(new CartResource($cart), 'Cart updated', 200);
    }

    public function removeItem(CartItem $cart_item): JsonResponse
    {
        $this->authorize('update', $cart_item->cart);
        $cart = $this->cartService->removeItem($cart_item);

        return ApiResponse::success(new CartResource($cart), 'Item removed', 200);
    }

    public function clear(Request $request): JsonResponse
    {
        $cart = $this->cartService->getOrCreateCurrentCart(
            $request->user(),
            $request->header('X-Cart-Session')
        );
        $this->authorize('update', $cart);
        $cart = $this->cartService->clear($cart);

        return ApiResponse::success(new CartResource($cart), 'Cart cleared', 200);
    }
}
