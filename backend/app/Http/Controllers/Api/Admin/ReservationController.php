<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Reservation;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class ReservationController extends Controller
{
    public function index(Request $request)
    {
        return Reservation::with('villa:id,name,slug')
            ->when($request->query('status'), fn ($q, $status) => $q->where('status', $status))
            ->latest()
            ->limit(200)
            ->get();
    }

    public function update(Request $request, Reservation $reservation)
    {
        $data = $request->validate([
            'status' => ['required', 'in:pending,confirmed,cancelled'],
        ]);

        // Re-opening a cancelled request must not clash with a newer booking
        if (in_array($data['status'], Reservation::BLOCKING_STATUSES)) {
            $conflict = Reservation::where('villa_id', $reservation->villa_id)
                ->whereKeyNot($reservation->id)
                ->blocking()
                ->overlapping(
                    $reservation->check_in->toDateString(),
                    $reservation->check_out->toDateString()
                )
                ->exists();

            if ($conflict) {
                throw ValidationException::withMessages([
                    'status' => 'Another reservation already uses these dates.',
                ]);
            }
        }

        $reservation->update($data);

        return $reservation->load('villa:id,name,slug');
    }
}