<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\ShipmentGuide\StoreShipmentGuideRequest;
use App\Http\Resources\ShipmentGuideResource;
use App\Jobs\IssueShipmentGuideJob;
use App\Models\Order;
use App\Models\ShipmentGuide;
use App\Services\ShipmentGuideService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ShipmentGuideController extends Controller
{
    public function __construct(
        private ShipmentGuideService $shipmentGuideService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $this->authorize('viewAny', ShipmentGuide::class);
        $query = ShipmentGuide::query()->forUser($request->user())->with(['order', 'items']);

        if ($request->filled('order_id')) {
            $query->where('order_id', $request->integer('order_id'));
        }
        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        return ApiResponse::success(ShipmentGuideResource::collection($query->latest()->paginate($request->integer('per_page', 15))), 'OK', 200);
    }

    public function store(StoreShipmentGuideRequest $request, Order $order): JsonResponse
    {
        $this->authorize('view', $order);
        $guide = $this->shipmentGuideService->createForOrder($order, $request->validated());
        if ($request->boolean('issue_now', true)) {
            IssueShipmentGuideJob::dispatch($guide->id);
        }

        return ApiResponse::success(new ShipmentGuideResource($guide), 'Shipment guide queued', 201);
    }

    public function show(ShipmentGuide $shipment_guide): JsonResponse
    {
        $this->authorize('view', $shipment_guide);

        return ApiResponse::success(new ShipmentGuideResource($shipment_guide->load(['order', 'items'])), 'OK', 200);
    }

    public function retry(ShipmentGuide $shipment_guide): JsonResponse
    {
        $this->authorize('update', $shipment_guide);
        $guide = $this->shipmentGuideService->retry($shipment_guide);
        IssueShipmentGuideJob::dispatch($guide->id);

        return ApiResponse::success(new ShipmentGuideResource($guide), 'Shipment guide re-queued', 200);
    }

    public function xml(ShipmentGuide $shipment_guide): BinaryFileResponse
    {
        $this->authorize('view', $shipment_guide);

        return response()->download(Storage::disk(config('einvoice.storage_disk'))->path($shipment_guide->xml_signed_path), $shipment_guide->full_number.'.xml');
    }

    public function cdr(ShipmentGuide $shipment_guide): BinaryFileResponse
    {
        $this->authorize('view', $shipment_guide);

        return response()->download(Storage::disk(config('einvoice.storage_disk'))->path($shipment_guide->cdr_zip_path), 'R-'.$shipment_guide->full_number.'.zip');
    }

    public function pdf(ShipmentGuide $shipment_guide): BinaryFileResponse
    {
        $this->authorize('view', $shipment_guide);

        return response()->download(Storage::disk(config('einvoice.storage_disk'))->path($shipment_guide->pdf_path), $shipment_guide->full_number.'.pdf');
    }
}
