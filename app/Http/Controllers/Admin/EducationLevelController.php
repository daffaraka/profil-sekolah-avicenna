<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\EducationLevel;
use App\Models\EducationLevelSection;
use App\Models\User;
use App\Services\AuditLogService;
use App\Services\HtmlSanitizerService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class EducationLevelController extends Controller
{
    public function __construct(
        private readonly HtmlSanitizerService $sanitizer,
        private readonly AuditLogService $auditLog,
    ) {}

    public function index(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();

        $levels = EducationLevel::query()
            ->withCount('sections')
            ->when(
                ! $user->isSuperAdmin() && $user->hasRole(config('avicenna.roles.admin_jenjang')),
                fn ($q) => $q->where('id', $user->education_level_id)
            )
            ->orderBy('sort_order')
            ->get();

        return Inertia::render('education-level/EducationLevelManagerPage', [
            'levels' => $levels,
        ]);
    }

    public function edit(EducationLevel $educationLevel): Response
    {
        Gate::authorize('update', $educationLevel);

        $educationLevel->load([
            'principalPhoto:id,url,file_name,alt_text',
            'bannerMedia:id,url,file_name,alt_text',
            'sections' => fn ($q) => $q->orderBy('sort_order'),
        ]);

        return Inertia::render('education-level/EducationLevelEditPage', [
            'level' => $educationLevel,
        ]);
    }

    public function update(Request $request, EducationLevel $educationLevel): RedirectResponse
    {
        Gate::authorize('update', $educationLevel);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'tagline' => ['nullable', 'string', 'max:255'],
            'principal_name' => ['nullable', 'string', 'max:160'],
            'principal_photo_id' => ['nullable', 'integer', 'exists:media_assets,id'],
            'principal_greeting_html' => ['nullable', 'string', 'max:15000'],
            'banner_media_id' => ['nullable', 'integer', 'exists:media_assets,id'],
            'meta_title' => ['nullable', 'string', 'max:160'],
            'meta_description' => ['nullable', 'string', 'max:255'],
            'foundations_json' => ['nullable', 'array', 'max:3'],
            'foundations_json.*.title' => ['required', 'string', 'max:80'],
            'foundations_json.*.description' => ['required', 'string', 'max:300'],
            'sections' => ['array'],
            'sections.*.section_key' => ['required', 'string', 'max:50'],
            'sections.*.title' => ['required', 'string', 'max:150'],
            'sections.*.content_html' => ['nullable', 'string', 'max:25000'],
            'sections.*.is_active' => ['boolean'],
        ]);

        $old = $educationLevel->only(['name', 'principal_name', 'tagline']);

        $educationLevel->update([
            'name' => strip_tags($validated['name']),
            'tagline' => $validated['tagline'] ? strip_tags($validated['tagline']) : null,
            'principal_name' => $validated['principal_name'] ? strip_tags($validated['principal_name']) : null,
            'principal_photo_id' => $validated['principal_photo_id'] ?? null,
            'principal_greeting_html' => $this->sanitizer->sanitize($validated['principal_greeting_html'] ?? ''),
            'banner_media_id' => $validated['banner_media_id'] ?? null,
            'meta_title' => $validated['meta_title'] ? strip_tags($validated['meta_title']) : null,
            'meta_description' => $validated['meta_description'] ? strip_tags($validated['meta_description']) : null,
            'foundations_json' => $validated['foundations_json'] ?? $educationLevel->foundations_json,
        ]);

        foreach ($validated['sections'] ?? [] as $index => $sectionData) {
            EducationLevelSection::updateOrCreate(
                [
                    'education_level_id' => $educationLevel->id,
                    'section_key' => $sectionData['section_key'],
                ],
                [
                    'title' => strip_tags($sectionData['title']),
                    'content_html' => $this->sanitizer->sanitize($sectionData['content_html'] ?? ''),
                    'sort_order' => $index + 1,
                    'is_active' => (bool) ($sectionData['is_active'] ?? true),
                ]
            );
        }

        $this->auditLog->record(
            action: 'updated',
            module: 'jenjang',
            description: 'Memperbarui profil dan konten jenjang ' . $educationLevel->name,
            subject: $educationLevel,
            subjectLabel: $educationLevel->name,
            oldValues: $old,
            newValues: $educationLevel->only(['name', 'principal_name', 'tagline']),
            request: $request,
        );

        return back()->with('success', 'Konten jenjang ' . $educationLevel->name . ' berhasil disimpan.');
    }
}
