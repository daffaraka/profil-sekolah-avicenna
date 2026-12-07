<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\EducationLevel;
use App\Models\PpdbBrochure;
use App\Services\AuditLogService;
use App\Support\SchoolUnitContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class PpdbBrochureController extends Controller
{
    public function __construct(
        private readonly SchoolUnitContext $unitContext,
        private readonly AuditLogService $auditLog,
    ) {}

    public function index(): Response
    {
        $brochures = PpdbBrochure::query()
            ->with(['educationLevel:id,code,name', 'brochureMedia:id,file_name,url,file_size'])
            ->latest()
            ->get();

        return Inertia::render('ppdb-brochure/PpdbBrochureManagerPage', [
            'brochures' => $brochures,
            'levels' => EducationLevel::where('is_active', true)->orderBy('sort_order')->get(['id', 'code', 'name']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateBrochure($request);

        $brochure = PpdbBrochure::create([
            'school_unit_id' => $this->unitContext->id(),
            'education_level_id' => $validated['education_level_id'],
            'academic_year' => strip_tags($validated['academic_year']),
            'title' => strip_tags($validated['title']),
            'brochure_media_id' => $validated['brochure_media_id'] ?? null,
            'external_url' => $validated['external_url'] ?? null,
            'registration_url' => $validated['registration_url'] ?? null,
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ]);

        $this->auditLog->record(
            action: 'created',
            module: 'ppdb',
            description: 'Menambah brosur PPDB: ' . $brochure->title,
            subject: $brochure,
            subjectLabel: $brochure->title,
            request: $request,
        );

        return back()->with('success', 'Brosur PPDB berhasil disimpan.');
    }

    public function update(Request $request, PpdbBrochure $ppdbBrochure): RedirectResponse
    {
        $validated = $this->validateBrochure($request);

        $ppdbBrochure->update([
            'education_level_id' => $validated['education_level_id'],
            'academic_year' => strip_tags($validated['academic_year']),
            'title' => strip_tags($validated['title']),
            'brochure_media_id' => $validated['brochure_media_id'] ?? null,
            'external_url' => $validated['external_url'] ?? null,
            'registration_url' => $validated['registration_url'] ?? null,
            'is_active' => (bool) ($validated['is_active'] ?? true),
        ]);

        $this->auditLog->record(
            action: 'updated',
            module: 'ppdb',
            description: 'Memperbarui brosur PPDB: ' . $ppdbBrochure->title,
            subject: $ppdbBrochure,
            subjectLabel: $ppdbBrochure->title,
            request: $request,
        );

        return back()->with('success', 'Brosur PPDB berhasil diperbarui.');
    }

    public function destroy(Request $request, PpdbBrochure $ppdbBrochure): RedirectResponse
    {
        $title = $ppdbBrochure->title;
        $ppdbBrochure->delete();

        $this->auditLog->record(
            action: 'deleted',
            module: 'ppdb',
            description: 'Menghapus brosur PPDB: ' . $title,
            subjectLabel: $title,
            request: $request,
        );

        return back()->with('success', 'Brosur PPDB dihapus.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validateBrochure(Request $request): array
    {
        $validated = $request->validate([
            'education_level_id' => ['required', 'integer', 'exists:education_levels,id'],
            'academic_year' => ['required', 'string', 'max:20'],
            'title' => ['required', 'string', 'max:180'],
            'brochure_media_id' => ['nullable', 'integer', 'exists:media_assets,id'],
            'external_url' => ['nullable', 'url', 'max:500'],
            'registration_url' => ['nullable', 'url', 'max:500'],
            'is_active' => ['boolean'],
        ]);

        if (empty($validated['brochure_media_id']) && empty($validated['external_url'])) {
            throw ValidationException::withMessages([
                'external_url' => 'Pilih file PDF dari Media Library atau masukkan tautan Google Drive / eksternal.',
            ]);
        }

        return $validated;
    }
}
