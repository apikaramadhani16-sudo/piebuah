<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function register(RegisterRequest $request): JsonResponse
    {
        $user = User::create([
            ...$request->safe()->only(['name', 'email', 'phone']),
            'password' => $request->validated('password'),
            'role' => 'customer',
        ]);

        return response()->json($this->authPayload($user), 201);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $credentials = $request->validated();
        $user = User::where('email', $credentials['email'])->first();

        if (! $user || ! Hash::check($credentials['password'], $user->password)) {
            return response()->json(['message' => 'Email atau kata sandi tidak sesuai.'], 422);
        }

        return response()->json($this->authPayload($user));
    }

    public function logout(): JsonResponse
    {
        request()->user()->currentAccessToken()?->delete();

        return response()->json(['message' => 'Anda berhasil keluar.']);
    }

    public function me(): JsonResponse
    {
        return response()->json(['user' => request()->user()]);
    }

    private function authPayload(User $user): array
    {
        return [
            'token' => $user->createToken('web')->plainTextToken,
            'user' => $user->only(['id', 'name', 'email', 'phone', 'role']),
        ];
    }
}
