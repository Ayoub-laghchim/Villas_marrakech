<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Reservation;
use App\Models\Villa;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class ReportController extends Controller
{
    public function index(Request $request)
    {
        $data = $request->validate([
            'from' => ['required', 'date_format:Y-m-d'],
            'to'   => ['required', 'date_format:Y-m-d', 'after_or_equal:from'],
        ]);

        $from = Carbon::parse($data['from'])->startOfDay();
        $to   = Carbon::parse($data['to'])->startOfDay();
        $end  = $to->copy()->addDay();                 // exclusive end of the period
        $days = (int) round($from->diffInDays($end));

        if ($days > 731) {
            throw ValidationException::withMessages([
                'to' => 'Please choose a period of 2 years or less.',
            ]);
        }

        // Every reservation touching the period (any status)
        $rows = Reservation::with('villa:id,name')
            ->where('check_in', '<', $end->toDateString())
            ->where('check_out', '>', $from->toDateString())
            ->get();

        // Reservations whose arrival date is inside the period
        $arrivals = $rows->filter(
            fn ($r) => $r->check_in->gte($from) && $r->check_in->lt($end)
        );

        // Nights of a reservation that fall inside the period
        $nightsIn = function (Reservation $r) use ($from, $end): int {
            $start = $r->check_in->greaterThan($from) ? $r->check_in : $from;
            $stop  = $r->check_out->lessThan($end) ? $r->check_out : $end;

            return max(0, (int) round($start->diffInDays($stop)));
        };

        $confirmed = fn ($c) => $c->where('status', 'confirmed');

        $summary = [
            'requests'          => $arrivals->count(),
            'pending'           => $arrivals->where('status', 'pending')->count(),
            'confirmed'         => $arrivals->where('status', 'confirmed')->count(),
            'cancelled'         => $arrivals->where('status', 'cancelled')->count(),
            'revenue_confirmed' => (int) $confirmed($arrivals)->sum('total_price'),
            'revenue_pending'   => (int) $arrivals->where('status', 'pending')->sum('total_price'),
        ];

        $byVilla = Villa::orderBy('id')->get(['id', 'name'])->map(
            function ($villa) use ($rows, $arrivals, $confirmed, $nightsIn, $days) {
                $mine = $arrivals->where('villa_id', $villa->id);
                $nights = (int) $confirmed($rows->where('villa_id', $villa->id))->sum($nightsIn);

                return [
                    'villa_id'  => $villa->id,
                    'name'      => $villa->name,
                    'requests'  => $mine->count(),
                    'confirmed' => $confirmed($mine)->count(),
                    'revenue'   => (int) $confirmed($mine)->sum('total_price'),
                    'nights'    => $nights,
                    'occupancy' => $days > 0 ? round($nights / $days * 100, 1) : 0,
                ];
            }
        )->values();

        // Grouping is done in PHP so it works the same on SQLite and MySQL
        $byMonth = $arrivals
            ->groupBy(fn ($r) => $r->check_in->format('Y-m'))
            ->map(fn ($group, $month) => [
                'month'     => $month,
                'requests'  => $group->count(),
                'confirmed' => $confirmed($group)->count(),
                'revenue'   => (int) $confirmed($group)->sum('total_price'),
            ])
            ->sortKeys()
            ->values();

        $upcoming = Reservation::with('villa:id,name')
            ->where('status', 'confirmed')
            ->whereBetween('check_in', [today()->toDateString(), today()->addDays(30)->toDateString()])
            ->orderBy('check_in')
            ->limit(10)
            ->get()
            ->map(fn ($r) => [
                'id'         => $r->id,
                'villa'      => $r->villa?->name,
                'guest_name' => $r->guest_name,
                'phone'      => $r->phone,
                'check_in'   => $r->check_in->toDateString(),
                'check_out'  => $r->check_out->toDateString(),
                'guests'     => $r->guests,
            ]);

        return [
            'range' => [
                'from' => $from->toDateString(),
                'to'   => $to->toDateString(),
                'days' => $days,
            ],
            'pending_total' => Reservation::where('status', 'pending')->count(),
            'summary'       => $summary,
            'by_villa'      => $byVilla,
            'by_month'      => $byMonth,
            'upcoming'      => $upcoming,
        ];
    }
}