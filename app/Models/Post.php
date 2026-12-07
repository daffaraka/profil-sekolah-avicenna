<?php

namespace App\Models;

use App\Models\Concerns\BelongsToSchoolUnit;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Post extends Model
{
    use BelongsToSchoolUnit;
    use HasFactory;

    protected static bool $allowsGlobalUnit = true;

    protected $fillable = [
        'school_unit_id',
        'category_id',
        'education_level_id',
        'author_id',
        'title',
        'slug',
        'excerpt',
        'content_html',
        'featured_media_id',
        'featured_image_alt',
        'og_image_custom',
        'attachment_media_id',
        'external_url',
        'meta_title',
        'meta_description',
        'focus_keyword',
        'reading_time',
        'seo_score',
        'status',
        'is_featured',
        'views_count',
        'shares_count',
        'helpful_count',
        'preview_token',
        'published_at',
    ];

    protected function casts(): array
    {
        return [
            'is_featured' => 'boolean',
            'reading_time' => 'integer',
            'seo_score' => 'integer',
            'views_count' => 'integer',
            'shares_count' => 'integer',
            'helpful_count' => 'integer',
            'published_at' => 'datetime',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class, 'category_id');
    }

    public function educationLevel(): BelongsTo
    {
        return $this->belongsTo(EducationLevel::class, 'education_level_id');
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'author_id');
    }

    public function featuredMedia(): BelongsTo
    {
        return $this->belongsTo(MediaAsset::class, 'featured_media_id');
    }

    public function attachmentMedia(): BelongsTo
    {
        return $this->belongsTo(MediaAsset::class, 'attachment_media_id');
    }

    public function tags(): BelongsToMany
    {
        return $this->belongsToMany(Tag::class, 'post_tag');
    }
}
