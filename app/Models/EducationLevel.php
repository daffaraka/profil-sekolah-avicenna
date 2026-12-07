<?php

namespace App\Models;

use App\Models\Concerns\BelongsToSchoolUnit;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class EducationLevel extends Model
{
    use BelongsToSchoolUnit;
    use HasFactory;

    protected $fillable = [
        'school_unit_id',
        'code',
        'name',
        'slug',
        'tagline',
        'principal_name',
        'principal_photo_id',
        'principal_greeting_html',
        'foundations_json',
        'banner_media_id',
        'meta_title',
        'meta_description',
        'sort_order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'foundations_json' => 'array',
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function sections(): HasMany
    {
        return $this->hasMany(EducationLevelSection::class, 'education_level_id')
            ->orderBy('sort_order');
    }

    public function principalPhoto(): BelongsTo
    {
        return $this->belongsTo(MediaAsset::class, 'principal_photo_id');
    }

    public function bannerMedia(): BelongsTo
    {
        return $this->belongsTo(MediaAsset::class, 'banner_media_id');
    }
}
