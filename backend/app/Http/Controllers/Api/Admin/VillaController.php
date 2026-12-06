<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Villa;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class VillaController extends Controller
{
    public function index()
    {
        return Villa::with('images')->orderBy('name')->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:10000'],
            'area' => ['nullable', 'string', 'max:255'],
            'map_code' => ['nullable', 'string', 'max:255'],
            'bedrooms' => ['required', 'integer', 'min:0', 'max:255'],
            'bathrooms' => ['required', 'integer', 'min:0', 'max:255'],
            'max_guests' => ['required', 'integer', 'min:1', 'max:255'],
            'price_per_night' => ['required', 'integer', 'min:0'],
            'price_per_month' => ['nullable', 'integer', 'min:0'],
            'amenities' => ['nullable', 'array', 'max:50'],
            'amenities.*' => ['string', 'max:100'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $baseSlug = Str::slug($data['name']);
        $slug = $baseSlug;
        $suffix = 2;
        while (Villa::where('slug', $slug)->exists()) {
            $slug = $baseSlug.'-'.$suffix++;
        }

        $villa = Villa::create([...$data, 'slug' => $slug]);

        return response()->json($villa->load('images'), 201);
    }

    public function update(Request $request, Villa $villa)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:10000'],
            'area' => ['nullable', 'string', 'max:255'],
            'map_code' => ['nullable', 'string', 'max:255'],
            'bedrooms' => ['required', 'integer', 'min:0', 'max:255'],
            'bathrooms' => ['required', 'integer', 'min:0', 'max:255'],
            'max_guests' => ['required', 'integer', 'min:1', 'max:255'],
            'price_per_night' => ['required', 'integer', 'min:0'],
            'price_per_month' => ['nullable', 'integer', 'min:0'],
            'amenities' => ['nullable', 'array', 'max:50'],
            'amenities.*' => ['string', 'max:100'],
            'is_active' => ['required', 'boolean'],
        ]);

        $villa->update($data);

        return $villa->load('images');
    }
}
