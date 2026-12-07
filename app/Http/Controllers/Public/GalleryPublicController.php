<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\GalleryAlbum;
use App\Support\SchoolUnitContext;
use Inertia\Inertia;
use Inertia\Response;

class GalleryPublicController extends Controller
{
    public function __construct(
        private readonly SchoolUnitContext $unitContext,
    ) {}

    public function index(): Response
    {
        $unit = $this->unitContext->getUnit();

        $albums = GalleryAlbum::query()
            ->with([
                'educationLevel:id,code,name',
                'coverMedia:id,url,alt_text',
                'items.media:id,url,alt_text,width,height',
            ])
            ->where('is_published', true)
            ->orderByDesc('event_date')
            ->orderByDesc('id')
            ->get();

        return Inertia::render('gallery-album/GalleryPublicPage', [
            'albums' => $albums,
            'seo' => [
                'title' => 'Galeri Kegiatan - ' . ($unit?->name ?? 'Avicenna'),
                'description' => 'Dokumentasi foto kegiatan belajar, Leadership Day, dan prestasi siswa ' . ($unit?->name ?? 'Avicenna'),
                'canonical' => route('public.galeri.index'),
            ],
        ]);
    }
}
