<?php

namespace App\Models;

use App\Models\Concerns\BelongsToSchoolUnit;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Facility extends Model
{
    use BelongsToSchoolUnit;
    use HasFactory;

    protected $fillable = [
        'school_unit_id',
        'name',
        'slug',
        'category',
        'short_description',
        'description_html',
        'cover_image_url',
        'sort_order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function images(): HasMany
    {
        return $this->hasMany(FacilityImage::class, 'facility_id')
            ->orderBy('sort_order');
    }
}
