<?php

namespace Database\Seeders;

use App\Models\Branch;
use App\Models\Company;
use App\Models\CompanyPaymentGateway;
use App\Models\BranchPaymentGateway;
use Illuminate\Database\Seeder;

class BranchPaymentGatewaySeeder extends Seeder
{
    public function run(): void
    {
        $company = Company::where('tax_id', '20100000001')->first();
        if (! $company) {
            return;
        }

        $branches = Branch::where('company_id', $company->id)->get();
        if ($branches->isEmpty()) {
            return;
        }

        $companyGateways = CompanyPaymentGateway::where('company_id', $company->id)->get();
        foreach ($branches as $branchIndex => $branch) {
            foreach ($companyGateways as $index => $cpg) {
                BranchPaymentGateway::firstOrCreate(
                    [
                        'company_id' => $company->id,
                        'branch_id' => $branch->id,
                        'company_payment_gateway_id' => $cpg->id,
                    ],
                    [
                        'payment_gateway_id' => $cpg->payment_gateway_id,
                        'is_enabled' => true,
                        'is_default' => $branchIndex === 0 && $index === 0,
                    ]
                );
            }
        }
    }
}
