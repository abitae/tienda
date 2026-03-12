<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Order\CreateOrderFromCartRequest;
use App\Http\Requests\Order\UpdateOrderRequest;
use App\Http\Resources\OrderResource;
use App\Models\Cart;
use App\Models\Order;
use App\Services\CartService;
use App\Services\OrderService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function __construct(
        private OrderService $orderService,
        private CartService $cartService
    ) {}

    public function index(): JsonResponse
    {
        $this->authorize('viewAny', Order::class);
        $result = $this->orderService->list(request()->user());

        return ApiResponse::success(OrderResource::collection($result), 'OK', 200);
    }

    public function store(CreateOrderFromCartRequest $request): JsonResponse
    {
        $this->authorize('create', Order::class);
        $cartId = $request->input('cart_id');
        $cart = $cartId
            ? Cart::query()->where('company_id', request()->user()->company_id)->findOrFail($cartId)
            : $this->cartService->getOrCreateCurrentCart(request()->user());
        $this->authorize('update', $cart);
        $order = $this->orderService->createFromCart($cart, $request->validated());

        return ApiResponse::success(new OrderResource($order->load(['orderItems', 'payments', 'branch', 'customer'])), 'Order created', 201);
    }

    public function show(Order $order): JsonResponse
    {
        $this->authorize('view', $order);
        $order->load(['orderItems', 'payments', 'branch', 'customer']);

        return ApiResponse::success(new OrderResource($order), 'OK', 200);
    }

    public function update(UpdateOrderRequest $request, Order $order): JsonResponse
    {
        $this->authorize('update', $order);
        $order = $this->orderService->update($order, $request->validated());

        return ApiResponse::success(new OrderResource($order), 'Order updated', 200);
    }

    public function cancel(Request $request, Order $order): JsonResponse
    {
        $this->authorize('update', $order);
        $order = $this->orderService->cancel($order, $request->user());

        return ApiResponse::success(new OrderResource($order), 'Order cancelled', 200);
    }
}
