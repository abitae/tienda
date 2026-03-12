<?php

namespace App\Services;

use App\Models\Product;
use App\Models\ProductStock;
use App\Models\StockMovement;
use App\Models\User;
use App\Support\CompanyContext;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class InventoryService
{
    public function listStocks(User $user, ?int $branchId = null): LengthAwarePaginator|Collection
    {
        $query = ProductStock::query()
            ->forUser($user)
            ->with(['product', 'branch'])
            ->orderBy('product_id');

        if ($branchId !== null) {
            $query->forBranch($branchId);
        }

        return $query->paginate(request()->integer('per_page', 15));
    }

    /**
     * Products with stock in the given branch.
     */
    public function productsForBranch(int $branchId, User $user): LengthAwarePaginator
    {
        return Product::query()
            ->forUser($user)
            ->with(['category'])
            ->whereHas('productStocks', fn ($q) => $q->where('branch_id', $branchId))
            ->orderBy('name')
            ->paginate(request()->integer('per_page', 15));
    }

    public function storeStock(array $data, User $user): ProductStock
    {
        $product = Product::findOrFail($data['product_id']);
        $data['company_id'] = CompanyContext::resolveCompanyId($user, $data['company_id'] ?? null) ?? $product->company_id;
        if ($data['company_id'] !== $product->company_id) {
            throw new \InvalidArgumentException('Product does not belong to the given company.');
        }

        return ProductStock::create($data);
    }

    public function updateStock(ProductStock $productStock, array $data): ProductStock
    {
        $stock = $data['stock'] ?? $productStock->stock;
        $reserved = $data['reserved_stock'] ?? $productStock->reserved_stock;
        if ($reserved > $stock) {
            throw new \InvalidArgumentException('reserved_stock cannot exceed stock.');
        }

        $productStock->update($data);

        return $productStock->fresh(['product', 'branch']);
    }

    /**
     * Adjust stock and register movement. Quantity: positive = add, negative = subtract.
     * Type: in, out, sale, adjustment.
     */
    public function adjustStock(
        ProductStock $productStock,
        string $type,
        int $quantity,
        ?string $notes,
        ?User $user,
        ?string $referenceType = null,
        ?int $referenceId = null
    ): ProductStock {
        if (! in_array($type, [StockMovement::TYPE_IN, StockMovement::TYPE_OUT, StockMovement::TYPE_SALE, StockMovement::TYPE_RETURN, StockMovement::TYPE_ADJUSTMENT], true)) {
            throw new \InvalidArgumentException('Invalid movement type for adjustStock.');
        }

        return DB::transaction(function () use ($productStock, $type, $quantity, $notes, $user, $referenceType, $referenceId) {
            $previous = $productStock->stock;
            $delta = in_array($type, [StockMovement::TYPE_OUT, StockMovement::TYPE_SALE], true) ? -abs($quantity) : (int) $quantity;
            $newStock = max(0, $previous + $delta);
            $productStock->update(['stock' => $newStock]);

            $this->recordMovement(
                companyId: $productStock->company_id,
                branchId: $productStock->branch_id,
                productId: $productStock->product_id,
                type: $type,
                quantity: $delta,
                previousStock: $previous,
                newStock: $newStock,
                referenceType: $referenceType,
                referenceId: $referenceId,
                notes: $notes,
                userId: $user?->id
            );

            return $productStock->fresh();
        });
    }

    public function recordMovement(
        int $companyId,
        int $branchId,
        int $productId,
        string $type,
        int $quantity,
        int $previousStock,
        int $newStock,
        ?string $referenceType = null,
        ?int $referenceId = null,
        ?string $notes = null,
        ?int $userId = null
    ): StockMovement {
        return StockMovement::create([
            'company_id' => $companyId,
            'branch_id' => $branchId,
            'product_id' => $productId,
            'type' => $type,
            'quantity' => $quantity,
            'previous_stock' => $previousStock,
            'new_stock' => $newStock,
            'reference_type' => $referenceType,
            'reference_id' => $referenceId,
            'notes' => $notes,
            'user_id' => $userId,
        ]);
    }

    public function listMovements(User $user, ?int $branchId = null, ?int $productId = null): LengthAwarePaginator
    {
        $query = StockMovement::query()
            ->forUser($user)
            ->with(['product', 'user'])
            ->orderByDesc('created_at');

        if ($branchId !== null) {
            $query->forBranch($branchId);
        }
        if ($productId !== null) {
            $query->where('product_id', $productId);
        }

        return $query->paginate(request()->integer('per_page', 15));
    }
}
