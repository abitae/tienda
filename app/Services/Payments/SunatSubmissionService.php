<?php

namespace App\Services\Payments;

use App\Enums\ElectronicDocumentStatus;
use App\Models\ElectronicDocument;
use Greenter\Model\Response\Error;
use Throwable;

class SunatSubmissionService
{
    public function __construct(
        private GreenterFactory $factory,
        private GreenterDocumentMapper $mapper
    ) {}

    public function submit(ElectronicDocument $document): array
    {
        try {
            $see = $this->factory->make($document->company);
            $greenterDocument = $this->mapper->map($document);
            $result = $see->send($greenterDocument);
            $xml = $see->getXmlSigned($greenterDocument);

            if (! $result || ! $result->isSuccess()) {
                $error = $result?->getError();

                return [
                    'success' => false,
                    'status' => ElectronicDocumentStatus::REJECTED,
                    'xml' => $xml,
                    'error' => $this->mapError($error),
                ];
            }

            $cdr = method_exists($result, 'getCdrZip') ? $result->getCdrZip() : null;
            $cdrResponse = method_exists($result, 'getCdrResponse') ? $result->getCdrResponse() : null;
            $statusCode = $cdrResponse?->getCode();
            $status = ($statusCode === 0 || $statusCode === '0')
                ? ElectronicDocumentStatus::ACCEPTED
                : ElectronicDocumentStatus::OBSERVED;

            return [
                'success' => true,
                'status' => $status,
                'xml' => $xml,
                'cdr' => $cdr,
                'cdr_response' => [
                    'code' => $statusCode,
                    'description' => $cdrResponse?->getDescription(),
                    'notes' => $cdrResponse?->getNotes(),
                ],
            ];
        } catch (Throwable $e) {
            return [
                'success' => false,
                'status' => ElectronicDocumentStatus::ERROR,
                'error' => [
                    'code' => 'internal_error',
                    'message' => $e->getMessage(),
                ],
            ];
        }
    }

    private function mapError(?Error $error): array
    {
        return [
            'code' => $error?->getCode() ?: 'sunat_error',
            'message' => $error?->getMessage() ?: 'SUNAT rejected the document.',
        ];
    }
}
