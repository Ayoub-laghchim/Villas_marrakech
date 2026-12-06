<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Villa;
use App\Models\VillaImage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class VillaImageController extends Controller
{
    public function store(Request $request, Villa $villa)
    {
        $data = $request->validate([
            'images' => ['required', 'array', 'min:1', 'max:12'],
            'images.*' => ['required', 'image', 'mimes:jpg,jpeg,png,webp,avif', 'max:10240'],
        ]);

        $nextOrder = (int) $villa->images()->max('sort_order') + 1;
        foreach ($data['images'] as $index => $image) {
            $path = $image->store('villas/'.$villa->id, 'public');
            $villa->images()->create([
                'path' => $path,
                'sort_order' => $nextOrder + $index,
                'is_cover' => ! $villa->images()->exists() && $index === 0,
            ]);
        }

        return $villa->load('images');
    }

    public function destroy(Villa $villa, VillaImage $image)
    {
        abort_unless($image->villa_id === $villa->id, 404);

        $wasCover = $image->is_cover;
        Storage::disk('public')->delete($image->path);
        $image->delete();

        if ($wasCover) {
            $villa->images()->orderBy('sort_order')->first()?->update(['is_cover' => true]);
        }

        return response()->noContent();
    }

    public function setCover(Villa $villa, VillaImage $image)
    {
        abort_unless($image->villa_id === $villa->id, 404);

        $villa->images()->update(['is_cover' => false]);
        $image->update(['is_cover' => true]);

        return $villa->load('images');
    }
}
