<?php

namespace App\Services;

use App\Enums\ShipmentGuideStatus;
use App\Models\Order;
use App\Models\ShipmentGuide;
use App\Models\SunatSeries;
use Greenter\Api;
use Greenter\Model\Client\Client;
use Greenter\Model\Company\Address as GreenterAddress;
use Greenter\Model\Company\Company as GreenterCompany;
use Greenter\Model\Despatch\Despatch;
use Greenter\Model\Despatch\DespatchDetail;
use Greenter\Model\Despatch\Direction;
use Greenter\Model\Despatch\Shipment;
use Greenter\Model\Despatch\Transportist;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

class ShipmentGuideService
{
    public function createForOrder(Order $order, array $payload): ShipmentGuide
    {
        $order->loadMissing(['company.einvoiceConfig', 'branch', 'customer', 'orderItems.product']);
        $series = $this->reserveSeries($order);

        return DB::transaction(function () use ($order, $payload, $series) {
            $guide = ShipmentGuide::create([
                'company_id' => $order->company_id,
                'branch_id' => $order->branch_id,
                'order_id' => $order->id,
                'customer_id' => $order->customer_id,
                'series' => $series['series'],
                'correlative' => $series['correlative'],
                'full_number' => $series['full_number'],
                'status' => ShipmentGuideStatus::QUEUED,
                'issue_date' => now(),
                'transfer_date' => $payload['transfer_date'] ?? now(),
                'transfer_reason_code' => $payload['transfer_reason_code'] ?? '01',
                'transfer_reason_description' => $payload['transfer_reason_description'] ?? 'VENTA',
                'transport_mode' => $payload['transport_mode'] ?? '01',
                'gross_weight' => $payload['gross_weight'] ?? max((float) $order->orderItems->sum('quantity'), 1),
                'weight_unit' => $payload['weight_unit'] ?? 'KGM',
                'package_count' => $payload['package_count'] ?? 1,
                'recipient_name' => $order->customer?->displayName() ?: 'CLIENTE',
                'recipient_document_type' => $order->customer?->document_type,
                'recipient_document_number' => $order->customer?->document_number,
                'departure_ubigeo' => $payload['departure_ubigeo'] ?? $order->company?->einvoiceConfig?->fiscal_ubigeo ?? '150101',
                'departure_address' => $payload['departure_address'] ?? $order->branch?->address ?? $order->company?->address ?? 'SIN DIRECCION',
                'arrival_ubigeo' => $payload['arrival_ubigeo'] ?? '150101',
                'arrival_address' => $payload['arrival_address'],
                'transportist_document_type' => $payload['transportist_document_type'] ?? '6',
                'transportist_document_number' => $payload['transportist_document_number'] ?? $order->company?->tax_id,
                'transportist_name' => $payload['transportist_name'] ?? ($order->company?->legal_name ?: $order->company?->name),
                'transportist_mtc' => $payload['transportist_mtc'] ?? null,
                'vehicle_plate' => $payload['vehicle_plate'] ?? null,
                'driver_document_type' => $payload['driver_document_type'] ?? null,
                'driver_document_number' => $payload['driver_document_number'] ?? null,
            ]);

            foreach ($order->orderItems as $item) {
                $guide->items()->create([
                    'order_item_id' => $item->id,
                    'product_id' => $item->product_id,
                    'sku' => $item->product_sku,
                    'description' => $item->product_name,
                    'sunat_product_code' => $item->product?->sunat_product_code,
                    'unit_code' => $item->product?->sunat_unit_code ?: 'NIU',
                    'quantity' => $item->quantity,
                ]);
            }

            return $guide->fresh(['items']);
        });
    }

