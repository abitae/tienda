<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CompanyEinvoiceConfig extends Model
{
    protected $fillable = [
        'company_id',
        'environment',
        'sol_user',
        'sol_password',
        'certificate_path',
        'certificate_password',
        'client_id',
        'client_secret',
        'trade_name',
        'fiscal_ubigeo',
        'fiscal_department',
        'fiscal_province',
        'fiscal_district',
        'fiscal_address_line',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'sol_password' => 'encrypted',
            'certificate_password' => 'encrypted',
            'client_secret' => 'encrypted',
            'is_active' => 'boolean',
        ];
    }

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }
}
