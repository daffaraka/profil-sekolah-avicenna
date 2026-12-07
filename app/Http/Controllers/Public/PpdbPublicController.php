<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\PpdbBrochure;
use App\Support\SchoolUnitContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class PpdbPublicController extends Controller
{
    public function __construct(
        private readonly SchoolUnitContext $unitContext,
    ) {}

    public function index(): Response
    {
        $unit = $this->unitContext->getUnit();

        $brochures = PpdbBrochure::query()
            ->with(['educationLevel:id,code,name,slug', 'brochureMedia:id,file_name,url,file_size'])
            ->where('is_active', true)
            ->orderBy('education_level_id')
            ->latest()
            ->get();

        return Inertia::render('ppdb-brochure/PpdbPublicPage', [
            'brochures' => $brochures,
            'seo' => [
                'title' => 'PPDB & Brosur - ' . ($unit?->name ?? 'Avicenna'),
                'description' => 'Informasi pendaftaran peserta didik baru dan unduhan brosur resmi ' . ($unit?->name ?? 'Avicenna'),
                'canonical' => route('public.ppdb.index'),
            ],
        ]);
    }

    public function download(PpdbBrochure $ppdbBrochure): BinaryFileResponse|RedirectResponse
    {
        abort_unless($ppdbBrochure->is_active, 404);

        $ppdbBrochure->increment('downloads_count');

        $media = $ppdbBrochure->brochureMedia;
        if ($media && $media->file_path && Storage::disk('public')->exists($media->file_path)) {
            return response()->download(
                Storage::disk('public')->path($media->file_path),
                $media->file_name
            );
        }

        if (! empty($ppdbBrochure->external_url)) {
            return redirect()->away($ppdbBrochure->external_url);
        }

        abort(404, 'File brosur tidak tersedia.');
    }
}