    public function submit(ShipmentGuide $guide): ShipmentGuide
    {
        try {
            $api = $this->makeApi($guide->order->company);
            $document = $this->mapGuide($guide->fresh(['company.einvoiceConfig', 'branch', 'customer', 'order', 'items']));
            $result = $api->send($document);
            $xml = $api->getLastXml();

            $updates = [
                'xml_signed_content' => $xml,
                'xml_signed_path' => $this->store($guide, 'xml', 'xml', $xml ?? ''),
            ];

            if (! $result || ! $result->isSuccess()) {
                $error = $result?->getError();
                $guide->update(array_merge($updates, [
                    'status' => ShipmentGuideStatus::REJECTED,
                    'sunat_status' => ShipmentGuideStatus::REJECTED,
                    'sunat_code' => $error?->getCode() ?: 'guide_error',
                    'sunat_description' => $error?->getMessage() ?: 'Shipment guide rejected.',
                    'error_message' => $error?->getMessage(),
                ]));

                return $guide->fresh();
            }

            $ticket = method_exists($result, 'getTicket') ? $result->getTicket() : null;
            if ($ticket) {
                $status = $api->getStatus($ticket);
                if ($status->isSuccess()) {
                    $guide->update(array_merge($updates, [
                        'status' => ShipmentGuideStatus::ACCEPTED,
                        'sunat_status' => ShipmentGuideStatus::ACCEPTED,
                        'sunat_ticket' => $ticket,
                        'cdr_zip_path' => $this->store($guide, 'cdr', 'zip', $status->getCdrZip() ?? ''),
                        'sunat_code' => $status->getCdrResponse()?->getCode(),
                        'sunat_description' => $status->getCdrResponse()?->getDescription(),
                        'accepted_at' => now(),
                    ]));
                } else {
                    $guide->update(array_merge($updates, [
                        'status' => ShipmentGuideStatus::OBSERVED,
                        'sunat_status' => ShipmentGuideStatus::OBSERVED,
                        'sunat_ticket' => $ticket,
                    ]));
                }
            }

            $pdf = app(ShipmentGuidePdfService::class)->render($guide->fresh(['items', 'company', 'branch', 'order']));
            $guide->update([
                'pdf_path' => $this->store($guide, 'pdf', 'pdf', $pdf),
            ]);

            return $guide->fresh();
        } catch (\Throwable $e) {
            $guide->update([
                'status' => ShipmentGuideStatus::ERROR,
                'sunat_status' => ShipmentGuideStatus::ERROR,
                'error_message' => $e->getMessage(),
            ]);

            return $guide->fresh();
        }
    }

    public function retry(ShipmentGuide $guide): ShipmentGuide
    {
        $guide->update([
            'status' => ShipmentGuideStatus::QUEUED,
            'sunat_status' => null,
            'sunat_code' => null,
            'sunat_description' => null,
            'error_message' => null,
        ]);

        return $guide->fresh();
    }

    private function reserveSeries(Order $order): array
    {
        $series = SunatSeries::query()
            ->where('company_id', $order->company_id)
            ->where('branch_id', $order->branch_id)
            ->where('document_type', '09')
            ->where('is_active', true)
            ->lockForUpdate()
            ->first();

        if (! $series) {
            $series = SunatSeries::create([
                'company_id' => $order->company_id,
                'branch_id' => $order->branch_id,
                'document_type' => '09',
                'series' => 'T001',
                'next_correlative' => 1,
                'is_active' => true,
            ]);
        }

        $correlative = $series->next_correlative;
        $series->update(['next_correlative' => $correlative + 1]);

        return [
            'series' => $series->series,
            'correlative' => $correlative,
            'full_number' => $series->series.'-'.str_pad((string) $correlative, 8, '0', STR_PAD_LEFT),
        ];
    }

