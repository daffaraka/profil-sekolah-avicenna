<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\EducationLevel;
use App\Models\GalleryAlbum;
use App\Models\GalleryItem;
use App\Services\AuditLogService;
use App\Support\SchoolUnitContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class GalleryAlbumController extends Controller
{
    public function __construct(
        private readonly SchoolUnitContext $unitContext,
        private readonly AuditLogService $auditLog,
    ) {}

    public function index(): Response
    {
        $albums = GalleryAlbum::query()
            ->with([
                'educationLevel:id,code,name',
                'coverMedia:id,url,alt_text',
                'items.media:id,url,file_name,alt_text',
            ])
            ->orderByDesc('event_date')
            ->orderByDesc('id')
            ->get();

        return Inertia::render('gallery-album/GalleryManagerPage', [
            'albums' => $albums,
            'levels' => EducationLevel::where('is_active', true)->orderBy('sort_order')->get(['id', 'code', 'name']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'education_level_id' => ['nullable', 'integer', 'exists:education_levels,id'],
            'description' => ['nullable', 'string', 'max:1000'],
            'cover_media_id' => ['nullable', 'integer', 'exists:media_assets,id'],
            'event_date' => ['nullable', 'date'],
            'is_published' => ['boolean'],
        ]);

        $album = GalleryAlbum::create([
            'school_unit_id' => $this->unitContext->id(),
            'education_level_id' => $validated['education_level_id'] ?? null,
            'title' => strip_tags($validated['title']),
            'slug' => $this->uniqueSlug($validated['title']),
            'description' => $validated['description'] ? strip_tags($validated['description']) : null,
            'cover_media_id' => $validated['cover_media_id'] ?? null,
            'event_date' => $validated['event_date'] ?? null,
            'is_published' => (bool) ($validated['is_published'] ?? true),
        ]);

        $this->auditLog->record(
            action: 'created',
            module: 'gallery',
            description: 'Membuat album galeri: ' . $album->title,
            subject: $album,
            subjectLabel: $album->title,
            request: $request,
        );

        return back()->with('success', 'Album galeri berhasil dibuat.');
    }

    public function update(Request $request, GalleryAlbum $galleryAlbum): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'education_level_id' => ['nullable', 'integer', 'exists:education_levels,id'],
            'description' => ['nullable', 'string', 'max:1000'],
            'cover_media_id' => ['nullable', 'integer', 'exists:media_assets,id'],
            'event_date' => ['nullable', 'date'],
            'is_published' => ['boolean'],
        ]);

        $galleryAlbum->update([
            'education_level_id' => $validated['education_level_id'] ?? null,
            'title' => strip_tags($validated['title']),
            'description' => $validated['description'] ? strip_tags($validated['description']) : null,
            'cover_media_id' => $validated['cover_media_id'] ?? null,
            'event_date' => $validated['event_date'] ?? null,
            'is_published' => (bool) ($validated['is_published'] ?? true),
        ]);

        return back()->with('success', 'Album galeri diperbarui.');
    }

    public function addItem(Request $request, GalleryAlbum $galleryAlbum): RedirectResponse
    {
        $validated = $request->validate([
            'media_asset_id' => ['required', 'integer', 'exists:media_assets,id'],
            'caption' => ['nullable', 'string', 'max:255'],
        ]);

        GalleryItem::create([
            'album_id' => $galleryAlbum->id,
            'media_asset_id' => $validated['media_asset_id'],
            'caption' => $validated['caption'] ? strip_tags($validated['caption']) : null,
            'sort_order' => $galleryAlbum->items()->count() + 1,
        ]);

        return back()->with('success', 'Foto ditambahkan ke album.');
    }

    public function removeItem(GalleryAlbum $galleryAlbum, GalleryItem $galleryItem): RedirectResponse
    {
        abort_unless($galleryItem->album_id === $galleryAlbum->id, 404);
        $galleryItem->delete();

        return back()->with('success', 'Foto dihapus dari album.');
    }

    public function destroy(Request $request, GalleryAlbum $galleryAlbum): RedirectResponse
    {
        $title = $galleryAlbum->title;
        $galleryAlbum->delete();

        $this->auditLog->record(
            action: 'deleted',
            module: 'gallery',
            description: 'Menghapus album galeri: ' . $title,
            subjectLabel: $title,
            request: $request,
        );

        return back()->with('success', 'Album galeri dihapus.');
    }

    private function uniqueSlug(string $title): string
    {
        $base = Str::slug($title) ?: 'album';
        $slug = $base;
        $counter = 2;

        while (GalleryAlbum::where('slug', $slug)->exists()) {
            $slug = $base . '-' . $counter;
            $counter++;
        }

        return $slug;
    }
}
