<?php

namespace App\Http\Controllers\Admin;

use App\Ai\Agents\InboxTriageAgent;
use App\Ai\Agents\MediaAltTextAgent;
use App\Ai\Agents\SchoolContentAssistantAgent;
use App\Ai\Agents\SeoMetadataAgent;
use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use App\Models\MediaAsset;
use App\Models\SiteSetting;
use App\Services\AuditLogService;
use App\Services\HtmlSanitizerService;
use App\Support\SchoolUnitContext;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Laravel\Ai\Files\Image as AiImage;
use Throwable;

class AiAssistantController extends Controller
{
    public function __construct(
        private readonly SchoolUnitContext $unitContext,
        private readonly HtmlSanitizerService $sanitizer,
        private readonly AuditLogService $auditLog,
    ) {}

    public function generateDraft(Request $request): JsonResponse
    {
        $this->ensureAiEnabled();

        $validated = $request->validate([
            'topic' => ['required', 'string', 'min:5', 'max:1000'],
            'tone' => ['nullable', 'string', 'max:60'],
            'context' => ['nullable', 'string', 'max:120'],
        ]);

        $unit = $this->unitContext->getUnit();
        $tone = $validated['tone'] ?? 'formal hangat dan informatif';
        $context = $validated['context'] ?? 'artikel berita sekolah';

        $prompt = "Unit Sekolah: {$unit?->name}\nJenis Konten: {$context}\nGaya Bahasa: {$tone}\nPoin/Topik:\n{$validated['topic']}";

        try {
            $response = SchoolContentAssistantAgent::make()->prompt($prompt);
            $cleanHtml = $this->sanitizer->sanitize($response->text);

            $this->auditLog->record(
                action: 'ai_generated',
                module: 'ai',
                description: 'Menghasilkan draf konten AI untuk: ' . mb_substr($validated['topic'], 0, 80),
                request: $request,
            );

            return response()->json(['html' => $cleanHtml]);
        } catch (Throwable $e) {
            return response()->json([
                'message' => 'Gagal menghubungi layanan Gemini AI. Pastikan GEMINI_API_KEY sudah dikonfigurasi.',
                'error' => app()->isLocal() ? $e->getMessage() : null,
            ], 503);
        }
    }

    public function generateSeo(Request $request): JsonResponse
    {
        $this->ensureAiEnabled();

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'content_html' => ['required', 'string', 'max:25000'],
        ]);

        $plainText = mb_substr($this->sanitizer->stripToPlainText($validated['content_html']), 0, 3500);
        $unit = $this->unitContext->getUnit();

        $prompt = "Unit Sekolah: {$unit?->name}\nJudul: {$validated['title']}\nIsi Artikel:\n{$plainText}";

        try {
            $response = SeoMetadataAgent::make()->prompt($prompt);

            $this->auditLog->record(
                action: 'ai_seo',
                module: 'ai',
                description: 'Menghasilkan metadata SEO AI untuk "' . mb_substr($validated['title'], 0, 80) . '"',
                request: $request,
            );

            return response()->json([
                'excerpt' => $response['excerpt'] ?? '',
                'meta_title' => mb_substr((string) ($response['meta_title'] ?? ''), 0, 160),
                'meta_description' => mb_substr((string) ($response['meta_description'] ?? ''), 0, 255),
                'focus_keyword' => mb_substr((string) ($response['focus_keyword'] ?? ''), 0, 100),
            ]);
        } catch (Throwable $e) {
            return response()->json([
                'message' => 'Gagal menghasilkan metadata SEO via Gemini AI.',
                'error' => app()->isLocal() ? $e->getMessage() : null,
            ], 503);
        }
    }

    public function generateAltText(Request $request, MediaAsset $mediaAsset): JsonResponse
    {
        $this->ensureAiEnabled();

        if (! str_starts_with($mediaAsset->mime_type, 'image/')) {
            return response()->json(['message' => 'Alt-text AI hanya mendukung file gambar.'], 422);
        }

        $validated = $request->validate([
            'context_hint' => ['nullable', 'string', 'max:200'],
        ]);

        $unit = $this->unitContext->getUnit();
        $hint = $validated['context_hint'] ?? $mediaAsset->file_name;
        $prompt = "Unit: {$unit?->name}. Koleksi: {$mediaAsset->collection}. Konteks file: {$hint}.";

        $attachments = [];
        if ($mediaAsset->file_path && Storage::disk('public')->exists($mediaAsset->file_path)) {
            $attachments[] = AiImage::fromStorage($mediaAsset->file_path, 'public');
        }

        try {
            $response = MediaAltTextAgent::make()->prompt($prompt, attachments: $attachments);
            $altText = mb_substr(strip_tags((string) ($response['alt_text'] ?? '')), 0, 255);

            $mediaAsset->update(['alt_text' => $altText]);

            return response()->json(['alt_text' => $altText]);
        } catch (Throwable $e) {
            return response()->json([
                'message' => 'Gagal menghasilkan alt-text via Gemini AI.',
                'error' => app()->isLocal() ? $e->getMessage() : null,
            ], 503);
        }
    }

    public function triageMessage(Request $request, ContactMessage $contactMessage): JsonResponse
    {
        $this->ensureAiEnabled();

        $unit = $this->unitContext->getUnit();
        $prompt = "Unit Sekolah: {$unit?->name}\nPengirim: {$contactMessage->name}\nSubjek: {$contactMessage->subject}\nIsi Pesan:\n{$contactMessage->message}";

        try {
            $response = InboxTriageAgent::make()->prompt($prompt);

            return response()->json([
                'suggested_inquiry_type' => $response['suggested_inquiry_type'] ?? $contactMessage->inquiry_type,
                'summary' => $response['summary'] ?? '',
                'suggested_reply' => $response['suggested_reply'] ?? '',
            ]);
        } catch (Throwable $e) {
            return response()->json([
                'message' => 'Gagal menganalisis pesan via Gemini AI.',
                'error' => app()->isLocal() ? $e->getMessage() : null,
            ], 503);
        }
    }

    private function ensureAiEnabled(): void
    {
        $settings = SiteSetting::getMapForUnit($this->unitContext->id());
        if (($settings['ai_assistant_enabled'] ?? '1') !== '1') {
            abort(403, 'AI Assistant sedang dinonaktifkan pada pengaturan unit ini.');
        }
    }
}
