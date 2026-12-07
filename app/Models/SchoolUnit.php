<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SchoolUnit extends Model
{
    use HasFactory;

    protected $fillable = [
        'code',
        'name',
        'subdomain',
        'domain_full',
        'tagline',
        'address',
        'phone',
        'whatsapp_number',
        'email',
        'logo_media_id',
        'ppdb_portal_url',
        'accent_color',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    public function educationLevels(): HasMany
    {
        return $this->hasMany(EducationLevel::class, 'school_unit_id')
            ->orderBy('sort_order');
    }

    public function activeEducationLevels(): HasMany
    {
        return $this->educationLevels()->where('is_active', true);
    }

    public function heroSlides(): HasMany
    {
        return $this->hasMany(HeroSlide::class, 'school_unit_id')
            ->orderBy('sort_order');
    }

    public function facilities(): HasMany
    {
        return $this->hasMany(Facility::class, 'school_unit_id')
            ->orderBy('sort_order');
    }

    public function contactMessages(): HasMany
    {
        return $this->hasMany(ContactMessage::class, 'school_unit_id');
    }
}
