<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Villa extends Model
{
    protected $fillable = [
        'name', 'slug', 'description', 'area', 'map_code',
        'bedrooms', 'bathrooms', 'max_guests',
        'price_per_night', 'price_per_month', 'amenities', 'is_active',
    ];

    protected $casts = [
        'amenities' => 'array',
        'is_active' => 'boolean',
    ];

    public function images(): HasMany
    {
        return $this->hasMany(VillaImage::class)->orderBy('sort_order');
    }
    public function reservations(): HasMany
{
    return $this->hasMany(Reservation::class);
}

    public function priceFor(int $nights): int
    {
        $total = $nights * $this->price_per_night;

        if ($this->price_per_month && $nights >= 30) {
            $months = intdiv($nights, 30);
            $rest = $nights % 30;
            $total = min($total, $months * $this->price_per_month + $rest * $this->price_per_night);
        }

        return $total;
    }
}