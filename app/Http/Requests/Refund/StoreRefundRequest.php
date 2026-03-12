<?php

namespace App\Http\Requests\Refund;

use App\Models\Payment;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreRefundRequest extends FormRequest
{
    public function authorize(): bool
    {
        $payment = $this->route('payment');
        return $this->user()?->can('refund', $payment) ?? false;
    }

    public function rules(): array
    {
        $payment = $this->route('payment');
        $maxAmount = $payment instanceof Payment ? (float) $payment->amount : 0;

        return [
            'amount' => [
                'nullable',
                'numeric',
                'min:0.01',
                'max:' . $maxAmount,
            ],
        ];
    }
}
