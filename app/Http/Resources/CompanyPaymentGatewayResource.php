<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CompanyPaymentGatewayResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $publicKey = $this->public_key;
        $showRoute = $request->routeIs('*.show');
        $gatewayCode = $this->paymentGateway?->code;
        $extraConfig = $this->normalizeExtraConfig();
        $credentialsStatus = [
            'public_key' => filled($this->public_key),
            'secret_key' => filled($this->secret_key),
            'access_token' => filled($this->access_token),
            'api_key' => filled($this->api_key),
            'merchant_code' => filled($this->merchant_code),
            'hash_key' => filled($this->hash_key),
            'webhook_secret' => filled($this->webhook_secret),
        ];

        return [
            'id' => $this->id,
            'company_id' => $this->company_id,
            'payment_gateway_id' => $this->payment_gateway_id,
            'payment_gateway' => $this->whenLoaded('paymentGateway', fn () => new PaymentGatewayResource($this->paymentGateway)),
            'payment_gateway_code' => $gatewayCode,
            'environment' => $this->environment,
            'public_key' => $showRoute ? $publicKey : $this->maskValue($publicKey, 7),
            'secret_key' => null,
            'access_token' => null,
            'api_key' => null,
            'merchant_code' => $showRoute ? $this->merchant_code : $this->maskValue($this->merchant_code, 4),
            'hash_key' => null,
            'webhook_url' => $this->webhook_url,
            'webhook_secret' => $showRoute ? $this->webhook_secret : null,
            'extra_config' => $extraConfig,
            'credentials_status' => $credentialsStatus,
            'configured_credentials_count' => count(array_filter($credentialsStatus)),
            'provider_settings' => [
                'integration_mode' => $extraConfig['integration_mode'],
                'currency' => $extraConfig['currency'],
                'payment_methods' => $extraConfig['payment_methods'],
                'installments_enabled' => $extraConfig['installments_enabled'],
                'installments_max' => $extraConfig['installments_max'],
                'commerce_name' => $extraConfig['commerce_name'],
                'success_url' => $extraConfig['success_url'],
                'pending_url' => $extraConfig['pending_url'],
                'rsa_id' => $extraConfig['rsa_id'],
                'rsa_public_key_configured' => filled($extraConfig['rsa_public_key']),
                'embed_checkout' => $extraConfig['embed_checkout'],
                'appearance' => $extraConfig['appearance'],
            ],
            'is_enabled' => $this->is_enabled,
            'is_default' => $this->is_default,
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }

    private function maskValue(?string $value, int $visible = 4): ?string
    {
        if (! filled($value)) {
            return null;
        }

        return substr($value, 0, $visible) . '***';
    }

    private function normalizeExtraConfig(): array
    {
        $config = is_array($this->extra_config) ? $this->extra_config : [];

        return [
            'integration_mode' => $config['integration_mode'] ?? null,
            'currency' => $config['currency'] ?? null,
            'payment_methods' => array_values(array_filter((array) ($config['payment_methods'] ?? []))),
            'installments_enabled' => (bool) ($config['installments_enabled'] ?? false),
            'installments_max' => $config['installments_max'] ?? 0,
            'commerce_name' => $config['commerce_name'] ?? null,
            'success_url' => $config['success_url'] ?? null,
            'pending_url' => $config['pending_url'] ?? null,
            'rsa_id' => $config['rsa_id'] ?? null,
            'rsa_public_key' => $config['rsa_public_key'] ?? null,
            'embed_checkout' => (bool) ($config['embed_checkout'] ?? true),
            'appearance' => [
                'theme' => data_get($config, 'appearance.theme', 'default'),
                'menu_type' => data_get($config, 'appearance.menu_type', 'sidebar'),
                'button_card_pay_text' => data_get($config, 'appearance.button_card_pay_text'),
                'logo_url' => data_get($config, 'appearance.logo_url'),
                'show_culqi_logo' => (bool) data_get($config, 'appearance.show_culqi_logo', true),
                'show_banner' => (bool) data_get($config, 'appearance.show_banner', true),
                'show_tool_bar_amount' => (bool) data_get($config, 'appearance.show_tool_bar_amount', true),
                'show_email' => (bool) data_get($config, 'appearance.show_email', true),
            ],
        ];
    }
}
