<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', $data['email'])->first();

        $passwordMatches = false;

        if ($user?->is_admin) {
            try {
                $passwordMatches = Hash::check($data['password'], $user->password);
            } catch (\RuntimeException) {
                $passwordMatches = false;
            }
        }

        if (! $passwordMatches) {
            throw ValidationException::withMessages([
                'email' => 'Invalid email or password.',
            ]);
        }

        return [
            'token' => $user->createToken('admin', ['*'], now()->addDays(7))->plainTextToken,
            'user' => ['id' => $user->id, 'name' => $user->name, 'email' => $user->email],
        ];
        // return [
        //     'token' => $user->createToken('admin')->plainTextToken,
        //     'user' => ['name' => $user->name, 'email' => $user->email],
        // ];

    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->noContent();
    }

    public function registerClient(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'confirmed', 'string', Password::min(8)],
        ]);

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => $data['password'],
        ]);

        return response()->json([
            'token' => $user->createToken('client', ['client'], now()->addDays(30))->plainTextToken,
            'user' => ['id' => $user->id, 'name' => $user->name, 'email' => $user->email],
        ], 201);
    }

    public function loginClient(Request $request)
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', $data['email'])->first();

        if (! $user || $user->is_admin || ! Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => 'Invalid email or password.',
            ]);
        }

        return [
            'token' => $user->createToken('client', ['client'], now()->addDays(30))->plainTextToken,
            'user' => ['id' => $user->id, 'name' => $user->name, 'email' => $user->email],
        ];
    }

    public function clientReservations(Request $request)
    {
        return $request->user()->reservations()
            ->with('villa:id,name,slug')
            ->latest('check_in')
            ->get();
    }

    public function logoutClient(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->noContent();
    }
}
