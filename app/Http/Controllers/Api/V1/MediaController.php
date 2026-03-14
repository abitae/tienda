<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Media\StoreMediaRequest;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MediaController extends Controller
{
    public function store(StoreMediaRequest $request): JsonResponse
    {
        $directory = $this->sanitizeDirectory($request->string('directory')->toString());
        $file = $request->file('file');
        $path = $file->store($directory, 'public');

        return ApiResponse::success([
            'path' => $path,
            'url' => Storage::disk('public')->url($path),
            'name' => $file->getClientOriginalName(),
        ], 'Archivo subido correctamente', 201);
    }

    private function sanitizeDirectory(string $directory): string
    {
        $clean = trim($directory);

        if ($clean === '') {
            return 'uploads/misc';
        }

        $segments = collect(explode('/', str_replace('\\', '/', $clean)))
            ->filter()
            ->map(fn (string $segment) => Str::slug($segment))
            ->filter()
            ->values();

        return 'uploads/'.($segments->isNotEmpty() ? $segments->implode('/') : 'misc');
    }
}
