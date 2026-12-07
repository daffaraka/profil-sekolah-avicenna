<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\MediaAsset;
use App\Models\User;
use App\Services\AuditLogService;
use App\Services\MediaUploadService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;

class MediaLibraryController extends Controller
{
    public function __construct(
        private readonly MediaUploadService $uploader,
        private readonly AuditLogService $auditLog,
    ) {}

    public function index(Request $request): Response|JsonResponse
    {
        $collection = $request->query('collection', 'all');

        $assets = MediaAsset::query()
            ->with('uploader:id,name')
            ->when($collection !== 'all', fn ($q) => $q->where('collection', $collection))
            ->latest()
            ->get();

        if ($request->wantsJson()) {
            return response()->json(['assets' => $assets]);
        }

        return Inertia::render('media-library/MediaLibraryPage', [
            'assets' => $assets,
            'activeCollection' => $collection,
        ]);
    }

    public function store(Request $request): RedirectResponse|JsonResponse
    {
        $validated = $request->validate([
            'file' => ['required', 'file', 'max:10240', 'mimes:jpg,jpeg,png,webp,pdf'],
            'collection' => ['required', Rule::in(['post', 'facility', 'gallery', 'brochure', 'bulletin', 'banner', 'profile'])],
            'alt_text' => ['nullable', 'string', 'max:255'],
            'is_global' => ['boolean'],
        ]);

        /** @var User $user */
        $user = $request->user();
        $isGlobal = $user->isSuperAdmin() && (bool) ($validated['is_global'] ?? false);

        try {
            $asset = $this->uploader->upload(
                file: $request->file('file'),
                collection: $validated['collection'],
                altText: $validated['alt_text'] ?? null,
                uploader: $user,
                isGlobal: $isGlobal,
            );
        } catch (RuntimeException $e) {
            if ($request->wantsJson()) {
                return response()->json(['message' => $e->getMessage()], 422);
            }
            return back()->with('error', $e->getMessage());
        }

        $this->auditLog->record(
            action: 'created',
            module: 'media',
            description: 'Mengunggah aset media: ' . $asset->file_name,
            subject: $asset,
            subjectLabel: $asset->file_name,
            request: $request,
        );

        if ($request->wantsJson()) {
            return response()->json(['asset' => $asset], 201);
        }

        return back()->with('success', 'File berhasil diunggah ke Media Library.');
    }

    public function update(Request $request, MediaAsset $mediaAsset): RedirectResponse|JsonResponse
    {
        $validated = $request->validate([
            'alt_text' => ['nullable', 'string', 'max:255'],
        ]);

        $mediaAsset->update([
            'alt_text' => $validated['alt_text'] ? strip_tags($validated['alt_text']) : null,
        ]);

        if ($request->wantsJson()) {
            return response()->json(['asset' => $mediaAsset]);
        }

        return back()->with('success', 'Alt-text media diperbarui.');
    }

    public function destroy(Request $request, MediaAsset $mediaAsset): RedirectResponse
    {
        $name = $mediaAsset->file_name;
        $this->uploader->deleteAsset($mediaAsset);

        $this->auditLog->record(
            action: 'deleted',
            module: 'media',
            description: 'Menghapus aset media: ' . $name,
            subjectLabel: $name,
            request: $request,
        );

        return back()->with('success', 'Aset media dihapus.');
    }
}