    private function makeApi($company): Api
    {
        $config = $company->einvoiceConfig;
        if (! $config || ! $config->client_id || ! $config->client_secret || ! $config->sol_user || ! $config->sol_password || ! $config->certificate_path) {
            throw new RuntimeException('Shipment guide requires API credentials, SOL credentials and certificate.');
        }

        $certificate = Storage::disk(config('einvoice.storage_disk'))->get($config->certificate_path);

        return (new Api())
            ->setApiCredentials($config->client_id, $config->client_secret)
            ->setClaveSOL($company->tax_id ?? '', $config->sol_user, $config->sol_password)
            ->setCertificate($certificate);
    }

    private function mapGuide(ShipmentGuide $guide): Despatch
    {
        $shipment = (new Shipment())
            ->setCodTraslado($guide->transfer_reason_code)
            ->setDesTraslado($guide->transfer_reason_description)
            ->setModTraslado($guide->transport_mode)
            ->setFecTraslado($guide->transfer_date)
            ->setPesoTotal((float) $guide->gross_weight)
            ->setUndPesoTotal($guide->weight_unit)
            ->setNumBultos($guide->package_count)
            ->setLlegada(new Direction($guide->arrival_ubigeo, $guide->arrival_address))
            ->setPartida(new Direction($guide->departure_ubigeo, $guide->departure_address))
            ->setTransportista((new Transportist())
                ->setTipoDoc($this->mapClientDocType($guide->transportist_document_type))
                ->setNumDoc($guide->transportist_document_number)
                ->setRznSocial($guide->transportist_name)
                ->setNroMtc($guide->transportist_mtc));

        return (new Despatch())
            ->setVersion('2022')
            ->setTipoDoc('09')
            ->setSerie($guide->series)
            ->setCorrelativo((string) $guide->correlative)
            ->setFechaEmision($guide->issue_date)
            ->setCompany($this->mapCompany($guide))
            ->setDestinatario((new Client())
                ->setTipoDoc($this->mapClientDocType($guide->recipient_document_type))
                ->setNumDoc($guide->recipient_document_number)
                ->setRznSocial($guide->recipient_name))
            ->setEnvio($shipment)
            ->setDetails($guide->items->map(fn ($item) => (new DespatchDetail())
                ->setCantidad((float) $item->quantity)
                ->setUnidad($item->unit_code)
                ->setDescripcion($item->description)
                ->setCodigo($item->sku)
                ->setCodProdSunat($item->sunat_product_code))->all());
    }

    private function mapCompany(ShipmentGuide $guide): GreenterCompany
    {
        $config = $guide->company->einvoiceConfig;
        $address = (new GreenterAddress())
            ->setUbigueo($config?->fiscal_ubigeo ?: '150101')
            ->setDepartamento($config?->fiscal_department ?: 'LIMA')
            ->setProvincia($config?->fiscal_province ?: 'LIMA')
            ->setDistrito($config?->fiscal_district ?: 'LIMA')
            ->setDireccion($config?->fiscal_address_line ?: ($guide->company->address ?: 'SIN DIRECCION'))
            ->setCodLocal($guide->branch?->sunat_establishment_code ?: '0000');

        return (new GreenterCompany())
            ->setRuc($guide->company->tax_id)
            ->setRazonSocial($guide->company->legal_name ?: $guide->company->name)
            ->setNombreComercial($config?->trade_name ?: $guide->company->name)
            ->setAddress($address)
            ->setEmail($guide->company->email)
            ->setTelephone($guide->company->phone);
    }

    private function store(ShipmentGuide $guide, string $type, string $extension, string $content): string
    {
        $path = trim(config('einvoice.storage_prefix'), '/').'/'.$guide->company_id.'/'.now()->format('Y/m').'/'.$guide->full_number.'.'.$type.'.'.$extension;
        Storage::disk(config('einvoice.storage_disk'))->put($path, $content);

        return $path;
    }

    private function mapClientDocType(?string $documentType): string
    {
        return match ($documentType) {
            'ruc', '6' => '6',
            'dni', '1' => '1',
            'ce', '4' => '4',
            'passport', '7' => '7',
            default => '0',
        };
    }
}
