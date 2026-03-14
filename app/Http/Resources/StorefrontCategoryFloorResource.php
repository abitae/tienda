<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class StorefrontCategoryFloorResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'company_id' => $this->company_id,
            'category_id' => $this->category_id,
            'banner_id' => $this->banner_id,
            'title_override' => $this->title_override,
            'product_source' => $this->product_source,
            'product_limit' => $this->product_limit,
            'is_active' => $this->is_active,
            'sort_order' => $this->sort_order,
            'category' => $this->whenLoaded('category', fn () => new CategoryResource($this->category)),
            'banner' => $this->whenLoaded('banner', fn () => new StorefrontBannerResource($this->banner)),
        ];
    }
}
