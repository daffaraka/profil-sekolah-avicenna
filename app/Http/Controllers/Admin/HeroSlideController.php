<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\HeroSlide;
use App\Services\AuditLogService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HeroSlideController extends Controller
{
    public function __construct(
        private readonly AuditLogService $auditLog,
    ) {}

    public function index(): Response
    {
        $slides = HeroSlide::query()->orderBy('sort_order')->get();

        return Inertia::render('hero-slides/HeroSlidesPage', [
            'slides' => $slides,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateSlide($request);
        $slide = HeroSlide::create($validated);

        $this->auditLog->record(
            action: 'created',
            module: 'settings',
            description: 'Menambah hero slide: ' . $slide->title,
            subject: $slide,
            subjectLabel: $slide->title,
            newValues: $slide->toArray(),
            request: $request,
        );

        return back()->with('success', 'Hero slide berhasil ditambahkan.');
    }

    public function update(Request $request, HeroSlide $heroSlide): RedirectResponse
    {
        $old = $heroSlide->toArray();
        $validated = $this->validateSlide($request);
        $heroSlide->update($validated);

        $this->auditLog->record(
            action: 'updated',
            module: 'settings',
            description: 'Memperbarui hero slide: ' . $heroSlide->title,
            subject: $heroSlide,
            subjectLabel: $heroSlide->title,
            oldValues: $old,
            newValues: $heroSlide->toArray(),
            request: $request,
        );

        return back()->with('success', 'Hero slide berhasil diperbarui.');
    }

    public function destroy(Request $request, HeroSlide $heroSlide): RedirectResponse
    {
        $old = $heroSlide->toArray();
        $title = $heroSlide->title;
        $heroSlide->delete();

        $this->auditLog->record(
            action: 'deleted',
            module: 'settings',
            description: 'Menghapus hero slide: ' . $title,
            subjectLabel: $title,
            oldValues: $old,
            request: $request,
        );

        return back()->with('success', 'Hero slide berhasil dihapus.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validateSlide(Request $request): array
    {
        return $request->validate([
            'badge_text' => ['nullable', 'string', 'max:80'],
            'title' => ['required', 'string', 'max:180'],
            'highlight_text' => ['nullable', 'string', 'max:80'],
            'subtitle' => ['nullable', 'string', 'max:500'],
            'image_url' => ['nullable', 'string', 'max:255'],
            'cta_label' => ['nullable', 'string', 'max:80'],
            'cta_url' => ['nullable', 'string', 'max:255'],
            'secondary_cta_label' => ['nullable', 'string', 'max:80'],
            'secondary_cta_url' => ['nullable', 'string', 'max:255'],
            'sort_order' => ['integer', 'min:0', 'max:999'],
            'is_active' => ['boolean'],
        ]);
    }
}
