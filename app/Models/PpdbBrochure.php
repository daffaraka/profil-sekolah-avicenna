<?php

namespace App\Models;

use App\Models\Concerns\BelongsToSchoolUnit;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PpdbBrochure extends Model
{
    use BelongsToSchoolUnit;
    use HasFactory;

    protected $fillable = [
        'school_unit_id',
        'education_level_id',
        'academic_year',
        'title',
        'brochure_media_id',
        'external_url',
        'registration_url',
        'downloads_count',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'downloads_count' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function educationLevel(): BelongsTo
    {
        return $this->belongsTo(EducationLevel::class, 'education_level_id');
    }

    public function brochureMedia(): BelongsTo
    {
        return $this->belongsTo(MediaAsset::class, 'brochure_media_id');
    }
}
