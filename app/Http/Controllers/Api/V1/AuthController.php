<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Resources\UserResource;
use App\Services\AuthService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    public function __construct(
        private AuthService $authService
    ) {}

    public function login(LoginRequest $request): JsonResponse
    {
        try {
            $result = $this->authService->login(
                $request->validated('email'),
                $request->validated('password')
            );
        } catch (\Illuminate\Validation\ValidationException $e) {
            return ApiResponse::error(
                $e->getMessage(),
                $e->errors(),
                422
            );
        }

        return ApiResponse::success([
            'token' => $result['token'],
            'token_type' => $result['token_type'],
            'user' => new UserResource($result['user']),
        ], 'Login successful', 200);
    }

    public function logout(Request $request): JsonResponse
    {
        $this->authService->logout($request->user());

        return ApiResponse::success(null, 'Logged out successfully', 200);
    }

    public function me(Request $request): JsonResponse
    {
        $user = $request->user()->load(['company', 'branch', 'roles']);

        return ApiResponse::success(new UserResource($user), 'OK', 200);
    }
}
