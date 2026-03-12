<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductStockResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'company_id' => $this->company_id,
            'branch_id' => $this->branch_id,
            'product_id' => $this->product_id,
            'stock' => $this->stock,
            'reserved_stock' => $this->reserved_stock,
            'available_quantity' => $this->available_quantity,
            'min_stock' => $this->min_stock,
            'max_stock' => $this->max_stock,
            'location' => $this->location,
            'is_available' => $this->is_available,
            'product' => $this->whenLoaded('product', fn () => new ProductResource($this->product)),
            'branch' => $this->whenLoaded('branch', fn () => new BranchResource($this->branch)),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
