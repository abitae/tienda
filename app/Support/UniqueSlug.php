<?php

namespace App\Support;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

/**
 * Resuelve slug o identificador único por company_id (evita duplicados).
 */
final class UniqueSlug
{
    /**
     * @param  class-string<Model>  $modelClass  Modelo con company_id y columna única.
     */
    public static function resolve(
        string $modelClass,
        string $column,
        string $value,
        int $companyId,
        ?int $excludeId = null,
        bool $slugify = true
    ): string {
        $base = $slugify ? Str::slug($value) : trim($value);
        $current = $base;
        $n = 0;

        while (true) {
            $query = $modelClass::where('company_id', $companyId)->where($column, $current);
            if ($excludeId !== null) {
                $query->where('id', '!=', $excludeId);
            }
            if (! $query->exists()) {
                return $current;
            }
            $current = $base.'-'.(++$n);
        }
    }
}
