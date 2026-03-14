<?php

namespace App\Services\Payments;

use App\Models\ElectronicDocument;
use Illuminate\Support\Facades\Storage;

class ElectronicDocumentStorageService
{
    public function put(ElectronicDocument $document, string $type, string $extension, string $content): string
    {
        $disk = Storage::disk(config('einvoice.storage_disk'));
        $path = trim(config('einvoice.storage_prefix'), '/').'/'.$document->company_id.'/'.now()->format('Y/m').'/'.$document->full_number.'.'.$type.'.'.$extension;
        $disk->put($path, $content);

        return $path;
    }
}
