<?php

namespace App\Services\Payments;

use App\Enums\SunatDocumentType;
use App\Models\ElectronicDocument;
use Greenter\Model\Client\Client;
use Greenter\Model\Company\Address;
use Greenter\Model\Company\Company;
use Greenter\Model\Sale\Invoice;
use Greenter\Model\Sale\Legend;
use Greenter\Model\Sale\Note;
use Greenter\Model\Sale\SaleDetail;
use InvalidArgumentException;

class GreenterDocumentMapper
{
    public function map(ElectronicDocument $document): Invoice|Note
    {
        $document->loadMissing(['company.einvoiceConfig', 'branch', 'customer', 'items', 'relatedDocument']);

        return match ($document->document_type) {
            SunatDocumentType::FACTURA, SunatDocumentType::BOLETA => $this->mapInvoice($document),
            SunatDocumentType::CREDIT_NOTE => $this->mapCreditNote($document),
            default => throw new InvalidArgumentException('Unsupported SUNAT document type.'),
        };
    }

    private function mapInvoice(ElectronicDocument $document): Invoice
    {
        return (new Invoice())
            ->setUblVersion('2.1')
            ->setTipoOperacion($document->operation_type)
            ->setTipoDoc($document->document_type)
            ->setSerie($document->series)
            ->setCorrelativo((string) $document->correlative)
            ->setFechaEmision($document->issue_date ?? now())
            ->setTipoMoneda($document->currency)
            ->setCompany($this->mapCompany($document))
            ->setClient($this->mapClient($document))
            ->setMtoOperGravadas((float) $document->total_taxed)
            ->setMtoOperExoneradas((float) $document->total_exonerated)
            ->setMtoOperInafectas((float) $document->total_unaffected)
            ->setMtoIGV((float) $document->total_igv)
            ->setTotalImpuestos((float) $document->total_igv)
            ->setValorVenta((float) $document->subtotal)
            ->setSubTotal((float) $document->total)
            ->setMtoImpVenta((float) $document->total)
            ->setDetails($this->mapDetails($document))
            ->setLegends([
                (new Legend())->setCode('1000')->setValue($this->amountInWords((float) $document->total, $document->currency)),
            ]);
    }

    private function mapCreditNote(ElectronicDocument $document): Note
    {
        $related = $document->relatedDocument;
        if (! $related) {
            throw new InvalidArgumentException('Credit note requires related document.');
        }

        return (new Note())
            ->setUblVersion('2.1')
            ->setTipoDoc($document->document_type)
            ->setSerie($document->series)
            ->setCorrelativo((string) $document->correlative)
            ->setFechaEmision($document->issue_date ?? now())
            ->setTipDocAfectado($related->document_type)
            ->setNumDocfectado($related->full_number)
            ->setCodMotivo('01')
            ->setDesMotivo('ANULACION DE LA OPERACION')
            ->setTipoMoneda($document->currency)
            ->setCompany($this->mapCompany($document))
            ->setClient($this->mapClient($document))
            ->setMtoOperGravadas((float) $document->total_taxed)
            ->setMtoIGV((float) $document->total_igv)
            ->setTotalImpuestos((float) $document->total_igv)
            ->setValorVenta((float) $document->subtotal)
            ->setSubTotal((float) $document->total)
            ->setMtoImpVenta((float) $document->total)
            ->setDetails($this->mapDetails($document))
            ->setLegends([
                (new Legend())->setCode('1000')->setValue($this->amountInWords((float) $document->total, $document->currency)),
            ]);
    }

    private function mapCompany(ElectronicDocument $document): Company
    {
        $company = $document->company;
        $config = $company->einvoiceConfig;

        $address = (new Address())
            ->setUbigueo($config?->fiscal_ubigeo ?: '150101')
            ->setDepartamento($config?->fiscal_department ?: 'LIMA')
            ->setProvincia($config?->fiscal_province ?: 'LIMA')
            ->setDistrito($config?->fiscal_district ?: 'LIMA')
            ->setDireccion($config?->fiscal_address_line ?: ($company->address ?: 'SIN DIRECCION'))
            ->setCodLocal($document->branch?->sunat_establishment_code ?: '0000');

        return (new Company())
            ->setRuc($company->tax_id)
            ->setRazonSocial($company->legal_name ?: $company->name)
            ->setNombreComercial($config?->trade_name ?: $company->name)
            ->setAddress($address)
            ->setEmail($company->email)
            ->setTelephone($company->phone);
    }

    private function mapClient(ElectronicDocument $document): Client
    {
        $customer = $document->customer;
        $name = $document->customer_name ?: $customer?->displayName() ?: 'CLIENTE VARIOS';

        return (new Client())
            ->setTipoDoc($this->mapClientDocType($document->customer_document_type ?: $customer?->document_type))
            ->setNumDoc($document->customer_document_number ?: $customer?->document_number ?: '00000000')
            ->setRznSocial($name)
            ->setEmail($customer?->email)
            ->setTelephone($customer?->phone);
    }

    private function mapDetails(ElectronicDocument $document): array
    {
        return $document->items->map(fn ($item) => (new SaleDetail())
            ->setCodProducto($item->sku)
            ->setCodProdSunat($item->sunat_product_code)
            ->setUnidad($item->unit_code)
            ->setDescripcion($item->description)
            ->setCantidad((float) $item->quantity)
            ->setMtoValorUnitario((float) $item->unit_value)
            ->setMtoValorVenta((float) $item->line_subtotal)
            ->setMtoBaseIgv((float) $item->tax_base)
            ->setPorcentajeIgv((float) $item->igv_percent)
            ->setIgv((float) $item->igv_amount)
            ->setTipAfeIgv($item->affectation_igv_code)
            ->setTotalImpuestos((float) $item->igv_amount)
            ->setMtoPrecioUnitario((float) $item->unit_price))
            ->all();
    }

    private function mapClientDocType(?string $documentType): string
    {
        return match ($documentType) {
            'ruc' => '6',
            'dni' => '1',
            'ce' => '4',
            'passport' => '7',
            default => '0',
        };
    }

    private function amountInWords(float $amount, string $currency): string
    {
        $formatted = number_format($amount, 2, '.', '');
        $suffix = strtoupper($currency) === 'USD' ? 'DOLARES AMERICANOS' : 'SOLES';

        return "IMPORTE TOTAL {$formatted} {$suffix}";
    }
}
