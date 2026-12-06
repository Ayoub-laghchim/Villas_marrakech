<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Villa;

class VillaController extends Controller
{
    public function index()
    {
        return Villa::where('is_active', true)
            ->with('images')
            ->orderBy('id')
            ->get();
    }

    public function show(Villa $villa)
    {
        abort_unless($villa->is_active, 404);

        return $villa->load('images');
    }
}