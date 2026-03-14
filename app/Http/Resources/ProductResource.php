<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'company_id' => $this->company_id,
            'category_id' => $this->category_id,
            'name' => $this->name,
            'slug' => $this->slug,
            'short_description' => $this->short_description,
            'sku' => $this->sku,
            'barcode' => $this->barcode,
            'brand_id' => $this->brand_id,
            'brand' => $this->brand,
            'brand_entity' => $this->whenLoaded('brandEntity', fn () => [
                'id' => $this->brandEntity?->id,
                'name' => $this->brandEntity?->name,
                'slug' => $this->brandEntity?->slug,
                'logo' => $this->brandEntity?->logo,
            ]),
            'sunat_unit_code' => $this->sunat_unit_code,
            'sunat_product_code' => $this->sunat_product_code,
            'price' => (float) $this->price,
            'sale_price' => $this->sale_price !== null ? (float) $this->sale_price : null,
            'cost_price' => $this->cost_price !== null ? (float) $this->cost_price : null,
            'tax_rate' => (float) $this->tax_rate,
            'affectation_igv_code' => $this->affectation_igv_code,
            'is_active' => $this->is_active,
            'featured' => $this->featured,
            'status' => $this->status,
            'category' => $this->whenLoaded('category', fn () => new CategoryResource($this->category)),
            'tags' => $this->whenLoaded('tags', fn () => TagResource::collection($this->tags)),
            'images' => $this->whenLoaded('images', fn () => ProductImageResource::collection($this->images)),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
