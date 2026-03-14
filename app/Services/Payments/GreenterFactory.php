<?php

namespace App\Services\Payments;

use App\Models\Company;
use Greenter\See;
use Greenter\Ws\Services\SunatEndpoints;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

class GreenterFactory
{
    public function make(Company $company): See
    {
        $config = $company->einvoiceConfig;
        if (! $config || ! $config->is_active) {
            throw new RuntimeException('E-invoice config is missing or inactive.');
        }

        if (! $config->sol_user || ! $config->sol_password || ! $config->certificate_path) {
            throw new RuntimeException('E-invoice credentials are incomplete.');
        }

        $certificate = Storage::disk(config('einvoice.storage_disk'))->get($config->certificate_path);

        $see = new See();
        $see->setService($config->environment === 'production'
            ? SunatEndpoints::FE_PRODUCCION
            : SunatEndpoints::FE_BETA);
        $see->setCertificate($certificate);
        $see->setClaveSOL($company->tax_id ?? '', $config->sol_user, $config->sol_password);
        $see->setCachePath(storage_path('app/cache/greenter'));

        return $see;
    }
}
