<?php

namespace App\Contracts\Payments;

use App\Models\Order;
use App\Models\Payment;
use App\Models\CompanyPaymentGateway;
use App\Models\PaymentGateway;

interface PaymentGatewayInterface
{
    /**
     * Create a payment intent (server-side charge / tokenization flow).
     * Returns ['success' => bool, 'reference' => ?string, 'status' => string, 'checkout_url' => ?string, 'data' => array, 'message' => ?string]
     */
    public function createPaymentIntent(Order $order, CompanyPaymentGateway $config, array $payload = []): array;

    /**
     * Create a checkout session (redirect to provider's hosted page).
     * Returns ['success' => bool, 'reference' => ?string, 'status' => string, 'checkout_url' => ?string, 'data' => array, 'message' => ?string]
     */
    public function createCheckout(Order $order, CompanyPaymentGateway $config, array $payload = []): array;

    /**
     * Get current status from provider.
     * Returns ['success' => bool, 'status' => string, 'reference' => ?string, 'data' => array, 'message' => ?string]
     */
    public function getPaymentStatus(string $reference, CompanyPaymentGateway $config): array;

    /**
     * Handle incoming webhook. Validate signature and return action data.
     * Returns ['success' => bool, 'action' => string (e.g. 'approve_intent'), 'reference' => ?string, 'intent_id' => ?int, 'data' => array, 'message' => ?string]
     */
    public function handleWebhook(array $headers, array $payload, PaymentGateway $gateway): array;

    /**
     * Refund a payment (full or partial).
     * Returns ['success' => bool, 'refund_id' => ?string, 'status' => string, 'data' => array, 'message' => ?string]
     */
    public function refund(Payment $payment, CompanyPaymentGateway $config, ?float $amount = null): array;
}
