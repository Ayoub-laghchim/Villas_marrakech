<?php

namespace Database\Seeders;

use App\Models\Villa;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class VillaSeeder extends Seeder
{
    public function run(): void
    {
        foreach (range(1, 4) as $i) {
            $name = "Villa $i";

            Villa::updateOrCreate(
                ['slug' => Str::slug($name)],
                [
                    'name' => $name,
                    'description' => 'Description of ' . $name . ' (to be replaced).',
                    'area' => 'Marrakech',
                    'map_code' => 'G3HJ+MFP',
                    'bedrooms' => 2 + $i,
                    'bathrooms' => 2,
                    'max_guests' => 4 + $i,
                    'price_per_night' => 1000 + $i * 300,
                    'price_per_month' => 18000 + $i * 4000,
                    'amenities' => ['Pool', 'Wi-Fi', 'Air conditioning'],
                ]
            );
        }
    }
}