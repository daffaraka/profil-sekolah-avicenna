<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Post;
use App\Support\SchoolUnitContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class KabarPublicController extends Controller
{
    public function __construct(
        private readonly SchoolUnitContext $unitContext,
    ) {}

    public function index(Request $request): Response
    {
        $unit = $this->unitContext->getUnit();
        $type = $request->query('type', 'all');
        $levelCode = $request->query('level', 'all');
        $search = $request->query('search', '');

        $posts = Post::query()
            ->with([
                'category:id,name,slug,type',
                'educationLevel:id,code,name,slug',
                'featuredMedia:id,url,alt_text',
                'author:id,name',
            ])
            ->where('status', 'published')
            ->where(function ($q): void {
                $q->whereNull('published_at')->orWhere('published_at', '<=', now());
            })
            ->when($type !== 'all', fn ($q) => $q->whereHas('category', fn ($c) => $c->where('type', $type)))
            ->when($levelCode !== 'all', fn ($q) => $q->whereHas('educationLevel', fn ($l) => $l->where('code', $levelCode)))
            ->when($search !== '', function ($q) use ($search): void {
                $q->where(function ($sub) use ($search): void {
                    $sub->where('title', 'like', "%{$search}%")
                        ->orWhere('excerpt', 'like', "%{$search}%");
                });
            })
            ->orderByDesc('is_featured')
            ->orderByDesc('published_at')
            ->get();

        return Inertia::render('kabar-avicenna/KabarCatalogPage', [
            'posts' => $posts,
            'categories' => Category::orderBy('name')->get(['id', 'name', 'slug', 'type']),
            'filters' => [
                'type' => $type,
                'level' => $levelCode,
                'search' => $search,
            ],
            'seo' => [
                'title' => 'Kabar Avicenna - ' . ($unit?->name ?? 'Avicenna'),
                'description' => 'Berita sekolah, prestasi siswa & guru, serta buletin resmi ' . ($unit?->name ?? 'Avicenna'),
                'canonical' => route('public.kabar.index'),
            ],
        ]);
    }

    public function show(Request $request, string $slug): Response
    {
        $unit = $this->unitContext->getUnit();
        $previewToken = $request->query('preview');

        $post = Post::query()
            ->with([
                'category:id,name,slug,type',
                'educationLevel:id,code,name,slug',
                'featuredMedia:id,url,alt_text',
                'attachmentMedia:id,file_name,url,file_size',
                'author:id,name,job_title',
                'tags:id,name,slug',
            ])
            ->where('slug', $slug)
            ->firstOrFail();

        $isPublished = $post->status === 'published'
            && ($post->published_at === null || $post->published_at->isPast());

        $isValidPreview = is_string($previewToken)
            && $previewToken !== ''
            && $post->preview_token !== null
            && hash_equals($post->preview_token, $previewToken);

        abort_unless($isPublished || $isValidPreview, 404);

        if ($isPublished) {
            $post->increment('views_count');
        }

        $relatedPosts = Post::query()
            ->with(['category:id,name,type', 'featuredMedia:id,url,alt_text'])
            ->where('id', '!=', $post->id)
            ->where('status', 'published')
            ->orderByDesc('published_at')
            ->limit(3)
            ->get(['id', 'school_unit_id', 'category_id', 'featured_media_id', 'title', 'slug', 'excerpt', 'published_at']);

        return Inertia::render('kabar-avicenna/KabarDetailPage', [
            'post' => $post,
            'relatedPosts' => $relatedPosts,
            'isPreview' => ! $isPublished && $isValidPreview,
            'seo' => [
                'title' => $post->meta_title ?: $post->title,
                'description' => $post->meta_description ?: ($post->excerpt ?? ''),
                'canonical' => route('public.kabar.show', $post->slug),
                'og_type' => 'article',
                'og_image' => $post->og_image_custom ?: ($post->featuredMedia?->url ?? ''),
                'json_ld' => [
                    '@context' => 'https://schema.org',
                    '@type' => 'NewsArticle',
                    'headline' => $post->title,
                    'datePublished' => $post->published_at?->toIso8601String(),
                    'author' => [
                        '@type' => 'Person',
                        'name' => $post->author?->name ?? ($unit?->name ?? 'Avicenna'),
                    ],
                ],
            ],
        ]);
    }

    public function helpful(Post $post): RedirectResponse
    {
        abort_unless($post->status === 'published', 404);
        $post->increment('helpful_count');

        return back()->with('success', 'Terima kasih atas apresiasi Anda.');
    }
}
