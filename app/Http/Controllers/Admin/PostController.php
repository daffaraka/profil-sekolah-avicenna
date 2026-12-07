<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\EducationLevel;
use App\Models\Post;
use App\Models\Tag;
use App\Models\User;
use App\Services\AuditLogService;
use App\Services\HtmlSanitizerService;
use App\Support\SchoolUnitContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PostController extends Controller
{
    public function __construct(
        private readonly SchoolUnitContext $unitContext,
        private readonly HtmlSanitizerService $sanitizer,
        private readonly AuditLogService $auditLog,
    ) {}

    public function index(Request $request): Response
    {
        $posts = Post::query()
            ->with(['category:id,name,type', 'educationLevel:id,code,name', 'author:id,name', 'featuredMedia:id,url'])
            ->latest('updated_at')
            ->get();

        return Inertia::render('kabar-avicenna/PostListPage', [
            'posts' => $posts,
        ]);
    }

    public function create(): Response
    {
        Gate::authorize('create', Post::class);

        return Inertia::render('kabar-avicenna/PostEditorPage', [
            'post' => null,
            'categories' => Category::orderBy('name')->get(['id', 'name', 'slug', 'type']),
            'levels' => EducationLevel::where('is_active', true)->orderBy('sort_order')->get(['id', 'code', 'name']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        Gate::authorize('create', Post::class);

        $validated = $this->validatePost($request);
        /** @var User $user */
        $user = $request->user();

        $isGlobal = $user->isSuperAdmin() && (bool) ($validated['is_global'] ?? false);
        $unitId = $isGlobal ? null : $this->unitContext->id();

        $cleanHtml = $this->sanitizer->sanitize($validated['content_html']);
        $plain = $this->sanitizer->stripToPlainText($cleanHtml);
        $wordCount = max(1, str_word_count($plain));

        $post = Post::withoutUnitScope()->create([
            'school_unit_id' => $unitId,
            'category_id' => $validated['category_id'],
            'education_level_id' => $validated['education_level_id'] ?? null,
            'author_id' => $user->id,
            'title' => strip_tags($validated['title']),
            'slug' => $this->uniqueSlug($validated['title'], $unitId),
            'excerpt' => $validated['excerpt'] ? strip_tags($validated['excerpt']) : Str::limit($plain, 180),
            'content_html' => $cleanHtml,
            'featured_media_id' => $validated['featured_media_id'] ?? null,
            'featured_image_alt' => $validated['featured_image_alt'] ? strip_tags($validated['featured_image_alt']) : null,
            'attachment_media_id' => $validated['attachment_media_id'] ?? null,
            'external_url' => $validated['external_url'] ?? null,
            'meta_title' => $validated['meta_title'] ? strip_tags($validated['meta_title']) : null,
            'meta_description' => $validated['meta_description'] ? strip_tags($validated['meta_description']) : null,
            'focus_keyword' => $validated['focus_keyword'] ? strip_tags($validated['focus_keyword']) : null,
            'reading_time' => max(1, (int) ceil($wordCount / 200)),
            'seo_score' => $this->calculateSeoScore($validated),
            'status' => $validated['status'],
            'is_featured' => (bool) ($validated['is_featured'] ?? false),
            'preview_token' => Str::random(40),
            'published_at' => $validated['status'] === 'published'
                ? ($validated['published_at'] ?? now())
                : ($validated['published_at'] ?? null),
        ]);

        $this->syncTags($post, $validated['tags'] ?? []);

        $this->auditLog->record(
            action: 'created',
            module: 'posts',
            description: 'Menerbitkan/menyimpan artikel: ' . $post->title,
            subject: $post,
            subjectLabel: $post->title,
            schoolUnitId: $unitId,
            newValues: ['status' => $post->status, 'is_global' => $isGlobal],
            request: $request,
        );

        return redirect()->route('admin.posts.edit', $post->id)
            ->with('success', 'Artikel berhasil disimpan.');
    }

    public function edit(Post $post): Response
    {
        Gate::authorize('update', $post);

        $post->load(['featuredMedia:id,url,file_name,alt_text', 'attachmentMedia:id,url,file_name', 'tags:id,name']);

        return Inertia::render('kabar-avicenna/PostEditorPage', [
            'post' => [
                ...$post->toArray(),
                'is_global' => $post->school_unit_id === null,
                'tag_names' => $post->tags->pluck('name')->values()->all(),
            ],
            'categories' => Category::orderBy('name')->get(['id', 'name', 'slug', 'type']),
            'levels' => EducationLevel::where('is_active', true)->orderBy('sort_order')->get(['id', 'code', 'name']),
        ]);
    }

    public function update(Request $request, Post $post): RedirectResponse
    {
        Gate::authorize('update', $post);

        $validated = $this->validatePost($request);
        /** @var User $user */
        $user = $request->user();
        $oldStatus = $post->status;

        $isGlobal = $user->isSuperAdmin() && (bool) ($validated['is_global'] ?? false);
        $unitId = $isGlobal ? null : ($post->school_unit_id ?? $this->unitContext->id());

        $cleanHtml = $this->sanitizer->sanitize($validated['content_html']);
        $plain = $this->sanitizer->stripToPlainText($cleanHtml);
        $wordCount = max(1, str_word_count($plain));

        $post->update([
            'school_unit_id' => $unitId,
            'category_id' => $validated['category_id'],
            'education_level_id' => $validated['education_level_id'] ?? null,
            'title' => strip_tags($validated['title']),
            'excerpt' => $validated['excerpt'] ? strip_tags($validated['excerpt']) : Str::limit($plain, 180),
            'content_html' => $cleanHtml,
            'featured_media_id' => $validated['featured_media_id'] ?? null,
            'featured_image_alt' => $validated['featured_image_alt'] ? strip_tags($validated['featured_image_alt']) : null,
            'attachment_media_id' => $validated['attachment_media_id'] ?? null,
            'external_url' => $validated['external_url'] ?? null,
            'meta_title' => $validated['meta_title'] ? strip_tags($validated['meta_title']) : null,
            'meta_description' => $validated['meta_description'] ? strip_tags($validated['meta_description']) : null,
            'focus_keyword' => $validated['focus_keyword'] ? strip_tags($validated['focus_keyword']) : null,
            'reading_time' => max(1, (int) ceil($wordCount / 200)),
            'seo_score' => $this->calculateSeoScore($validated),
            'status' => $validated['status'],
            'is_featured' => (bool) ($validated['is_featured'] ?? false),
            'preview_token' => $post->preview_token ?: Str::random(40),
            'published_at' => $validated['status'] === 'published'
                ? ($validated['published_at'] ?? $post->published_at ?? now())
                : ($validated['published_at'] ?? $post->published_at),
        ]);

        $this->syncTags($post, $validated['tags'] ?? []);

        $this->auditLog->record(
            action: 'updated',
            module: 'posts',
            description: 'Memperbarui artikel: ' . $post->title,
            subject: $post,
            subjectLabel: $post->title,
            schoolUnitId: $unitId,
            oldValues: ['status' => $oldStatus],
            newValues: ['status' => $post->status],
            request: $request,
        );

        return back()->with('success', 'Perubahan artikel berhasil disimpan.');
    }

    public function destroy(Request $request, Post $post): RedirectResponse
    {
        Gate::authorize('delete', $post);

        $title = $post->title;
        $unitId = $post->school_unit_id;
        $post->delete();

        $this->auditLog->record(
            action: 'deleted',
            module: 'posts',
            description: 'Menghapus artikel: ' . $title,
            subjectLabel: $title,
            schoolUnitId: $unitId,
            request: $request,
        );

        return redirect()->route('admin.posts.index')->with('success', 'Artikel berhasil dihapus.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validatePost(Request $request): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'education_level_id' => ['nullable', 'integer', 'exists:education_levels,id'],
            'excerpt' => ['nullable', 'string', 'max:600'],
            'content_html' => ['required', 'string', 'max:100000'],
            'featured_media_id' => ['nullable', 'integer', 'exists:media_assets,id'],
            'featured_image_alt' => ['nullable', 'string', 'max:255'],
            'attachment_media_id' => ['nullable', 'integer', 'exists:media_assets,id'],
            'external_url' => ['nullable', 'url', 'max:255'],
            'meta_title' => ['nullable', 'string', 'max:160'],
            'meta_description' => ['nullable', 'string', 'max:255'],
            'focus_keyword' => ['nullable', 'string', 'max:100'],
            'status' => ['required', Rule::in(['draft', 'scheduled', 'published'])],
            'is_featured' => ['boolean'],
            'is_global' => ['boolean'],
            'published_at' => ['nullable', 'date'],
            'tags' => ['nullable', 'array'],
            'tags.*' => ['string', 'max:50'],
        ]);
    }

    private function uniqueSlug(string $title, ?int $unitId): string
    {
        $base = Str::slug($title) ?: 'artikel';
        $slug = $base;
        $counter = 2;

        while (
            Post::withoutUnitScope()
                ->where('school_unit_id', $unitId)
                ->where('slug', $slug)
                ->exists()
        ) {
            $slug = $base . '-' . $counter;
            $counter++;
        }

        return $slug;
    }

    /**
     * @param list<string> $tagNames
     */
    private function syncTags(Post $post, array $tagNames): void
    {
        $tagIds = [];
        foreach ($tagNames as $name) {
            $clean = trim(strip_tags($name));
            if ($clean === '') {
                continue;
            }
            $tag = Tag::firstOrCreate(
                ['slug' => Str::slug($clean)],
                ['name' => $clean]
            );
            $tagIds[] = $tag->id;
        }
        $post->tags()->sync($tagIds);
    }

    /**
     * @param array<string, mixed> $validated
     */
    private function calculateSeoScore(array $validated): int
    {
        $score = 30;
        if (! empty($validated['meta_title'])) {
            $score += 20;
        }
        if (! empty($validated['meta_description'])) {
            $score += 20;
        }
        if (! empty($validated['focus_keyword'])) {
            $score += 15;
        }
        if (! empty($validated['featured_media_id'])) {
            $score += 15;
        }
        return min(100, $score);
    }
}
