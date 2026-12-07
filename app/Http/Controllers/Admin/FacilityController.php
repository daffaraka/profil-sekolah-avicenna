<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Facility;
use App\Services\AuditLogService;
use App\Services\HtmlSanitizerService;
use App\Support\SchoolUnitContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class FacilityController extends Controller
{
    public function __construct(
        private readonly AuditLogService $auditLog,
        private readonly HtmlSanitizerService $sanitizer,
        private readonly SchoolUnitContext $unitContext,
    ) {}

    public function index(): Response
    {
        $facilities = Facility::query()->orderBy('sort_order')->get();

        return Inertia::render('facilities/FacilitiesPage', [
            'facilities' => $facilities,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateFacility($request);
        $validated['slug'] = $this->uniqueSlug($validated['name']);
        $validated['description_html'] = $this->sanitizer->sanitize($validated['description_html'] ?? '');

        $facility = Facility::create($validated);

        $this->auditLog->record(
            action: 'created',
            module: 'settings',
            description: 'Menambah fasilitas: ' . $facility->name,
            subject: $facility,
            subjectLabel: $facility->name,
            newValues: $facility->only(['name', 'category', 'is_active']),
            request: $request,
        );

        return back()->with('success', 'Fasilitas berhasil ditambahkan.');
    }

    public function update(Request $request, Facility $facility): RedirectResponse
    {
        $old = $facility->only(['name', 'category', 'short_description', 'is_active']);
        $validated = $this->validateFacility($request, $facility->id);
        $validated['description_html'] = $this->sanitizer->sanitize($validated['description_html'] ?? '');

        $facility->update($validated);

        $this->auditLog->record(
            action: 'updated',
            module: 'settings',
            description: 'Memperbarui fasilitas: ' . $facility->name,
            subject: $facility,
            subjectLabel: $facility->name,
            oldValues: $old,
            newValues: $facility->only(['name', 'category', 'short_description', 'is_active']),
            request: $request,
        );

        return back()->with('success', 'Fasilitas berhasil diperbarui.');
    }

    public function destroy(Request $request, Facility $facility): RedirectResponse
    {
        $old = $facility->only(['name', 'category']);
        $name = $facility->name;
        $facility->delete();

        $this->auditLog->record(
            action: 'deleted',
            module: 'settings',
            description: 'Menghapus fasilitas: ' . $name,
            subjectLabel: $name,
            oldValues: $old,
            request: $request,
        );

        return back()->with('success', 'Fasilitas berhasil dihapus.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validateFacility(Request $request, ?int $ignoreId = null): array
    {
        $unitId = $this->unitContext->id();

        return $request->validate([
            'name' => [
                'required',
                'string',
                'max:150',
                Rule::unique('facilities', 'name')
                    ->where(fn ($q) => $q->where('school_unit_id', $unitId))
                    ->ignore($ignoreId),
            ],
            'category' => ['required', 'string', 'max:60'],
            'short_description' => ['nullable', 'string', 'max:255'],
            'description_html' => ['nullable', 'string', 'max:10000'],
            'cover_image_url' => ['nullable', 'string', 'max:255'],
            'sort_order' => ['integer', 'min:0', 'max:999'],
            'is_active' => ['boolean'],
        ]);
    }

    private function uniqueSlug(string $name): string
    {
        $base = Str::slug($name);
        $slug = $base;
        $counter = 2;

        while (Facility::where('slug', $slug)->exists()) {
            $slug = $base . '-' . $counter;
            $counter++;
        }

        return $slug;
    }
}
