<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Web\Concerns\BuildsStorefrontProps;
use App\Models\Address;
use App\Models\Customer;
use App\Models\CustomerAccount;
use App\Models\Order;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class StorefrontAccountController extends Controller
{
    use BuildsStorefrontProps;

    public function dashboard(): Response
    {
        $company = $this->resolveStorefrontCompany();
        $customer = $this->currentCustomer();
        $recentOrders = Order::query()
            ->where('customer_id', $customer->id)
            ->with(['paymentIntents.paymentGateway'])
            ->latest('ordered_at')
            ->take(5)
            ->get();

        return Inertia::render('storefront/account/dashboard', array_merge(
            $this->baseStorefrontProps($company),
            [
                'summary' => [
                    'orders_count' => Order::query()->where('customer_id', $customer->id)->count(),
                    'addresses_count' => Address::query()->where('customer_id', $customer->id)->count(),
                ],
                'recentOrders' => $recentOrders->map(fn (Order $order) => $this->mapOrderSummary($order))->values(),
            ]
        ));
    }

    public function profile(): Response
    {
        $company = $this->resolveStorefrontCompany();
        $customer = $this->currentCustomer();

        return Inertia::render('storefront/account/profile', array_merge(
            $this->baseStorefrontProps($company),
            [
                'profile' => $this->mapCustomerProfile($customer),
            ]
        ));
    }

    public function updateProfile(Request $request): RedirectResponse
    {
        $customer = $this->currentCustomer();
        $account = $this->currentAccount();

        $payload = $request->validate([
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['nullable', 'string', 'max:100'],
            'business_name' => ['nullable', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:150', Rule::unique('customer_accounts', 'email')->where(fn ($query) => $query->where('company_id', $account->company_id))->ignore($account->id)],
            'phone' => ['nullable', 'string', 'max:30'],
            'document_type' => ['nullable', 'string', 'max:20'],
            'document_number' => ['nullable', 'string', 'max:30'],
        ]);

        DB::transaction(function () use ($customer, $account, $payload) {
            $customer->update([
                'first_name' => $payload['first_name'],
                'last_name' => $payload['last_name'] ?: '-',
                'business_name' => $payload['business_name'] ?? null,
                'email' => $payload['email'],
                'phone' => $payload['phone'] ?? null,
                'document_type' => $payload['document_type'] ?: $customer->document_type,
                'document_number' => $payload['document_number'] ?: $customer->document_number,
            ]);

            $account->update([
                'email' => $payload['email'],
            ]);
        });

        return back()->with('success', 'Tu perfil fue actualizado.');
    }

    public function addresses(): Response
    {
        $company = $this->resolveStorefrontCompany();
        $customer = $this->currentCustomer();
        $addresses = Address::query()
            ->where('customer_id', $customer->id)
            ->orderByDesc('is_default')
            ->latest('id')
            ->get();

        return Inertia::render('storefront/account/addresses', array_merge(
            $this->baseStorefrontProps($company),
            [
                'addresses' => $addresses->map(fn (Address $address) => $this->mapAddress($address))->values(),
            ]
        ));
    }

    public function storeAddress(Request $request): RedirectResponse
    {
        $customer = $this->currentCustomer();
        $payload = $this->validateAddress($request);

        DB::transaction(function () use ($customer, $payload) {
            if ($payload['is_default'] ?? false) {
                Address::query()->where('customer_id', $customer->id)->update(['is_default' => false]);
            }

            Address::query()->create([
                ...$payload,
                'company_id' => $customer->company_id,
                'customer_id' => $customer->id,
            ]);
        });

        return back()->with('success', 'La direccion fue registrada.');
    }

    public function updateAddress(Request $request, int $addressId): RedirectResponse
    {
        $customer = $this->currentCustomer();
        $address = Address::query()->where('customer_id', $customer->id)->findOrFail($addressId);
        $payload = $this->validateAddress($request);

        DB::transaction(function () use ($customer, $address, $payload) {
            if ($payload['is_default'] ?? false) {
                Address::query()->where('customer_id', $customer->id)->whereKeyNot($address->id)->update(['is_default' => false]);
            }

            $address->update($payload);
        });

        return back()->with('success', 'La direccion fue actualizada.');
    }

    public function destroyAddress(int $addressId): RedirectResponse
    {
        $customer = $this->currentCustomer();
        $address = Address::query()->where('customer_id', $customer->id)->findOrFail($addressId);
        $address->delete();

        return back()->with('success', 'La direccion fue eliminada.');
    }

    public function orders(): Response
    {
        $company = $this->resolveStorefrontCompany();
        $customer = $this->currentCustomer();
        $orders = Order::query()
            ->where('customer_id', $customer->id)
            ->with(['salesNote', 'electronicDocuments', 'paymentIntents.paymentGateway'])
            ->latest('ordered_at')
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('storefront/account/orders/index', array_merge(
            $this->baseStorefrontProps($company),
            [
                'orders' => $orders->getCollection()->map(fn (Order $order) => $this->mapOrderSummary($order))->values(),
                'pagination' => [
                    'current_page' => $orders->currentPage(),
                    'last_page' => $orders->lastPage(),
                    'total' => $orders->total(),
                ],
            ]
        ));
    }

    public function order(int $orderId): Response
    {
        $company = $this->resolveStorefrontCompany();
        $customer = $this->currentCustomer();
        $order = Order::query()
            ->where('customer_id', $customer->id)
            ->with(['orderItems', 'salesNote', 'electronicDocuments', 'paymentIntents.paymentGateway'])
            ->findOrFail($orderId);

        return Inertia::render('storefront/account/orders/show', array_merge(
            $this->baseStorefrontProps($company),
            [
                'order' => [
                    ...$this->mapOrderSummary($order),
                    'shipping_address' => $order->shipping_address_text,
                    'billing_address' => $order->billing_address_text,
                    'items' => $order->orderItems->map(fn ($item) => [
                        'id' => $item->id,
                        'product_name' => $item->product_name,
                        'product_sku' => $item->product_sku,
                        'quantity' => (int) $item->quantity,
                        'unit_price' => (float) $item->unit_price,
                        'total' => (float) $item->total,
                    ])->values(),
                ],
            ]
        ));
    }

    private function currentAccount(): CustomerAccount
    {
        /** @var CustomerAccount $account */
        $account = auth('customer')->user();

        return $account;
    }

    private function currentCustomer(): Customer
    {
        return $this->currentAccount()->customer()->firstOrFail();
    }

    private function validateAddress(Request $request): array
    {
        return $request->validate([
            'type' => ['required', 'string', Rule::in([Address::TYPE_SHIPPING, Address::TYPE_BILLING, Address::TYPE_PERSONAL])],
            'recipient_name' => ['required', 'string', 'max:150'],
            'phone' => ['nullable', 'string', 'max:50'],
            'country' => ['nullable', 'string', 'max:100'],
            'state' => ['nullable', 'string', 'max:100'],
            'city' => ['nullable', 'string', 'max:100'],
            'district' => ['nullable', 'string', 'max:100'],
            'address_line_1' => ['required', 'string', 'max:255'],
            'address_line_2' => ['nullable', 'string', 'max:255'],
            'reference' => ['nullable', 'string', 'max:255'],
            'postal_code' => ['nullable', 'string', 'max:30'],
            'is_default' => ['nullable', 'boolean'],
        ]);
    }

    private function mapCustomerProfile(Customer $customer): array
    {
        return [
            'first_name' => $customer->first_name,
            'last_name' => $customer->last_name,
            'business_name' => $customer->business_name,
            'email' => $customer->email,
            'phone' => $customer->phone,
            'document_type' => $customer->document_type,
            'document_number' => $customer->document_number,
        ];
    }

    private function mapAddress(Address $address): array
    {
        return [
            'id' => $address->id,
            'type' => $address->type,
            'recipient_name' => $address->recipient_name,
            'phone' => $address->phone,
            'country' => $address->country,
            'state' => $address->state,
            'city' => $address->city,
            'district' => $address->district,
            'address_line_1' => $address->address_line_1,
            'address_line_2' => $address->address_line_2,
            'reference' => $address->reference,
            'postal_code' => $address->postal_code,
            'is_default' => (bool) $address->is_default,
        ];
    }

    private function mapOrderSummary(Order $order): array
    {
        return [
            'id' => $order->id,
            'order_number' => $order->order_number,
            'status' => $order->status,
            'payment_status' => $order->payment_status,
            'total' => (float) $order->total,
            'ordered_at' => $order->ordered_at?->toIso8601String(),
            'sales_note' => $order->salesNote?->full_number,
            'can_retry_payment' => $order->status === Order::STATUS_PENDING_PAYMENT && $order->cancelled_at === null,
            'pending_payment_url' => route('storefront.pending-order.show', ['order' => $order->id]),
            'latest_payment_intent' => optional($order->paymentIntents->sortByDesc('id')->first(), function ($intent) {
                return [
                    'id' => $intent->id,
                    'status' => $intent->status,
                    'gateway' => $intent->paymentGateway?->name,
                    'gateway_code' => $intent->paymentGateway?->code,
                    'checkout_url' => $intent->response_payload['checkout_url'] ?? null,
                    'checkout' => $intent->response_payload['data']['culqi'] ?? null,
                    'expires_at' => $intent->expires_at?->toIso8601String(),
                ];
            }),
            'electronic_documents' => $order->electronicDocuments->map(fn ($document) => [
                'id' => $document->id,
                'full_number' => $document->full_number,
                'document_type' => $document->document_type,
                'status' => $document->status,
                'sunat_status' => $document->sunat_status,
            ])->values(),
        ];
    }
}
