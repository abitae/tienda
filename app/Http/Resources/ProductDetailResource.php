<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductDetailResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $base = (new ProductResource($this->resource))->toArray($request);

        return array_merge($base, [
            'description' => $this->description,
            'weight' => $this->weight !== null ? (float) $this->weight : null,
            'length' => $this->length !== null ? (float) $this->length : null,
            'width' => $this->width !== null ? (float) $this->width : null,
            'height' => $this->height !== null ? (float) $this->height : null,
            'track_stock' => $this->track_stock,
            'allow_backorders' => $this->allow_backorders,
            'requires_shipping' => $this->requires_shipping,
            'seo_title' => $this->seo_title,
            'seo_description' => $this->seo_description,
            'has_images' => $this->relationLoaded('images') ? $this->images->isNotEmpty() : $this->images()->exists(),
        ]);
    }
}
