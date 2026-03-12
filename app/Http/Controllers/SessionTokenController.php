<?php

namespace App\Http\Controllers;

use App\Http\Resources\UserResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

/**
 * Returns a Sanctum API token for the current web (Fortify) session.
 * Used by the admin frontend to call the API after login.
 */
class SessionTokenController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $user = Auth::guard('web')->user();

        if (! $user) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthenticated.',
                'data' => null,
                'errors' => [],
            ], 401);
        }

        $token = $user->createToken('web-admin')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'OK',
            'data' => [
                'token' => $token,
                'token_type' => 'Bearer',
                'user' => new UserResource($user->load(['company', 'branch', 'roles'])),
            ],
            'errors' => [],
        ]);
    }
}
