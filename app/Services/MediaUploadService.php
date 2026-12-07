<?php

namespace App\Services;

use App\Models\MediaAsset;
use App\Models\User;
use App\Support\SchoolUnitContext;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Intervention\Image\Format;
use Intervention\Image\Laravel\Facades\Image;
use RuntimeException;

class MediaUploadService
{
    private const ALLOWED_IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/webp'];
    private const ALLOWED_PDF_MIMES = ['application/pdf'];

    public function __construct(
        private readonly SchoolUnitContext $unitContext,
    ) {}

    public function upload(
        UploadedFile $file,
        string $collection,
        ?string $altText = null,
        ?User $uploader = null,
        bool $isGlobal = false,
    ): MediaAsset {
        $mime = (string) ($file->getMimeType() ?: $file->getClientMimeType());
        $unit = $isGlobal ? null : $this->unitContext->getUnit();
        $scopeFolder = $unit ? 'units/' . $unit->code : 'foundation';
        $dir = "{$scopeFolder}/{$collection}/" . now()->format('Y/m');

        if (in_array($mime, self::ALLOWED_IMAGE_MIMES, true)) {
            return $this->storeImageAsWebp($file, $dir, $collection, $altText, $unit?->id, $uploader?->id);
        }

        if (in_array($mime, self::ALLOWED_PDF_MIMES, true)) {
            return $this->storePdf($file, $dir, $collection, $altText, $unit?->id, $uploader?->id);
        }

        throw new RuntimeException('Tipe file tidak didukung. Gunakan JPEG, PNG, WebP, atau PDF.');
    }

    private function storeImageAsWebp(
        UploadedFile $file,
        string $dir,
        string $collection,
        ?string $altText,
        ?int $unitId,
        ?int $uploaderId,
    ): MediaAsset {
        $baseName = Str::slug(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME)) ?: 'image';
        $uniqueName = $baseName . '-' . Str::random(8);

        $image = Image::decodePath($file->getRealPath())->scaleDown(width: 1920);
        $width = $image->width();
        $height = $image->height();

        if (function_exists('imagewebp')) {
            $encoded = $image->encodeUsingFormat(Format::WEBP, quality: 82);
            $finalName = $uniqueName . '.webp';
            $path = "{$dir}/{$finalName}";
            Storage::disk('public')->put($path, (string) $encoded);
            $mime = 'image/webp';
            $size = strlen((string) $encoded);
        } else {
            $ext = strtolower($file->getClientOriginalExtension() ?: 'png');
            $finalName = $uniqueName . '.' . $ext;
            $path = $file->storeAs($dir, $finalName, 'public');
            $mime = (string) $file->getMimeType();
            $size = (int) $file->getSize();
        }

        return MediaAsset::withoutUnitScope()->create([
            'school_unit_id' => $unitId,
            'uploaded_by' => $uploaderId,
            'collection' => $collection,
            'file_name' => $finalName,
            'file_path' => $path,
            'url' => Storage::disk('public')->url($path),
            'alt_text' => $altText ? strip_tags($altText) : null,
            'mime_type' => $mime,
            'file_size' => $size,
            'width' => $width,
            'height' => $height,
        ]);
    }

    private function storePdf(
        UploadedFile $file,
        string $dir,
        string $collection,
        ?string $altText,
        ?int $unitId,
        ?int $uploaderId,
    ): MediaAsset {
        $handle = fopen($file->getRealPath(), 'rb');
        $header = $handle ? fread($handle, 5) : '';
        if ($handle) {
            fclose($handle);
        }
        if ($header !== '%PDF-') {
            throw new RuntimeException('File PDF tidak valid.');
        }

        $baseName = Str::slug(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME)) ?: 'document';
        $finalName = $baseName . '-' . Str::random(8) . '.pdf';
        $path = $file->storeAs($dir, $finalName, 'public');

        return MediaAsset::withoutUnitScope()->create([
            'school_unit_id' => $unitId,
            'uploaded_by' => $uploaderId,
            'collection' => $collection,
            'file_name' => $finalName,
            'file_path' => $path,
            'url' => Storage::disk('public')->url($path),
            'alt_text' => $altText ? strip_tags($altText) : null,
            'mime_type' => 'application/pdf',
            'file_size' => (int) $file->getSize(),
            'width' => null,
            'height' => null,
        ]);
    }

    public function deleteAsset(MediaAsset $asset): void
    {
        if ($asset->file_path && Storage::disk('public')->exists($asset->file_path)) {
            Storage::disk('public')->delete($asset->file_path);
        }

        $asset->delete();
    }
}
