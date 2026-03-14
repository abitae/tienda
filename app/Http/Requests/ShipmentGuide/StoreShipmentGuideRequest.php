<?php

namespace App\Http\Requests\ShipmentGuide;

use Illuminate\Foundation\Http\FormRequest;

class StoreShipmentGuideRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user();
    }

    public function rules(): array
    {
        return [
            'transfer_date' => ['nullable', 'date'],
            'transfer_reason_code' => ['nullable', 'string', 'max:4'],
            'transfer_reason_description' => ['nullable', 'string', 'max:255'],
            'transport_mode' => ['nullable', 'string', 'max:4'],
            'gross_weight' => ['nullable', 'numeric', 'min:0.01'],
            'weight_unit' => ['nullable', 'string', 'max:10'],
            'package_count' => ['nullable', 'integer', 'min:1'],
            'arrival_ubigeo' => ['nullable', 'string', 'max:10'],
            'arrival_address' => ['required', 'string', 'max:255'],
            'departure_ubigeo' => ['nullable', 'string', 'max:10'],
            'departure_address' => ['nullable', 'string', 'max:255'],
            'transportist_document_type' => ['nullable', 'string', 'max:20'],
            'transportist_document_number' => ['nullable', 'string', 'max:50'],
            'transportist_name' => ['nullable', 'string', 'max:255'],
            'transportist_mtc' => ['nullable', 'string', 'max:50'],
            'vehicle_plate' => ['nullable', 'string', 'max:20'],
            'driver_document_type' => ['nullable', 'string', 'max:20'],
            'driver_document_number' => ['nullable', 'string', 'max:50'],
            'issue_now' => ['nullable', 'boolean'],
        ];
    }
}
