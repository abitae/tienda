<?php

namespace App\Services\Payments;

use Culqi\Culqi;

class CulqiSdkFactory
{
    public function make(string $secretKey): object
    {
        return new Culqi([
            'api_key' => $secretKey,
        ]);
    }
}
