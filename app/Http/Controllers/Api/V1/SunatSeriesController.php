<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Einvoice\StoreSunatSeriesRequest;
use App\Http\Requests\Einvoice\UpdateSunatSeriesRequest;
use App\Http\Resources\SunatSeriesResource;
use App\Models\SunatSeries;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SunatSeriesController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $this->authorize('viewAny', SunatSeries::class);

        $query = SunatSeries::query()->forUser($request->user());
        if ($request->filled('branch_id')) {
            $query->where('branch_id', $request->integer('branch_id'));
        }
        if ($request->filled('document_type')) {
            $query->where('document_type', $request->string('document_type'));
        }

        return ApiResponse::success(SunatSeriesResource::collection($query->orderBy('series')->get()), 'OK', 200);
    }

    public function store(StoreSunatSeriesRequest $request): JsonResponse
    {
        $series = SunatSeries::create(array_merge($request->validated(), [
            'company_id' => $request->user()->company_id,
        ]));

        return ApiResponse::success(new SunatSeriesResource($series), 'SUNAT series created', 201);
    }

    public function update(UpdateSunatSeriesRequest $request, SunatSeries $sunat_series): JsonResponse
    {
        $this->authorize('update', $sunat_series);
        $sunat_series->update($request->validated());

        return ApiResponse::success(new SunatSeriesResource($sunat_series->fresh()), 'SUNAT series updated', 200);
    }
}
