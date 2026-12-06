<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Villa;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ReservationController extends Controller
{
    // Public list of booked date ranges (no personal data)
    public function availability(Villa $villa)
    {
        return $villa->reservations()
            ->blocking()
            ->where('check_out', '>=', today()->toDateString())
            ->orderBy('check_in')
            ->get(['check_in', 'check_out'])
            ->map(fn ($r) => [
                'check_in' => $r->check_in->toDateString(),
                'check_out' => $r->check_out->toDateString(),
            ]);
    }

    public function store(Request $request, Villa $villa)
    {
        abort_unless($villa->is_active, 404);

        $data = $request->validate([
            'guest_name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['required', 'string', 'max:30'],
            'check_in' => ['required', 'date_format:Y-m-d', 'after_or_equal:today'],
            'check_out' => ['required', 'date_format:Y-m-d', 'after:check_in'],
            'guests' => ['required', 'integer', 'min:1', 'max:'.$villa->max_guests],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $nights = (int) Carbon::parse($data['check_in'])
            ->diffInDays(Carbon::parse($data['check_out']));

        $client = Auth::guard('sanctum')->user();
        if ($client?->is_admin) {
            $client = null;
        }

        $reservation = DB::transaction(function () use ($villa, $data, $nights, $client) {
            $conflict = $villa->reservations()
                ->blocking()
                ->overlapping($data['check_in'], $data['check_out'])
                ->lockForUpdate()
                ->exists();

            if ($conflict) {
                throw ValidationException::withMessages([
                    'check_in' => 'These dates are not available for this villa.',
                ]);
            }

            return $villa->reservations()->create([
                ...$data,
                'user_id' => $client?->id,
                'total_price' => $villa->priceFor($nights),
                'status' => 'pending',
            ]);
        });

        return response()->json([
            'id' => $reservation->id,
            'status' => $reservation->status,
            'nights' => $nights,
            'total_price' => $reservation->total_price,
        ], 201);
    }
}
