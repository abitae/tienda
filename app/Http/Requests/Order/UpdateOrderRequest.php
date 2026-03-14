<?php

namespace App\Http\Requests\Order;

use Illuminate\Foundation\Http\FormRequest;

class UpdateOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('update', $this->route('order')) ?? false;
    }

    public function rules(): array
    {
        return [
            'status' => ['sometimes', 'string', 'in:pending,pending_payment,confirmed,processing,shipped,delivered,cancelled'],
            'payment_status' => ['sometimes', 'string', 'in:pending,partially_paid,paid,refunded'],
            'fulfillment_status' => ['sometimes', 'string', 'in:pending,processing,shipped,delivered'],
            'notes' => ['nullable', 'string'],
            'internal_notes' => ['nullable', 'string'],
        ];
    }
}
