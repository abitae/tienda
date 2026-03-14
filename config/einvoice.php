<?php

return [
    'storage_disk' => env('EINVOICE_STORAGE_DISK', env('FILESYSTEM_DISK', 'local')),
    'storage_prefix' => 'electronic-documents',
    'sales_note_prefix' => 'sales-notes',
    'sunat' => [
        'environment' => env('SUNAT_ENVIRONMENT', 'beta'),
    ],
];
