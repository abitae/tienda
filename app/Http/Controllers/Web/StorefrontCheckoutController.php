<?php

namespace App\Http\Controllers\Web;

use App\Enums\ReceiptType;
use App\Http\Controllers\Controller;
use App\Http\Controllers\Web\Concerns\BuildsStorefrontProps;
use App\Models\Branch;
use App\Models\Company;
use App\Models\Customer;
use App\Models\CustomerAccount;
use App\Models\Order;
use App\Services\CartService;
use App\Services\OrderService;
use App\Services\Payments\CulqiGatewayService;
use App\Services\Payments\MercadoPagoGatewayService;
use App\Services\Payments\PaymentGatewayFactory;
use App\Services\Payments\PaymentOrchestratorService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class StorefrontCheckoutController extends Controller
{
    use BuildsStorefrontProps;

    public function __construct(
        private CartService $cartService,
        private OrderService $orderService,
        private PaymentOrchestratorService $paymentOrchestrator,
        private PaymentGatewayFactory $paymentGatewayFactory,
    ) {}

    public function store(Request $request): JsonResponse
    {
        $payload = $request->validate([
            'cart_id' => ['nullable', 'integer', 'exists:carts,id'],
            'branch_id' => ['nullable', 'integer', 'exists:branches,id'],
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['nullable', 'string', 'max:100'],
            'business_name' => ['nullable', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:150'],
            'phone' => ['required', 'string', 'max:30'],
            'document_type' => ['nullable', 'string', 'max:20'],
            'document_number' => ['nullable', 'string', 'max:30'],
            'shipping_address' => ['required', 'string', 'max:500'],
            'billing_address' => ['nullable', 'string', 'max:500'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'payment_method' => ['required', 'string', 'max:50'],
            'receipt_type' => ['required', 'string', Rule::in([ReceiptType::BOLETA, ReceiptType::FACTURA])],
            'create_payment_intent' => ['nullable', 'boolean'],
        ]);

        $company = $this->resolveCompany();
        $branchId = $payload['branch_id'] ?? $this->resolveBranchId($company);
        $customerAccount = $this->currentCustomerAccount();
        $authenticatedCustomer = $customerAccount?->customer;
        $cart = $this->cartService->getOrCreateStorefrontCart($company, $request->session()->getId(), $branchId, $authenticatedCustomer);
        $cart->loadMissing('items');

        if ($cart->items->isEmpty() && ! empty($payload['cart_id'])) {
            $cart = \App\Models\Cart::query()
                ->where('company_id', $company->id)
                ->where('status', \App\Models\Cart::STATUS_ACTIVE)
                ->whereKey($payload['cart_id'])
                ->with(['items.product', 'coupon', 'branch'])
                ->firstOrFail();
        }

        if ($cart->items->isEmpty()) {
            return $this->validationResponse('El carrito no tiene productos.', 'EMPTY_CART', 'cart');
        }

        $receiptType = $payload['receipt_type'];
        $documentType = $payload['document_type'] ?? Customer::DOCUMENT_TYPE_DNI;
        $documentNumber = $payload['document_number'] ?? '00000000';

        $this->validateReceiptData($receiptType, $documentType, $documentNumber, $payload['business_name'] ?? null);

        $customer = $authenticatedCustomer
            ? $authenticatedCustomer->fresh()
            : Customer::query()->firstOrNew([
                'company_id' => $company->id,
                'document_type' => $documentType,
                'document_number' => $documentNumber,
            ]);

        $customer->fill([
            'company_id' => $company->id,
            'first_name' => $payload['first_name'],
            'last_name' => $payload['last_name'] ?? '-',
            'business_name' => $payload['business_name'] ?? null,
            'document_type' => $documentType,
            'document_number' => $documentNumber,
            'email' => $payload['email'],
            'phone' => $payload['phone'],
            'is_active' => true,
        ]);
        $customer->save();

        if ($customerAccount && $customerAccount->customer_id !== $customer->id) {
            $customerAccount->update(['customer_id' => $customer->id]);
        }

        $cart->update([
            'customer_id' => $customer->id,
            'branch_id' => $branchId,
        ]);

        $order = $this->orderService->createPendingPaymentFromCart($cart->fresh(['items.product', 'coupon', 'branch']), [
            'currency' => $company->currency ?: 'PEN',
            'shipping_cost' => 0,
            'notes' => $payload['notes'] ?? null,
            'shipping_address_text' => $payload['shipping_address'],
            'billing_address_text' => $payload['billing_address'] ?? $payload['shipping_address'],
            'payment_method' => $payload['payment_method'],
            'receipt_type' => $receiptType,
        ]);

        $this->rememberPendingOrder($request, $order);

        $paymentIntent = null;
        if ($payload['create_payment_intent'] ?? true) {
            try {
                $paymentIntent = $this->paymentOrchestrator->createIntent($order, [
                    'return_url' => route('storefront.pending-order.show', ['order' => $order->id]),
                    'payment_method' => $payload['payment_method'],
                ])->load('paymentGateway');
            } catch (\Throwable $exception) {
                $paymentIntent = null;
            }
        }

        return response()->json([
            'data' => [
                'order_id' => $order->id,
                'order_number' => $order->order_number,
                'status' => $order->status,
                'total' => (float) $order->total,
                'payment_status' => $order->payment_status,
                'pending_order_url' => route('storefront.pending-order.show', ['order' => $order->id]),
                'payment_intent' => $paymentIntent ? $this->mapStorefrontPaymentIntent($paymentIntent) : null,
            ],
        ], 201);
    }

    public function showPendingOrder(Request $request, Order $order): Response
    {
        $company = $this->resolveCompany();
        $this->ensureStorefrontOrderAccess($request, $order);
        $order->load(['paymentIntents.paymentGateway', 'electronicDocuments', 'orderItems', 'customer']);

        return Inertia::render('storefront/pending-order', array_merge(
            $this->baseStorefrontProps($company),
            [
                'order' => $this->mapPendingOrder($order),
            ]
        ));
    }

    public function retryPayment(Request $request, Order $order): JsonResponse
    {
        $this->ensureStorefrontOrderAccess($request, $order);

        if ($order->status !== Order::STATUS_PENDING_PAYMENT || $order->cancelled_at !== null) {
            return response()->json([
                'message' => 'El pedido ya no admite nuevos intentos de pago.',
                'code' => 'ORDER_NOT_PAYABLE',
            ], 422);
        }

        $intent = $this->paymentOrchestrator->createIntent($order, [
            'return_url' => route('storefront.pending-order.show', ['order' => $order->id]),
        ])->load('paymentGateway');

        $this->rememberPendingOrder($request, $order);

        return response()->json([
            'data' => [
                'order_id' => $order->id,
                'order_number' => $order->order_number,
                'pending_order_url' => route('storefront.pending-order.show', ['order' => $order->id]),
                'payment_intent' => $this->mapStorefrontPaymentIntent($intent),
            ],
        ]);
    }

    public function processCulqiToken(Request $request, Order $order): JsonResponse
    {
        $this->ensureStorefrontOrderAccess($request, $order);

        if ($order->status !== Order::STATUS_PENDING_PAYMENT || $order->cancelled_at !== null) {
            return response()->json([
                'message' => 'El pedido ya no admite nuevos cobros.',
                'code' => 'ORDER_NOT_PAYABLE',
            ], 422);
        }

        $payload = $request->validate([
            'payment_intent_id' => ['required', 'integer', 'exists:payment_intents,id'],
            'token_id' => ['required', 'string', 'max:120'],
            'installments' => ['nullable', 'integer', 'min:0', 'max:36'],
        ]);

        $intent = $order->paymentIntents()
            ->whereKey($payload['payment_intent_id'])
            ->with(['paymentGateway', 'companyPaymentGateway'])
            ->firstOrFail();

        $gateway = $this->paymentGatewayFactory->make($intent->paymentGateway);
        if (! $gateway instanceof CulqiGatewayService) {
            return response()->json([
                'message' => 'El intento de pago no corresponde a Culqi.',
                'code' => 'INVALID_GATEWAY',
            ], 422);
        }

        $result = $gateway->createCharge($order->loadMissing('customer', 'company'), $intent->companyPaymentGateway, [
            'payment_intent_id' => $intent->id,
            'token_id' => $payload['token_id'],
            'installments' => $payload['installments'] ?? 0,
        ]);

        if (! $result['success']) {
            $intent->update([
                'status' => \App\Enums\PaymentIntentStatus::FAILED,
                'failed_at' => now(),
                'response_payload' => array_merge($intent->response_payload ?? [], [
                    'charge_error' => $result,
                ]),
            ]);

            return response()->json([
                'message' => $result['message'] ?? 'No se pudo procesar el token de Culqi.',
                'code' => 'CULQI_CHARGE_FAILED',
                'errors' => [
                    'token_id' => [$result['message'] ?? 'No se pudo procesar el token de Culqi.'],
                ],
            ], 422);
        }

        $intent->update([
            'status' => $result['status'] ?? \App\Enums\PaymentIntentStatus::PROCESSING,
            'provider_payment_id' => $result['provider_payment_id'] ?? $intent->provider_payment_id,
            'payment_method' => data_get($result, 'data.source.type', 'culqi'),
            'response_payload' => array_merge($intent->response_payload ?? [], [
                'charge' => $result,
            ]),
        ]);

        return response()->json([
            'data' => [
                'order_id' => $order->id,
                'order_number' => $order->order_number,
                'pending_order_url' => route('storefront.pending-order.show', ['order' => $order->id]),
                'payment_intent' => $this->mapStorefrontPaymentIntent($intent->fresh(['paymentGateway'])),
                'message' => $result['message'] ?? 'El cobro fue enviado a Culqi. Esperamos la confirmacion final.',
            ],
        ]);
    }

    public function processMercadoPagoPayment(Request $request, Order $order): JsonResponse
    {
        $this->ensureStorefrontOrderAccess($request, $order);

        if ($order->status !== Order::STATUS_PENDING_PAYMENT || $order->cancelled_at !== null) {
            return response()->json([
                'message' => 'El pedido ya no admite nuevos cobros.',
                'code' => 'ORDER_NOT_PAYABLE',
            ], 422);
        }

        $payload = $request->validate([
            'payment_intent_id' => ['required', 'integer', 'exists:payment_intents,id'],
            'form_data' => ['required', 'array'],
            'form_data.token' => ['nullable', 'string', 'max:255'],
            'form_data.payment_method_id' => ['required', 'string', 'max:50'],
            'form_data.installments' => ['nullable', 'integer', 'min:1', 'max:36'],
            'form_data.issuer_id' => ['nullable'],
            'form_data.payer' => ['nullable', 'array'],
            'form_data.payer.email' => ['nullable', 'email'],
        ]);

        $intent = $order->paymentIntents()
            ->whereKey($payload['payment_intent_id'])
            ->with(['paymentGateway', 'companyPaymentGateway'])
            ->firstOrFail();

        $gateway = $this->paymentGatewayFactory->make($intent->paymentGateway);
        if (! $gateway instanceof MercadoPagoGatewayService) {
            return response()->json([
                'message' => 'El intento de pago no corresponde a Mercado Pago.',
                'code' => 'INVALID_GATEWAY',
            ], 422);
        }

        $result = $gateway->createPayment($order->loadMissing('customer', 'company'), $intent->companyPaymentGateway, [
            'payment_intent_id' => $intent->id,
            'form_data' => $payload['form_data'],
        ]);

        if (! $result['success']) {
            $intent->update([
                'status' => \App\Enums\PaymentIntentStatus::FAILED,
                'failed_at' => now(),
                'response_payload' => array_merge($intent->response_payload ?? [], [
                    'charge_error' => $result,
                ]),
            ]);

            return response()->json([
                'message' => $result['message'] ?? 'No se pudo procesar el pago con Mercado Pago.',
                'code' => 'MERCADOPAGO_CHARGE_FAILED',
            ], 422);
        }

        if (($result['status'] ?? null) === \App\Enums\PaymentIntentStatus::APPROVED) {
            $this->paymentOrchestrator->confirmPaymentFromProvider($intent, [
                'status' => \App\Enums\PaymentIntentStatus::APPROVED,
                'provider_payment_id' => $result['provider_payment_id'] ?? null,
                'provider_reference' => $result['reference'] ?? null,
                'provider_event' => 'payment',
                'provider_status' => 'approved',
                'provider_payload' => $result['data'] ?? [],
            ]);
        } elseif (in_array($result['status'] ?? null, [\App\Enums\PaymentIntentStatus::FAILED, \App\Enums\PaymentIntentStatus::CANCELLED], true)) {
            $intent->update([
                'status' => $result['status'],
                'failed_at' => $result['status'] === \App\Enums\PaymentIntentStatus::FAILED ? now() : null,
                'cancelled_at' => $result['status'] === \App\Enums\PaymentIntentStatus::CANCELLED ? now() : null,
                'provider_payment_id' => $result['provider_payment_id'] ?? $intent->provider_payment_id,
                'response_payload' => array_merge($intent->response_payload ?? [], [
                    'charge' => $result,
                ]),
            ]);
        } else {
            $intent->update([
                'status' => $result['status'] ?? \App\Enums\PaymentIntentStatus::PROCESSING,
                'provider_payment_id' => $result['provider_payment_id'] ?? $intent->provider_payment_id,
                'response_payload' => array_merge($intent->response_payload ?? [], [
                    'charge' => $result,
                ]),
            ]);
        }

        $fresh = $intent->fresh(['paymentGateway']);

        return response()->json([
            'data' => [
                'order_id' => $order->id,
                'order_number' => $order->order_number,
                'status' => $order->fresh()->status,
                'payment_status' => $order->fresh()->payment_status,
                'pending_order_url' => route('storefront.pending-order.show', ['order' => $order->id]),
                'payment_intent' => $this->mapStorefrontPaymentIntent($fresh),
                'message' => ($result['status'] ?? null) === \App\Enums\PaymentIntentStatus::APPROVED
                    ? 'El pago fue aprobado.'
                    : ($result['message'] ?? 'Mercado Pago recibio la operacion.'),
            ],
        ]);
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

    private function validateReceiptData(string $receiptType, string $documentType, string $documentNumber, ?string $businessName): void
    {
        if ($receiptType !== ReceiptType::FACTURA) {
            return;
        }

        $errors = [];

        if ($documentType !== Customer::DOCUMENT_TYPE_RUC) {
            $errors['document_type'][] = 'La factura requiere RUC.';
        }

        if (! preg_match('/^\d{11}$/', $documentNumber)) {
            $errors['document_number'][] = 'La factura requiere un RUC valido de 11 digitos.';
        }

        if (! filled($businessName)) {
            $errors['business_name'][] = 'La factura requiere razon social.';
        }

        if ($errors !== []) {
            throw ValidationException::withMessages($errors);
        }
    }

    private function currentCustomerAccount(): ?CustomerAccount
    {
        /** @var CustomerAccount|null $account */
        $account = auth('customer')->user();

        return $account;
    }

    private function validationResponse(string $message, string $code, string $field): JsonResponse
    {
        return response()->json([
            'message' => $message,
            'code' => $code,
            'errors' => [
                $field => [$message],
            ],
        ], 422);
    }

    private function rememberPendingOrder(Request $request, Order $order): void
    {
        $existing = collect($request->session()->get('storefront_pending_order_ids', []))
            ->map(fn ($value) => (int) $value)
            ->push($order->id)
            ->unique()
            ->values()
            ->all();

        $request->session()->put('storefront_pending_order_ids', $existing);
    }

    private function ensureStorefrontOrderAccess(Request $request, Order $order): void
    {
        $account = $this->currentCustomerAccount();
        $sessionOrders = collect($request->session()->get('storefront_pending_order_ids', []))
            ->map(fn ($value) => (int) $value);

        $allowed = ($account && $account->customer_id === $order->customer_id)
            || $sessionOrders->contains($order->id);

        abort_unless($allowed, 404);
    }

    private function mapPendingOrder(Order $order): array
    {
        $latestIntent = $order->paymentIntents
            ->sortByDesc('id')
            ->first();

        return [
            'id' => $order->id,
            'order_number' => $order->order_number,
            'status' => $order->status,
            'payment_status' => $order->payment_status,
            'currency' => $order->currency ?: 'PEN',
            'buyer_email' => $order->customer?->email,
            'total' => (float) $order->total,
            'receipt_type' => $order->receipt_type,
            'ordered_at' => $order->ordered_at?->toIso8601String(),
            'cancelled_at' => $order->cancelled_at?->toIso8601String(),
            'can_retry_payment' => $order->status === Order::STATUS_PENDING_PAYMENT && $order->cancelled_at === null,
            'electronic_documents' => $order->electronicDocuments->map(fn ($document) => [
                'id' => $document->id,
                'full_number' => $document->full_number,
                'document_type' => $document->document_type,
                'status' => $document->status,
                'sunat_status' => $document->sunat_status,
            ])->values(),
            'items' => $order->orderItems->map(fn ($item) => [
                'id' => $item->id,
                'product_name' => $item->product_name,
                'quantity' => (int) $item->quantity,
                'total' => (float) $item->total,
            ])->values(),
            'latest_payment_intent' => $latestIntent ? [
                ...$this->mapStorefrontPaymentIntent($latestIntent),
            ] : null,
        ];
    }

    private function mapStorefrontPaymentIntent(\App\Models\PaymentIntent $intent): array
    {
        $data = $intent->response_payload['data'] ?? [];

        return [
            'id' => $intent->id,
            'status' => $intent->status,
            'gateway' => $intent->paymentGateway?->name,
            'gateway_code' => $intent->paymentGateway?->code,
            'checkout_url' => $intent->response_payload['checkout_url'] ?? null,
            'checkout' => $data['culqi'] ?? null,
            'public_key' => $data['public_key'] ?? null,
            'preference_id' => $data['preference_id'] ?? null,
            'sandbox' => $data['sandbox'] ?? false,
            'session_token' => $data['session_token'] ?? null,
            'merchant_code' => $data['merchant_code'] ?? null,
            'transaction_id' => $data['transaction_id'] ?? null,
            'key_rsa' => $data['key_rsa'] ?? null,
            'expires_at' => $intent->expires_at?->toIso8601String(),
        ];
    }
}
