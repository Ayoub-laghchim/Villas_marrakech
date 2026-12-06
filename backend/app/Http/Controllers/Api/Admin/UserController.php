<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class UserController extends Controller
{
    public function index()
    {
        return User::query()
            ->select(['id', 'name', 'email', 'is_admin', 'created_at'])
            ->orderBy('name')
            ->get();
    }

    public function updateRole(Request $request, User $user)
    {
        $data = $request->validate([
            'is_admin' => ['required', 'boolean'],
        ]);

        $actor = $request->user();
        $shouldBeAdmin = (bool) $data['is_admin'];

        if ($actor->is($user) && ! $shouldBeAdmin) {
            throw ValidationException::withMessages([
                'is_admin' => 'You cannot remove your own administrator access.',
            ]);
        }

        DB::transaction(function () use ($user, $shouldBeAdmin) {
            $lockedUser = User::query()->lockForUpdate()->findOrFail($user->id);

            if ($lockedUser->is_admin && ! $shouldBeAdmin) {
                $admins = User::query()
                    ->where('is_admin', true)
                    ->lockForUpdate()
                    ->get(['id']);

                if ($admins->count() <= 1) {
                    throw ValidationException::withMessages([
                        'is_admin' => 'At least one administrator account must remain.',
                    ]);
                }
            }

            $lockedUser->is_admin = $shouldBeAdmin;
            $lockedUser->save();
        });

        return $user->refresh()->only(['id', 'name', 'email', 'is_admin', 'created_at']);
    }
}
