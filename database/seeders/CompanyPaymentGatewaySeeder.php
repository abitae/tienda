<?php

namespace Database\Seeders;

use App\Enums\PaymentGatewayCode;
use App\Enums\PaymentGatewayEnvironment;
use App\Models\Company;
use App\Models\CompanyPaymentGateway;
use App\Models\PaymentGateway;
use Illuminate\Database\Seeder;

class CompanyPaymentGatewaySeeder extends Seeder
{
    public function run(): void
    {
        $company = Company::where('tax_id', '20100000001')->first();
        if (! $company) {
            return;
        }

        $culqi = PaymentGateway::where('code', PaymentGatewayCode::CULQI)->first();
        if ($culqi) {
            CompanyPaymentGateway::firstOrCreate(
                [
                    'company_id' => $company->id,
                    'payment_gateway_id' => $culqi->id,
                ],
                [
                    'environment' => PaymentGatewayEnvironment::SANDBOX,
                    'public_key' => 'pk_test_demo_culqi_key',
                    'secret_key' => 'sk_test_demo_culqi_secret',
                    'is_enabled' => true,
                    'is_default' => true,
                ]
            );
        }

        $izipay = PaymentGateway::where('code', PaymentGatewayCode::IZIPAY)->first();
        if ($izipay) {
            CompanyPaymentGateway::firstOrCreate(
                [
                    'company_id' => $company->id,
                    'payment_gateway_id' => $izipay->id,
                ],
                [
                    'environment' => PaymentGatewayEnvironment::SANDBOX,
                    'merchant_code' => 'DEMO_MERCHANT',
                    'api_key' => 'demo_api_key_izipay',
                    'hash_key' => 'demo_hash_key',
                    'is_enabled' => true,
                    'is_default' => false,
                ]
            );
        }
    }
}
