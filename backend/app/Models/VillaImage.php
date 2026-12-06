<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

class VillaImage extends Model
{
    protected $fillable = ['villa_id', 'path', 'sort_order', 'is_cover'];

    protected $appends = ['url'];

    protected $casts = ['is_cover' => 'boolean'];

    public function villa(): BelongsTo
    {
        return $this->belongsTo(Villa::class);
    }

    public function getUrlAttribute(): string
    {
        return Storage::disk('public')->url($this->path);
    }
}
