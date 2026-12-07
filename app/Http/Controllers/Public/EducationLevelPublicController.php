<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\EducationLevel;
use App\Models\PpdbBrochure;
use App\Support\SchoolUnitContext;
use Inertia\Inertia;
use Inertia\Response;

class EducationLevelPublicController extends Controller
{
    public function __construct(
        private readonly SchoolUnitContext $unitContext,
    ) {}

    public function show(string $slug): Response
    {
        $unit = $this->unitContext->getUnit();

        $level = EducationLevel::query()
            ->with([
                'principalPhoto:id,url,alt_text',
                'bannerMedia:id,url,alt_text',
                'sections' => fn ($q) => $q->where('is_active', true)->orderBy('sort_order'),
            ])
            ->where('slug', $slug)
            ->where('is_active', true)
            ->firstOrFail();

        $brochures = PpdbBrochure::query()
            ->with('brochureMedia:id,file_name,url')
            ->where('education_level_id', $level->id)
            ->where('is_active', true)
            ->latest()
            ->get();

        return Inertia::render('education-level/EducationLevelDetailPage', [
            'level' => $level,
            'brochures' => $brochures,
            'seo' => [
                'title' => $level->meta_title ?: ($level->name . ' - ' . ($unit?->name ?? 'Avicenna')),
                'description' => $level->meta_description ?: ($level->tagline ?? ''),
                'canonical' => route('public.jenjang.show', $level->slug),
            ],
        ]);
    }
}
