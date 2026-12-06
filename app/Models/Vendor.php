<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Vendor extends Model
{
     use SoftDeletes;

    protected $fillable = [
        'user_id',
        'name',
        'location',
        'description',
        'image',
        'is_active',
    ];

    /**
     * Get the administrator responsible for this vendor.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get all food items belonging to this vendor.
     */
    public function foodItems(): HasMany
    {
        return $this->hasMany(FoodItem::class);
    }

    /**
     * Get all reviews for this vendor.
     */
    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class);
    }
}